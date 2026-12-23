"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Hand, Loader2, ShieldCheck } from "lucide-react";

/**
 * Optional on-device hand landmark detection. The library and model are only
 * fetched after an explicit click, straight from the CDN (no bundling), and
 * every failure path falls back to a plain explanation — the lab never depends
 * on the camera or network being available.
 *
 * Note: the CDN module URL must stay in sync with the CSP in next.config.ts.
 */

const VISION_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

type Status = "idle" | "loading" | "running" | "error";

interface Landmark {
  x: number;
  y: number;
  z: number;
}

interface HandLandmarkerLike {
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => { landmarks?: Landmark[][] };
  close?: () => void;
}

function importFromUrl(url: string): Promise<Record<string, unknown>> {
  // Keep the bundler away from the remote ESM module.
  const dynamicImport = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<Record<string, unknown>>;
  return dynamicImport(url);
}

export default function VisionLab() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [hands, setHands] = useState(0);
  const [fps, setFps] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarkerLike | null>(null);
  const rafRef = useRef(0);
  const activeRef = useRef(false);

  const stop = useCallback(() => {
    activeRef.current = false;
    window.cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    try {
      landmarkerRef.current?.close?.();
    } catch {
      /* the CDN object may already be gone */
    }
    landmarkerRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setHands(0);
    setFps(0);
    setStatus("idle");
  }, []);

  useEffect(() => stop, [stop]);

  const start = async () => {
    if (status === "loading" || status === "running") return;
    setStatus("loading");
    setMessage("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser does not expose a camera API.");
      const vision = await importFromUrl(VISION_URL);
      const fileset = (vision.FilesetResolver as { forVisionTasks: (path: string) => Promise<unknown> }).forVisionTasks(WASM_URL);
      const resolvedFiles = await fileset;
      const HandLandmarker = vision.HandLandmarker as {
        createFromOptions: (fileset: unknown, options: Record<string, unknown>) => Promise<HandLandmarkerLike>;
      };
      let landmarker: HandLandmarkerLike;
      try {
        landmarker = await HandLandmarker.createFromOptions(resolvedFiles, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 2,
        });
      } catch {
        // Some browsers/drivers reject the GPU delegate — retry on CPU.
        landmarker = await HandLandmarker.createFromOptions(resolvedFiles, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 2,
        });
      }
      landmarkerRef.current = landmarker;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) throw new Error("The preview surface is not ready.");
      video.srcObject = stream;
      await video.play();

      activeRef.current = true;
      setStatus("running");

      let lastVideoTime = -1;
      let lastTick = performance.now();
      let frames = 0;
      const ctx = canvas.getContext("2d");
      const loop = () => {
        if (!activeRef.current) return;
        rafRef.current = window.requestAnimationFrame(loop);
        if (!ctx || video.readyState < 2) return;
        if (video.currentTime === lastVideoTime) return;
        lastVideoTime = video.currentTime;
        const now = performance.now();
        let count = 0;
        try {
          const result = landmarkerRef.current?.detectForVideo(video, now);
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          // Mirror so moving a hand right moves the skeleton right on screen.
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.restore();
          const allHands = result?.landmarks ?? [];
          count = allHands.length;
          for (const lm of allHands) {
            ctx.strokeStyle = "#8de8ff";
            ctx.lineWidth = 2.4;
            for (const [a, b] of CONNECTIONS) {
              const pa = lm[a];
              const pb = lm[b];
              if (!pa || !pb) continue;
              ctx.beginPath();
              ctx.moveTo((1 - pa.x) * canvas.width, pa.y * canvas.height);
              ctx.lineTo((1 - pb.x) * canvas.width, pb.y * canvas.height);
              ctx.stroke();
            }
            for (const point of lm) {
              ctx.beginPath();
              ctx.arc((1 - point.x) * canvas.width, point.y * canvas.height, 4.2, 0, Math.PI * 2);
              ctx.fillStyle = "#6366f1";
              ctx.fill();
              ctx.strokeStyle = "#f5f5f7";
              ctx.lineWidth = 1.4;
              ctx.stroke();
            }
          }
        } catch {
          /* transient frame errors are ignored; the next frame usually succeeds */
        }
        frames += 1;
        if (now - lastTick >= 500) {
          setFps(Math.round((frames * 1000) / (now - lastTick)));
          setHands(count);
          frames = 0;
          lastTick = now;
        }
      };
      rafRef.current = window.requestAnimationFrame(loop);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      const friendly =
        /permission|denied|notallowed/i.test(detail)
          ? "Camera permission was denied. Allow camera access for this site, or continue with the explanation below."
          : /fetch|network|import|module|load/i.test(detail)
            ? "The vision library or model could not be downloaded (offline, blocked or unsupported). The static explanation below still works."
            : detail || "Could not start the camera.";
      try {
        landmarkerRef.current?.close?.();
      } catch {
        /* noop */
      }
      landmarkerRef.current = null;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setMessage(friendly);
      setStatus("error");
    }
  };

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · computer vision (optional)</p>
          <h4>Hand landmarks, detected on your device</h4>
        </div>
        <span className="tag">
          <Hand size={12} aria-hidden="true" /> MediaPipe · loaded only on request
        </span>
      </div>

      <div className="vision-layout">
        <div className="vision-stage">
          <video ref={videoRef} className="vision-video" playsInline muted aria-hidden="true" />
          <canvas ref={canvasRef} width={640} height={360} className="vision-canvas" role="img" aria-label={status === "running" ? `Camera preview with hand landmarks drawn. ${hands} hand(s) detected.` : "Camera preview is off"} />
          {status !== "running" && (
            <div className="vision-placeholder">
              {status === "loading" ? (
                <>
                  <Loader2 size={22} className="spin" aria-hidden="true" />
                  <p>Downloading the vision runtime (~a few MB) and requesting camera permission…</p>
                </>
              ) : (
                <>
                  <Hand size={26} aria-hidden="true" />
                  <p>The camera is off. Nothing is downloaded until you start the demo.</p>
                </>
              )}
            </div>
          )}
          <div className="vision-hud mono-label" aria-live="polite">
            <span>{status === "running" ? `${hands} hand${hands === 1 ? "" : "s"} · ${fps} fps` : "idle"}</span>
            <span>640 × 360 preview</span>
          </div>
        </div>

        <div className="vision-panel">
          <div className="vision-actions">
            {status === "running" ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={stop}>
                <CameraOff size={14} aria-hidden="true" /> Stop camera
              </button>
            ) : (
              <button type="button" className="btn btn-accent btn-sm" onClick={start} disabled={status === "loading"}>
                {status === "loading" ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
                {status === "loading" ? "Loading…" : "Start hand tracking"}
              </button>
            )}
            <span className="mono-label">Optional · requires network + camera permission</span>
          </div>

          {status === "error" && (
            <div className="lab-result is-bad" role="alert">
              <p>
                <strong>Demo unavailable:</strong> {message}
              </p>
            </div>
          )}

          <div className="vision-privacy">
            <ShieldCheck size={15} aria-hidden="true" />
            <p>
              <strong>Privacy:</strong> inference runs in this browser tab. No video frames are uploaded, recorded or stored; the
              CDN hosts only the generic model files. Stopping the camera releases the stream immediately.
            </p>
          </div>

          <ol className="vision-steps">
            <li><strong>Pixels in:</strong> the camera frame is drawn to a canvas each animation frame.</li>
            <li><strong>Landmark model:</strong> a lightweight neural network regresses 21 hand keypoints and their depth.</li>
            <li><strong>Skeleton out:</strong> 21 points connect into 21 bones (the lines drawn over the preview), tracked continuously in video mode.</li>
            <li><strong>Why it matters:</strong> the same landmark concept powers gesture interfaces, sign-language experiments and touchless controls — all sensitive to lighting, occlusion and background clutter.</li>
          </ol>
          <p className="lab-explain">
            This feature is deliberately optional and isolated: without WebGL-free CPU inference, a working camera or a network
            connection, the AI Lab remains fully usable through the other simulations.
          </p>
        </div>
      </div>
    </div>
  );
}
