"use client";
import { useState } from "react";
import { Icon } from "@/components/ui";
import type { Profile } from "@/types/content";
export function ContactLinks({ profile }: { profile: Profile }) {
  const [msg, set] = useState("");
  const copy = async () => { try { await navigator.clipboard.writeText(profile.email); set("Copied"); } catch { set("Copy was blocked. Select the address instead."); } setTimeout(() => set(""), 2500); };
  return (
    <div className="contact-links">
      <div className="contact-mail">
        <a href={`mailto:${profile.email}`}>
          <svg aria-hidden viewBox="0 0 24 24" width="26" height="26" fill="none" strokeWidth="4" strokeLinejoin="round">
            <path stroke="#4285f4" d="M2 21V7"/><path stroke="#34a853" d="M22 21V7"/>
            <path stroke="#ea4335" d="M2 5L12 13L22 5"/><path stroke="#fbbc04" d="M22 9V5L18 8"/><path stroke="#c5221f" d="M2 9V5L6 8"/>
          </svg>
          <span>Gmail<small className="select-all">{profile.email}</small></span>
        </a>
        <button type="button" onClick={copy} aria-label="Copy email" title="Copy email">
          <svg aria-hidden viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>
          </svg>
          <span>Copy</span>
        </button>
      </div>
      <a className="contact-social" href={profile.github} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .5a11.75 11.75 0 0 0-3.72 22.9c.59.1.81-.26.81-.57v-2.2c-3.28.71-3.97-1.4-3.97-1.4-.53-1.36-1.3-1.73-1.3-1.73-1.07-.73.08-.72.08-.72 1.18.08 1.8 1.22 1.8 1.22 1.05 1.8 2.76 1.28 3.43.98.11-.76.41-1.28.75-1.58-2.62-.3-5.37-1.3-5.37-5.81 0-1.29.46-2.34 1.21-3.16-.12-.3-.52-1.5.12-3.12 0 0 .98-.32 3.23 1.2a11.2 11.2 0 0 1 5.88 0c2.24-1.52 3.23-1.2 3.23-1.2.64 1.62.24 2.82.12 3.12.75.82 1.21 1.87 1.21 3.16 0 4.52-2.76 5.51-5.38 5.8.42.37.8 1.09.8 2.19v3.25c0 .31.21.68.81.57A11.75 11.75 0 0 0 12 .5Z"/>
        </svg>
        GitHub <Icon name="external" size={15}/>
      </a>
      <a className="contact-social" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden width="25" height="25" viewBox="0 0 24 24" fill="white">
          <rect width="24" height="24" rx="4" fill="#0a72d5"/><circle cx="5.8" cy="6" r="1.9"/>
          <path d="M4.2 9.2h3.2V20H4.2zM10 9.2h3.1v1.5c.7-1.1 1.9-1.8 3.4-1.8 3.1 0 4 2 4 5V20h-3.3v-5.7c0-1.6-.3-2.6-1.9-2.6-1.5 0-2 1.2-2 2.6V20H10Z"/>
        </svg>
        LinkedIn <Icon name="external" size={15}/>
      </a>
      <div className="contact-extra">
        <a href="/api/resume" className="link">Download résumé (PDF)</a>
        <span role="status">{msg}</span>
      </div>
    </div>
  );
}
