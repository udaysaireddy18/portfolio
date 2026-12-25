"use client";
import { useUI } from "@/stores/ui";

const levels = { opening: .65, travel: .31, glass: .32, shutter: .5, interface: .6 };
type Cue = keyof typeof levels;
const sounds = new Map<Cue, HTMLAudioElement>();

export function playCue(cue: Cue) {
  if (!useUI.getState().sound) return;
  let clip = sounds.get(cue);
  if (!clip) {
    clip = new Audio(cue === "interface" ? "/interface.wav" : `/sounds/${cue}.wav`);
    clip.volume = levels[cue];
    sounds.set(cue, clip);
  }
  clip.currentTime = 0;
  return clip.play().then(() => true, (error: DOMException) => error.name !== "NotAllowedError");
}

/** Browsers may require a trusted gesture before the first audible play. */
export function startOpening() {
  const controls = new AbortController();
  const { signal } = controls;
  const retry = (event: Event) => {
    if (event.target instanceof Element && event.target.closest("[data-sound-toggle], [data-skip-intro]")) return;
    if (scrollY > 40 || location.hash || !useUI.getState().sound) return;
    attempt();
  };
  const attempt = () => {
    void playCue("opening")?.then(allowed => {
      if (signal.aborted) return;
      if (allowed) controls.abort();
      else {
        document.addEventListener("pointerup", retry, { signal, capture: true });
        document.addEventListener("keydown", retry, { signal, capture: true });
      }
    });
  };
  attempt();
  return () => {
    controls.abort();
    sounds.get("opening")?.pause();
  };
}

export function toggleSound() {
  const sound = !useUI.getState().sound;
  useUI.setState({ sound });
  if (sound) playCue(document.documentElement.dataset.intro === "1" ? "opening" : "glass");
  else sounds.forEach(clip => clip.pause());
}
