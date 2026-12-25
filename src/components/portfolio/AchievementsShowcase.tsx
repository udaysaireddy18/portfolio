"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { Certificate } from "@/types/content";
import { Dialog, Icon } from "@/components/ui";
import { formatDate } from "@/lib/utils";

const tones: Record<string, [string, string]> = {
  "gcp-core-infrastructure": ["#7dd3fc", "#6366f1"],
  "prompt-engineering": ["#f0abfc", "#8b5cf6"],
  agile: ["#fdba74", "#fb7185"],
  dbms: ["#86efac", "#2dd4bf"],
};
const fallback: [string, string] = ["#8de8ff", "#818cf8"];
const toneFor = (c: Certificate) => tones[c.id] ?? fallback;
const styleFor = (c: Certificate) => ({ "--ach-a": toneFor(c)[0], "--ach-b": toneFor(c)[1] }) as CSSProperties;

function credentialCode(c: Certificate): string | null {
  if (!c.verifyUrl) return null;
  try {
    const tail = new URL(c.verifyUrl).pathname.replace(/\/+$/, "").split("/").pop();
    if (!tail) return null;
    const code = decodeURIComponent(tail);
    return code.length > 1 && code.length < 40 ? code : null;
  } catch {
    return null;
  }
}

function CertificateCover({ item }: { item: Certificate }) {
  return (
    <div className="ach-cover">
      <span className="ach-cover-grid" aria-hidden />
      <span className="ach-seal" aria-hidden><Icon name="award" size={42} /></span>
      <div className="ach-cover-copy">
        <span className="ach-cover-kicker">{item.via ?? "Certificate"}</span>
        <strong>{item.issuer}</strong>
        <span>{item.title}</span>
      </div>
    </div>
  );
}

function Emblem({ index }: { index: number }) {
  return (
    <svg viewBox="-110 -110 220 220" className="credential-emblem" aria-hidden>
      <g fill="none" strokeWidth="1.15">
        {Array.from({ length: 60 }, (_, i) => (
          <ellipse key={i} rx={74 - (index % 3) * 6} ry={24 + index % 4 * 5}
            transform={`rotate(${i * 6}) translate(25 0) rotate(${i * (index % 4 + 2) * 3})`}
            stroke={`color-mix(in srgb, var(--ach-a) ${Math.abs(30-i)*3}%, var(--ach-b))`} />
        ))}
      </g>
    </svg>
  );
}

export function AchievementsShowcase({ items }: { items: Certificate[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const opened = openIndex === null ? null : items[openIndex];
  const stepOpen = (step: number) => setOpenIndex(i => i === null ? null : (i + step + items.length) % items.length);

  return (
    <div className="ach-shell">
      <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> Learning archive · {String(items.length).padStart(2, "0")}</p>
      <h2 id="credentials-title" className="ach-heading">Certificates &amp; <span>credentials</span></h2>
      {!items.length && <p className="ach-empty">No certificates are published yet.</p>}
      <div className="credential-grid">
        {items.map((c, i) => (
          <article key={c.id} className="credential" style={styleFor(c)}>
            <button className="credential-open" type="button" aria-haspopup="dialog" onClick={() => setOpenIndex(i)}
              aria-label={`Preview ${c.title}`}>
              <Emblem index={i} />
              <span className="credential-expand"><Icon name="full" size={16} /></span>
            </button>
            <div className="credential-info">
              <p className="ach-kicker">{c.issuer}</p>
              <h3>{c.title}</h3>
              <p className="text-sm text-mute">{[c.via, c.date && formatDate(c.date)].filter(Boolean).join(" · ") || "Skill badge"}</p>
              <div className="flex flex-wrap gap-x-5 text-sm">
                <button type="button" aria-haspopup="dialog" className="min-h-11 hover:underline" onClick={() => setOpenIndex(i)}>View details</button>
                {c.verifyUrl && <a className="inline-flex min-h-11 items-center gap-2 hover:underline" href={c.verifyUrl} target="_blank" rel="noopener noreferrer">Verify <Icon name="external" size={14} /></a>}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={opened !== null} onClose={() => setOpenIndex(null)} label={opened ? `Certificate: ${opened.title}` : "Certificate"} className="ach-dialog">
        {opened && (() => {
          const openCode = credentialCode(opened);
          return (
            <div className="ach-modal" style={styleFor(opened)}>
              <div className="ach-modal-bar">
                <div className="ach-modal-heading">
                  <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> {opened.verifyUrl ? "Credential" : "Certificate"}</p>
                  <p className="ach-modal-title">{opened.title}</p>
                </div>
                <div className="ach-modal-tools">
                  {items.length > 1 && (
                    <button type="button" className="ach-iconbtn" onClick={() => stepOpen(-1)} aria-label="Previous certificate"><Icon name="left" size={18} /></button>
                  )}
                  {items.length > 1 && (
                    <button type="button" className="ach-iconbtn" onClick={() => stepOpen(1)} aria-label="Next certificate"><Icon name="arrow" size={18} /></button>
                  )}
                  <button type="button" className="ach-iconbtn ach-close" onClick={() => setOpenIndex(null)} aria-label="Close certificate preview"><Icon name="close" size={19} /></button>
                </div>
              </div>
              <div className="ach-modal-body">
                <div className="ach-modal-art">
                  <div className="ach-modal-frame">
                    {opened.imageUrl ? (
                      <Image src={opened.imageUrl} alt={`Certificate for ${opened.title}, issued by ${opened.issuer}`} fill sizes="(min-width: 820px) 62vw, 100vw" className="ach-modal-img" />
                    ) : <CertificateCover item={opened} />}
                  </div>
                </div>
                <aside className="ach-modal-info">
                  <div>
                    <p className="ach-kicker">{opened.via ?? "Certificate"}</p>
                    <h2>{opened.title}</h2>
                    <p className="ach-modal-issuer">Issued by {opened.issuer}</p>
                  </div>
                  <dl className="ach-details">
                    <div><dt>Issuer</dt><dd>{opened.issuer}</dd></div>
                    {opened.via && <div><dt>Provider</dt><dd>{opened.via}</dd></div>}
                    {opened.date && <div><dt>Issued</dt><dd>{formatDate(opened.date)}</dd></div>}
                    {openCode && <div><dt>Credential code</dt><dd className="font-mono">{openCode}</dd></div>}
                  </dl>
                  <div className="ach-modal-actions">
                    {opened.verifyUrl && (
                      <a className="ach-action ach-action-verify" href={opened.verifyUrl} target="_blank" rel="noreferrer noopener">
                        <Icon name="shield" size={17} /> Verify credential <Icon name="external" size={14} />
                        <span className="sr-only">, opens in a new tab</span>
                      </a>
                    )}
                    {opened.pdfUrl && (
                      <a className="ach-action" href={opened.pdfUrl} target="_blank" rel="noreferrer noopener">
                        <Icon name="arrow" size={16} /> Open PDF
                        <span className="sr-only">, opens in a new tab</span>
                      </a>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          );
        })()}
      </Dialog>
    </div>
  );
}
