"use client";
import { useEffect, useId, useRef, type ReactNode, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Button({ solid, sm, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { solid?: boolean; sm?: boolean }) {
  return <button type="button" {...p} className={cn("btn", solid && "btn-solid", sm && "btn-sm", className)} />;
}

/** Native dialog: focus is trapped and Escape closes it without extra code. */
export function Dialog({ open, onClose, label, children, className }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref} aria-label={label} data-lenis-prevent onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cn("m-auto max-h-[100dvh] max-w-[100vw] bg-bg text-fg2", className)}
    >
      {open && children}
    </dialog>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; name: string }[]; value: T; onChange: (t: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="scroll-x no-bar flex border-b border-line">
      {tabs.map((t, i) => (
        <button
          key={t.id} role="tab" type="button" aria-selected={value === t.id} tabIndex={value === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            const n = (i + d + tabs.length) % tabs.length;
            onChange(tabs[n].id);
            (e.currentTarget.parentElement!.children[n] as HTMLElement).focus();
          }}
          className={cn("-mb-px min-h-11 shrink-0 border-b px-4 font-display text-[0.9375rem] transition-colors -outline-offset-2", value === t.id ? "border-fg text-fg" : "border-transparent text-mute hover:text-fg")}
        >
          {t.name}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  const text = format ? format(value) : String(Math.round(value * 1000) / 1000);
  return (
    <div className="min-w-0">
      <div className="flex justify-between gap-3 text-sm"><label htmlFor={id}>{label}</label><span className="tech text-fg">{text}</span></div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}

export function Select<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: { id: T; name: string }[] | T[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn("mb-1 block text-sm", hideLabel && "sr-only")}>{label}</label>
      <select id={id} className="field min-h-11 py-1.5 text-[0.9375rem]" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => { const v = typeof o === "string" ? { id: o, name: o } : o; return <option key={v.id} value={v.id}>{v.name}</option>; })}
      </select>
    </div>
  );
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: (p: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-fg">{label}</label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-d` : undefined })}
      {(error || hint) && <p id={`${id}-d`} className={cn("mt-1.5 text-sm", error ? "text-[var(--bad)]" : "text-mute")}>{error || hint}</p>}
    </div>
  );
}

const paths: Record<string, string> = {
  arrow: "M5 12h14M13 6l6 6-6 6", up: "M7 17 17 7M8 7h9v9", close: "M6 6l12 12M18 6 6 18", menu: "M4 8h16M4 16h16", search: "M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM20 20l-4.5-4.5",
  play: "M8 5v14l11-7z", pause: "M8 5v14M16 5v14", reset: "M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5", step: "M6 5v14l9-7zM18 5v14", mic: "M12 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3",
  send: "M4 12 20 5l-5 15-3-6z", full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", sound: "M4 10v4h4l5 4V6l-5 4zM17 9a4 4 0 0 1 0 6", stop: "M6 6h12v12H6z", left: "M19 12H5M11 6l-6 6 6 6", plus: "M12 5v14M5 12h14",
  check: "M4.5 12.5 9.5 17.5 19.5 6.5", award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.5 14 7 22l5-3 5 3-1.5-8", shield: "M12 2.5 4.5 6v5.5c0 4.7 3.1 7.8 7.5 9.5 4.4-1.7 7.5-4.8 7.5-9.5V6L12 2.5ZM8.8 12l2.2 2.2 4.3-4.4", external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
};
export function Icon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", className)}><path d={paths[name]} /></svg>;
}
/** The monogram: a U that is also an open ring. */
export function Monogram({ size = 26, className }: { size?: number; className?: string }) {
  return <svg aria-hidden viewBox="0 0 32 32" width={size} height={size} className={className}><path d="M8 5v11a8 8 0 0 0 16 0V5" fill="none" stroke="currentColor" strokeWidth="5" /></svg>;
}
