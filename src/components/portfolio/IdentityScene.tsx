"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLoop, useMedia, useReduced, useVisible } from "@/hooks";
import type { Profile } from "@/types/content";
import { Icon } from "@/components/ui";

// Perspective projection of a rolling grid. The far rows pack together on the horizon.
function Terrain({ photo }: { photo: boolean }) {
  const [canvas, visible] = useVisible<HTMLCanvasElement>();
  const reduced = useReduced();
  const mobile = useMedia("(pointer: coarse), (max-width: 760px)");
  const draw = useCallback((time: number) => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const w = el.clientWidth, h = el.clientHeight;
    const ratio = Math.min(devicePixelRatio, mobile ? 1 : 1.6);
    if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = time * .48;
    if (photo) {
      for (let k = 0; k < 8; k++) {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let i = 0; i <= w; i += mobile ? 3 : 2) {
          const x = i / w * 8 + k * 29 + Math.sin(t) * .05;
          let y = .51 + k * .055;
          for (let j = 1; j < 160; j *= 2.14) y += Math.sin(x * j + k * j) * .075 / j;
          ctx.lineTo(i, h * y);
        }
        ctx.lineTo(w, h);
        ctx.fillStyle = `hsl(${342-k*10} 32% ${40-k*5}% / .86)`;
        ctx.fill();
      }
      return;
    }
    const cols = Math.min(230, Math.ceil(w / 5));
    const rows = mobile ? 44 : 76;
    for (let row = 0; row < rows; row++) {
      const z = (row / rows) ** 1.6;
      const step = (1 + z * 1.6) / cols;
      ctx.fillStyle = `hsla(${184 + z*83},96%,${71 + z*10}%,${.76 - z*.35})`;
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = i * step - .8*z;
        if (x < 0 || x > 1) continue;
        const wave = Math.sin(7*x + t - z*4) * .12 + Math.sin(13*x + z*5 + t*.65) * .067;
        const y = .48 + z*.58 + wave + .11*Math.sin(x*4 + z*3);
        const r = (mobile ? 1.35 : 1) + z * 1.3;
        ctx.rect(x*w, y*h, r, r);
      }
      ctx.fill();
    }
  }, [canvas, photo, mobile]);
  const still = reduced || (mobile && photo);
  useEffect(() => {
    if (!still || !canvas.current) return;
    const observer = new ResizeObserver(() => draw(0));
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [still, draw, canvas]);
  const previous = useRef(-100);
  useLoop((_, t) => {
    if (t - previous.current > (mobile ? .048 : .032) || t < previous.current) {
      previous.current = t;
      draw(t);
    }
  }, visible && !still);
  return <canvas ref={canvas} className="id-terrain" aria-hidden />;
}

export function IdentityScene({ profile }: { profile: Profile }) {
  const [photo, setPhoto] = useState(false);
  const reduced = useReduced();
  return (
    <section className="id-scene" data-lens={photo} aria-labelledby="dim-title"
      onPointerMove={e => {
        if (reduced || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--dx", ((e.clientX - box.left) / box.width - .5) * 32 + "px");
        e.currentTarget.style.setProperty("--dy", ((e.clientY - box.top) / box.height - .5) * 24 + "px");
      }}>
      <div className="id-sky" aria-hidden />
      <Terrain photo={photo} />
      <div className="wrap id-composition">
        <div className="id-portrait">
          <div className="id-sun" aria-hidden />
          <svg className="id-dial" viewBox="-260 -260 520 520" aria-hidden>
            <circle r="237" stroke="currentColor" strokeOpacity=".45" fill="none" />
            <circle r="225" stroke="currentColor" strokeWidth="6" strokeDasharray=".9 5" fill="none" />
            {Array.from({length:36},(_,i)=><path key={i} d="M0 -218V-230" transform={`rotate(${10*i})`} stroke="currentColor"/>)}
            <path d="M-255 0h36M219 0h36M0 -255v36M0 219v36" stroke="currentColor"/>
            <circle cx="0" cy="-237" r="5" fill="currentColor" />
          </svg>
          {profile.portraitUrl && <Image src={profile.portraitUrl} alt={`Illustration of ${profile.fullName}`} width={900} height={900} sizes="(max-width: 760px) 85vw, 44vw" priority />}
          <span className="id-frame" aria-hidden />
          {photo && <div className="id-settings" aria-hidden>ISO 100 &nbsp; / &nbsp; ƒ 2.8 &nbsp; / &nbsp; 1⁄500</div>}
        </div>
        <div className="id-text page-in">
          <p className="id-meta"><span /> Identity &nbsp; / &nbsp; {profile.location}</p>
          <h1 id="dim-title">{profile.displayName.split(" ").slice(0,-1).join(" ")} <em>{profile.displayName.split(" ").at(-1)}<b>.</b></em></h1>
          <div className="id-switch" role="group" aria-label="Explore my roles">
            {profile.roles.slice(0,2).map((role,i)=>
              <button key={role} type="button" aria-pressed={photo === (i===1)} onClick={()=>setPhoto(i===1)}>
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden>
                  {i===0 ? <path d="M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18"/> : <><path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/></>}
                </svg>{role}
              </button>)}
          </div>
          <p className="id-message" aria-live="polite" key={String(photo)}>{photo ? profile.photographyInterest : profile.ambitions}</p>
          <div className="id-actions">
            <a href="#about">My story <span aria-hidden>↓</span></a>
            <a href="/api/resume">Résumé <Icon name="external" size={15} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
