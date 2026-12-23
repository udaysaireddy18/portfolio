"use client";

import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import dynamic from "next/dynamic";

const IntroExperience = dynamic(() => import("./IntroExperience"), { ssr: false });

/** Handles the `?replay=1` entry point and lazy-loads the WebGL intro. */
export default function IntroGate() {
  const [replay, setReplay] = useState(false);

  useEffect(() => {
    const play = () => setReplay(true);
    window.addEventListener("fifth-dim:replay-intro", play);
    const cleanup = () => window.removeEventListener("fifth-dim:replay-intro", play);
    const url = new URL(window.location.href);
    if (url.searchParams.get("replay") !== "1") return cleanup;
    try {
      window.localStorage.removeItem("fifth-dim:intro-seen");
    } catch {
      /* ignore */
    }
    url.searchParams.delete("replay");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setReplay(true);
    return cleanup;
  }, []);

  return replay ? <IntroExperience replay /> : null;
}

export function PlayIntro() {
  return <button className="play-intro" onClick={() => window.dispatchEvent(new CustomEvent("fifth-dim:replay-intro", { detail: { replay: true } }))}>
    <Play size={13} /> Play intro
  </button>;
}
