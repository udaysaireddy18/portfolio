"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Education } from "@/types/content";
import { Icon } from "@/components/ui";

const palettes = [["#a4a0ff", "#764af0"], ["#74ffce", "#0084aa"], ["#8de8ff", "#426bfa"]];

function Illustration({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 400 320" className="journey-art" aria-hidden>
      <defs>
        <linearGradient id="porcelain" x2=".9" y2="1">
          <stop stopColor="#fff"/><stop offset=".38" stopColor="var(--light)"/><stop offset="1" stopColor="var(--deep)"/>
        </linearGradient>
        <linearGradient id="edge" x2="1" y2=".2">
          <stop stopColor="var(--deep)"/><stop offset=".48" stopColor="#111735"/><stop offset=".84" stopColor="var(--deep)"/><stop offset="1" stopColor="var(--light)"/>
        </linearGradient>
        <linearGradient id="night" x2=".85" y2="1">
          <stop stopColor="var(--deep)"/><stop offset=".5" stopColor="#0c163c"/><stop offset="1" stopColor="#050715"/>
        </linearGradient>
      </defs>
      {[146,116,85].map((r,i)=><ellipse key={r} cx="200" cy="252" rx={r} ry={r*.24} stroke="var(--light)" opacity={.18+i*.12} fill="none" />)}
      <g className="journey-float" strokeLinejoin="round" strokeLinecap="round" stroke="var(--light)" strokeWidth="1.4">
        {id === "tecninit" ? <>
          <path d="M94 66Q92 55 105 50L270 24Q283 22 286 36L304 182L114 213Z" fill="url(#edge)" />
          <path d="M103 65L277 37L294 174L122 202Z" fill="url(#night)" />
          <path d="M114 213L304 182L374 226L178 268L114 224Z" fill="url(#edge)" />
          <path d="M114 213L304 182L374 219L178 260Z" fill="url(#porcelain)" />
          <path d="M138 214L299 188L335 206L171 237Z" fill="#111738" />
          <path d="M221 234L271 224L289 233L238 244Z" fill="url(#edge)" />
          <g strokeWidth="7" fill="none" transform="rotate(-9 195 115)"><path d="M172 97L149 116L172 135M219 97L242 116L219 135M205 84L185 149" /></g>
          <g strokeWidth="2"><path d="M86 112l-42 6m47 7-28 5m240-33 52-8m-47 21 29-4"/></g>
        </> : id === "diploma" ? <>
          {[0,1,2].map(i=><g key={i} transform={`translate(${i===1?12:0},${-i*44})`}>
            <path d="M55 184L210 132L339 176V210L185 266L55 219Q38 206 55 184Z" fill="url(#edge)" />
            <path d="M185 230L339 176L335 206L185 260Q172 242 185 230Z" fill="url(#porcelain)" />
            <path d="M55 184L210 132L339 176L185 230Z" fill="url(#night)" />
            <path d="M71 199L148 226M70 206L121 224" opacity=".75"/>
          </g>)}
          <path d="M236 129L257 121V174L247 163L236 180Z" fill="var(--deep)"/>
          <path d="M134 95L209 70L260 88L185 113Z" fill="url(#porcelain)"/>
        </> : <>
          <path d="M107 138L116 210Q182 263 284 203L292 131Z" fill="url(#edge)" />
          <path d="M114 195Q187 252 285 189" fill="none" strokeWidth="3"/>
          <path d="M33 117V129L194 197L366 121V109Z" fill="url(#edge)" />
          <path d="M33 117L199 45L366 109L194 184Z" fill="url(#porcelain)" />
          <path d="M50 117L199 53L348 109L194 176Z" stroke="#fff" opacity=".52" fill="none"/>
          <path d="M198 112L306 139L309 202" fill="none" stroke="#fff3bd" strokeWidth="4"/>
          <ellipse cx="198" cy="112" rx="12" ry="6" fill="url(#edge)"/>
          <path d="M309 193Q296 209 296 237L324 233Q321 209 309 193Z" fill="#ffce79" stroke="#fff1bd"/>
          <circle cx="309" cy="195" r="7" fill="#fff5cc" stroke="#ffce79"/>
        </>}
      </g>
    </svg>
  );
}

export function Journey({ items }: { items: Education[] }) {
  const [index, select] = useState(Math.max(0, items.findIndex(e => e.status === "current")));
  const entry = items[index];
  if (!entry) return null;
  const [light, deep] = palettes[index % palettes.length];
  return (
    <div className="journey" style={{ "--light": light, "--deep": deep } as CSSProperties}>
      <div className="journey-rail" role="group" aria-label="Education milestones">
        {items.map((item,i)=><button type="button" key={item.id} aria-pressed={i===index} aria-controls="milestone" onClick={()=>select(i)}>
          <span>{item.degree}</span><small>{item.period.split(" · ")[0]}</small>
        </button>)}
      </div>
      <section id="milestone" className="milestone" aria-live="polite">
        <div className="journey-stage">
          <span aria-hidden>{String(index+1).padStart(2,"0")}</span>
          {entry.imageUrl ? <Image src={entry.imageUrl} alt={entry.institution} width={500} height={375} /> : <Illustration key={entry.id} id={entry.id}/>}
        </div>
        <div className="journey-story">
          <div key={entry.id}>
            <p className="bio-label">{entry.degree} · {entry.period}</p>
            <h3>{entry.field}</h3>
            <p className="journey-school">{entry.institution}</p>
            <p>{entry.summary}</p>
            {entry.details.map(detail=><p key={detail}>{detail}</p>)}
          </div>
          <div className="journey-controls">
            <button type="button" aria-label="Previous milestone" onClick={()=>select((index+items.length-1)%items.length)}><Icon name="left"/></button>
            <span>{index+1} / {items.length}</span>
            <button type="button" aria-label="Next milestone" onClick={()=>select((index+1)%items.length)}><Icon name="arrow"/></button>
          </div>
        </div>
      </section>
    </div>
  );
}
