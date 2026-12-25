"use client";
import { core } from "@/stores/core";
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
  void clip.play().catch(() => {
    // Autoplay can be blocked until a gesture. Keep the intro control usable.
    if (cue === "opening" && clip.paused && document.documentElement.dataset.intro === "1") {
      useUI.setState({ sound: false });
    }
  });
}

export function stopOpening() {
  sounds.get("opening")?.pause();
}

export function toggleSound() {
  const sound = !useUI.getState().sound;
  useUI.setState({ sound });
  if (sound) playCue(document.documentElement.dataset.intro === "1" && core.intro >= 2.8 ? "opening" : "glass");
  else sounds.forEach(clip => clip.pause());
}
