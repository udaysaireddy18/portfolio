"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Certificate } from "@/types/content";
import { Dialog, Icon } from "@/components/ui";
import { useReduced } from "@/hooks";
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

export function AchievementsShowcase({ items }: { items: Certificate[] }) {
  const [active, setActive] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReduced();

  if (!items.length) {
    return (
      <div className="ach-shell">
        <header className="ach-top">
          <div>
            <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> Verified record</p>
            <h2 id="credentials-title" className="ach-heading">Certificates &amp; <span>credentials</span></h2>
          </div>
        </header>
        <p className="ach-empty">No certificates are published yet.</p>
      </div>
    );
  }

  const current = items[Math.min(active, items.length - 1)];
  const opened = openIndex !== null ? items[Math.min(openIndex, items.length - 1)] : null;
  const issuerCount = new Set(items.map((x) => x.issuer)).size;
  const verifiedCount = items.filter((x) => x.verifyUrl).length;
  const years = items.flatMap((x) => (x.date ? [Number(x.date.slice(0, 4))] : [])).filter(Number.isFinite);
  const latest = years.length ? String(Math.max(...years)) : "—";
  const code = credentialCode(current);

  const select = (i: number, focus = false) => {
    const n = (i + items.length) % items.length;
    setActive(n);
    if (focus) tabs.current[n]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); select(i + 1, true); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); select(i - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); select(0, true); }
    else if (e.key === "End") { e.preventDefault(); select(items.length - 1, true); }
  };

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType === "touch") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const settle = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "35%");
  };

  const stepOpen = (step: number) => {
    if (openIndex === null) return;
    const n = (openIndex + step + items.length) % items.length;
    setOpenIndex(n);
    setActive(n);
  };

  return (
    <div className="ach-shell">
      <header className="ach-top">
        <div>
          <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> Verified record</p>
          <h2 id="credentials-title" className="ach-heading">Certificates &amp; <span>credentials</span></h2>
        </div>
        <p className="ach-lede">
          A public record of what I have earned. {items.every((x) => x.verifyUrl) ? "Every credential links back to its issuer for verification." : "Where available, each credential links back to its issuer for verification."}
        </p>
      </header>

      <dl className="ach-stats" aria-label="Credential summary">
        <div><dt>Credentials</dt><dd>{String(items.length).padStart(2, "0")}</dd></div>
        <div><dt>Issuing bodies</dt><dd>{String(issuerCount).padStart(2, "0")}</dd></div>
        <div><dt>Verification links</dt><dd>{String(verifiedCount).padStart(2, "0")}</dd></div>
        <div><dt>Latest issue</dt><dd>{latest}</dd></div>
      </dl>

      <div className="ach-grid" style={styleFor(current)}>
        <div id="ach-panel" role="tabpanel" aria-labelledby={`ach-tab-${current.id}`} className="ach-stage">
          <span className="ach-glow" aria-hidden />
          <article key={current.id} className="ach-card ach-swap" onPointerMove={tilt} onPointerLeave={settle}>
            <div className="ach-card-head">
              <span className="ach-badge">{current.verifyUrl && <Icon name="shield" size={15} />}{current.verifyUrl ? "Verified credential" : "Certificate"}</span>
              <span className="ach-issuer">{current.issuer}</span>
            </div>
            <div className="ach-art">
              {current.imageUrl ? (
                <Image src={current.imageUrl} alt="" width={700} height={541} sizes="(min-width: 1024px) 54vw, 92vw" className="ach-art-img" />
              ) : <CertificateCover item={current} />}
            </div>
            <div className="ach-card-foot">
              <div>
                <p className="ach-kicker">{current.via ?? "Certificate"}{current.date && <> · {formatDate(current.date)}</>}</p>
                <h3>{current.title}</h3>
              </div>
              <button type="button" className="ach-preview" onClick={() => setOpenIndex(Math.min(active, items.length - 1))} aria-haspopup="dialog">
                <Icon name="full" size={16} /> Preview
              </button>
            </div>
            <span className="ach-shine" aria-hidden />
          </article>
        </div>

        <div className="ach-side">
          <div className="ach-tabs" role="tablist" aria-label="Certificates" aria-orientation="vertical">
            {items.map((c, i) => (
              <button
                key={c.id}
                ref={(el) => { tabs.current[i] = el; }}
                id={`ach-tab-${c.id}`}
                type="button"
                role="tab"
                aria-selected={current.id === c.id}
                aria-controls="ach-panel"
                tabIndex={current.id === c.id ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
                className="ach-tab"
              >
                <span className="ach-tab-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <span className="ach-tab-copy">
                  <span className="ach-tab-title">{c.title}</span>
                  <span className="ach-tab-meta">{c.issuer}{c.date && ` · ${formatDate(c.date)}`}</span>
                </span>
                <span className="ach-tab-dot" aria-hidden />
              </button>
            ))}
          </div>

          <div className="ach-actions">
            {current.verifyUrl && (
              <a className="ach-action ach-action-verify" href={current.verifyUrl} target="_blank" rel="noreferrer noopener">
                <Icon name="shield" size={17} /> Verify credential <Icon name="external" size={14} />
                <span className="sr-only"> {current.title}, opens in a new tab</span>
              </a>
            )}
            {current.pdfUrl && (
              <a className="ach-action" href={current.pdfUrl} target="_blank" rel="noreferrer noopener">
                <Icon name="arrow" size={16} /> Open PDF
                <span className="sr-only"> of {current.title}, opens in a new tab</span>
              </a>
            )}
          </div>

          <dl className="ach-meta">
            {current.date && <div><dt>Issued</dt><dd>{formatDate(current.date)}</dd></div>}
            {current.via && <div><dt>Provider</dt><dd>{current.via}</dd></div>}
            {code && <div><dt>Credential code</dt><dd className="font-mono">{code}</dd></div>}
            <div><dt>Issuer</dt><dd>{current.issuer}</dd></div>
          </dl>
        </div>
      </div>

      <Dialog open={opened !== null} onClose={() => setOpenIndex(null)} label={opened ? `Certificate: ${opened.title}` : "Certificate"} className="ach-dialog">
        {opened && (() => {
          const openCode = credentialCode(opened);
          return (
            <div className="ach-modal" style={styleFor(opened)}>
              <div className="ach-modal-bar">
                <div className="ach-modal-heading">
                  <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> {opened.verifyUrl ? "Verified credential" : "Certificate"}</p>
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
