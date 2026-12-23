"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Info, Maximize2, Minimize2, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Photo } from "@/types/content";

export default function PerspectiveGallery({
  photos,
  samples,
  usingSamples,
}: {
  photos: Photo[];
  samples: Photo[];
  usingSamples: boolean;
}) {
  const items = usingSamples ? samples : photos;
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((p) => p.category)))], [items]);
  const [filter, setFilter] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<Element | null>(null);

  const visible = useMemo(() => (filter === "All" ? items : items.filter((p) => p.category === filter)), [items, filter]);
  const current = openIndex !== null ? visible[openIndex] : null;

  const close = useCallback(() => {
    setOpenIndex(null);
    setZoomed(false);
    setShowInfo(false);
    if (lastFocused.current instanceof HTMLElement) lastFocused.current.focus();
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setZoomed(false);
      setOpenIndex((i) => (i === null ? i : (i + dir + visible.length) % visible.length));
    },
    [visible.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    lastFocused.current = document.activeElement;
    document.body.classList.add("overlay-open");
    const t = window.setTimeout(() => closeRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key.toLowerCase() === "z") setZoomed((z) => !z);
      else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])");
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("overlay-open");
    };
  }, [openIndex, close, step]);

  // Reset the lightbox if the filter changes while browsing.
  useEffect(() => {
    setOpenIndex(null);
    setZoomed(false);
  }, [filter]);

  return (
    <div className="gallery">
      <div className="gallery-toolbar">
        <div className="gallery-filters" role="group" aria-label="Filter photographs by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`gallery-filter ${filter === c ? "is-active" : ""}`}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {c}
              <span>{c === "All" ? items.length : items.filter((p) => p.category === c).length}</span>
            </button>
          ))}
        </div>
        <p className="gallery-count mono-label">
          {visible.length} {visible.length === 1 ? "frame" : "frames"} {usingSamples ? "· sample plates" : "· original work"}
        </p>
      </div>

      {usingSamples && (
        <div className="sample-banner" role="note">
          <Camera size={16} aria-hidden="true" />
          <p>
            <strong>Gallery awaiting original photographs.</strong> No personal photographs have been published yet, so
            these seven procedural plates are clearly marked as samples. Real photographs uploaded through the private
            admin dashboard replace them automatically.
          </p>
        </div>
      )}

      <div className="gallery-grid">
        {visible.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className={`gallery-item ${photo.isSample ? "is-sample" : ""}`}
            onClick={() => setOpenIndex(i)}
            aria-label={`Open ${photo.title}${photo.isSample ? " (sample plate, not a photograph)" : ""}`}
            data-reveal
            style={{ "--reveal-delay": `${(i % 4) * 60}ms` } as React.CSSProperties}
          >
            <span className="gallery-item-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
              {photo.isSample && <span className="sample-ribbon">Sample plate</span>}
              <span className="gallery-item-hover" aria-hidden="true">
                <Maximize2 size={18} /> View
              </span>
            </span>
            <span className="gallery-item-meta">
              <span className="gallery-item-title">{photo.title}</span>
              <span className="gallery-item-cat mono-label">{photo.category}</span>
            </span>
          </button>
        ))}
      </div>

      {!usingSamples && photos.length === 0 && (
        <p className="gallery-empty">No photographs are published yet.</p>
      )}

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} — image viewer`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="lightbox-frame" ref={dialogRef}>
            <div className="lightbox-top">
              <div className="lightbox-title">
                <span className="mono-label">{current.category}</span>
                <strong>{current.title}</strong>
                {current.isSample && <span className="sample-ribbon lightbox-ribbon">Sample plate · not a photograph</span>}
              </div>
              <div className="lightbox-actions">
                <button type="button" className="icon-btn" onClick={() => setZoomed((z) => !z)} aria-label={zoomed ? "Zoom out" : "Zoom in"} aria-pressed={zoomed} title="Z (zoom)">
                  {zoomed ? <ZoomOut size={17} aria-hidden="true" /> : <ZoomIn size={17} aria-hidden="true" />}
                </button>
                <button type="button" className="icon-btn" onClick={() => setShowInfo((s) => !s)} aria-label="Toggle image information" aria-pressed={showInfo}>
                  <Info size={17} aria-hidden="true" />
                </button>
                <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label="Close image viewer" title="Esc">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className={`lightbox-stage ${zoomed ? "is-zoomed" : ""}`} onClick={() => setZoomed((z) => !z)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.src} alt={current.alt} className="lightbox-img" draggable={false} />
              {current.isSample && <span className="lightbox-watermark">SAMPLE</span>}
            </div>

            <div className="lightbox-bottom">
              <button type="button" className="icon-btn lightbox-nav" onClick={() => step(-1)} aria-label="Previous image">
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <div className="lightbox-caption">
                <p>
                  {current.title} <span className="mono-label">· {String((openIndex ?? 0) + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}</span>
                </p>
                <p className="lightbox-hint mono-label">
                  {current.isSample
                    ? "Procedural sample — generated for layout only, not a photograph"
                    : "Original photograph by Medapati Uday Sai Reddy"}
                </p>
              </div>
              <button type="button" className="icon-btn lightbox-nav" onClick={() => step(1)} aria-label="Next image">
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>

            {showInfo && (
              <aside className="lightbox-info" aria-label="Image details">
                <p className="mono-label">Details</p>
                <dl>
                  <div><dt>Title</dt><dd>{current.title}</dd></div>
                  <div><dt>Category</dt><dd>{current.category}</dd></div>
                  <div><dt>Type</dt><dd>{current.isSample ? "Procedural sample plate (not a photograph)" : "Original photograph"}</dd></div>
                  <div><dt>Dimensions</dt><dd>{current.width} × {current.height}</dd></div>
                  {current.exif?.camera && <div><dt>Camera</dt><dd>{current.exif.camera}</dd></div>}
                  {current.exif?.lens && <div><dt>Lens</dt><dd>{current.exif.lens}</dd></div>}
                  {current.exif?.focalLength && <div><dt>Focal length</dt><dd>{current.exif.focalLength}</dd></div>}
                  {current.exif?.aperture && <div><dt>Aperture</dt><dd>{current.exif.aperture}</dd></div>}
                  {current.exif?.shutter && <div><dt>Shutter</dt><dd>{current.exif.shutter}</dd></div>}
                  {current.exif?.iso && <div><dt>ISO</dt><dd>{current.exif.iso}</dd></div>}
                </dl>
                <p className="lightbox-info-note">Only camera settings supplied by the author are shown — never GPS or location metadata.</p>
              </aside>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
