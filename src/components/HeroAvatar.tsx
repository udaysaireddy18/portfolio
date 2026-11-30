import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "../data/portfolio";
import { useNarration } from "../hooks/useNarration";
import { PlayIcon, StopIcon } from "./icons";
import "./hero-avatar.css";

const INTRO = `Hi there! I'm ${profile.name}, a ${profile.degree} student at ${profile.university}, an aspiring software developer and photographer. Welcome to my portfolio. Scroll down to explore my skills, education, and projects.`;

/**
 * An abstract monogram seal in place of a illustrated portrait: concentric
 * rings, a quiet orbit and a voice-reactive pulse. No face, no character.
 */
export function HeroAvatar() {
  const [hasPlayed, setHasPlayed] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const speakingRef = useRef(false);

  const handleSpeechStart = useCallback(() => {
    setHasPlayed(true);
    try {
      sessionStorage.setItem("usr-intro-played", "1");
    } catch {
      /* private mode — ignore */
    }
  }, []);

  const { supported, speaking, start, stop } = useNarration(INTRO, handleSpeechStart);

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  useEffect(() => {
    if (!supported) return;
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem("usr-intro-played") === "1";
    } catch {
      /* ignore */
    }
    if (alreadyPlayed) return;

    const kick = window.setTimeout(() => start(), 1000);
    const guard = window.setTimeout(() => {
      if (!speakingRef.current) setNeedsGesture(true);
    }, 2400);
    return () => {
      window.clearTimeout(kick);
      window.clearTimeout(guard);
    };
  }, [supported, start]);

  const toggle = () => {
    if (speaking) {
      stop();
    } else {
      setNeedsGesture(false);
      start();
    }
  };

  let actionLabel = "Play intro";
  if (hasPlayed) actionLabel = "Replay intro";
  if (speaking) actionLabel = "Stop";

  return (
    <figure className={`avatar ${speaking ? "is-talking" : ""}`.trim()}>
      <div className="avatar__frame">
        <svg
          className="avatar__svg"
          viewBox="0 0 240 240"
          role="img"
          aria-label={`Abstract monogram seal for ${profile.name}`}
        >
          <defs>
            <linearGradient id="sigil-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6bb6ff" />
              <stop offset="50%" stopColor="#9b6cff" />
              <stop offset="100%" stopColor="#ff8ccf" />
            </linearGradient>
            <radialGradient id="sigil-glow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="rgba(181, 163, 230, 0.34)" />
              <stop offset="60%" stopColor="rgba(107, 182, 255, 0.12)" />
              <stop offset="100%" stopColor="rgba(107, 182, 255, 0)" />
            </radialGradient>
          </defs>

          <circle className="sigil__glow" cx="120" cy="120" r="106" fill="url(#sigil-glow)" />

          <g className="sigil__orbit">
            <circle className="sigil__ring sigil__ring--outer" cx="120" cy="120" r="96" />
            <circle className="sigil__ring sigil__ring--inner" cx="120" cy="120" r="72" />
            <path className="sigil__arc" d="M38 120 A82 82 0 0 1 202 120" />
            <path className="sigil__arc sigil__arc--lower" d="M202 120 A82 82 0 0 1 38 120" />
            <circle className="sigil__node" cx="120" cy="24" r="4" />
            <circle className="sigil__node sigil__node--alt" cx="216" cy="120" r="3" />
          </g>

          <g className="sigil__mark">
            <path className="sigil__bracket" d="M76 78 H64 V162 H76" />
            <path className="sigil__bracket sigil__bracket--right" d="M164 78 H176 V162 H164" />
            <text className="sigil__initials" x="120" y="132" textAnchor="middle">
              {profile.initials}
            </text>
            <path className="sigil__baseline" d="M92 150 H148" />
          </g>

          <g className="sigil__bars">
            <rect x="104" y="184" width="4" height="12" rx="2" />
            <rect x="115" y="178" width="4" height="18" rx="2" />
            <rect x="126" y="182" width="4" height="14" rx="2" />
          </g>
        </svg>
      </div>

      {supported ? (
        <div className="avatar__controls">
          <button
            type="button"
            className="btn btn--soft btn--sm"
            onClick={toggle}
            aria-label={speaking ? "Stop the voice introduction" : "Play the voice introduction"}
          >
            <span className="btn__label">
              {speaking ? <StopIcon width={15} height={15} /> : <PlayIcon width={15} height={15} />}
              {actionLabel}
            </span>
          </button>
          <span className={`avatar__hint ${needsGesture ? "is-visible" : ""}`.trim()}>
            Tap to hear the intro
          </span>
        </div>
      ) : (
        <p className="avatar__na">Voice intro isn't supported in this browser.</p>
      )}
    </figure>
  );
}
