"use client";
import { useState } from "react";
import type { Profile } from "@/types/content";
export function ContactLinks({ profile }: { profile: Profile }) {
  const [msg, set] = useState("");
  const copy = async () => { try { await navigator.clipboard.writeText(profile.email); set("Copied"); } catch { set("Copy was blocked. Select the address instead."); } setTimeout(() => set(""), 2500); };
  return (
    <div className="contact-links space-y-5">
      <div><a className="break-all text-fg select-all" href={`mailto:${profile.email}`}>{profile.email}</a><button type="button" onClick={copy} className="link ml-3 min-h-11 text-[0.9375rem]">Copy email</button><span role="status" className="ml-3 text-sm text-mute">{msg}</span></div>
      <ul className="flex flex-wrap gap-x-5 text-[0.9375rem]"><li><a className="link inline-flex min-h-11 items-center" href={profile.github}>GitHub</a></li><li><a className="link inline-flex min-h-11 items-center" href={profile.linkedin}>LinkedIn</a></li><li><a className="link inline-flex min-h-11 items-center" href="/api/resume">Download résumé (PDF)</a></li></ul>
    </div>
  );
}
