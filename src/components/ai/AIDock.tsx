"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

const AIDockPanel = dynamic(() => import("./AIDockPanel"), {
  ssr: false,
  loading: () => (
    <div className="ai-panel ai-panel-loading" role="status" aria-live="polite">
      <span className="ai-loading-dot" aria-hidden="true" />
      Waking UDAY.AI…
    </div>
  ),
});

export default function AIDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<{ prompt: string; nonce: number } | null>(null);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      setLoaded(true);
      setOpen(true);
      if (detail?.prompt) setPending({ prompt: detail.prompt, nonce: Date.now() });
    };
    window.addEventListener("uday:ai-open", onOpen);
    return () => window.removeEventListener("uday:ai-open", onOpen);
  }, []);

  const consumePending = useCallback(() => setPending(null), []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="ai-launcher"
          onClick={() => {
            setLoaded(true);
            setOpen(true);
          }}
          aria-label="Ask UDAY.AI — open the portfolio assistant"
        >
          <span className="ai-launcher-orb" aria-hidden="true">
            <Sparkles size={16} />
          </span>
          <span className="ai-launcher-text">
            <span className="ai-launcher-label">Ask UDAY.AI</span>
            <span className="ai-launcher-sub">AI assistant · on-device guide ready</span>
          </span>
        </button>
      )}
      {loaded && <AIDockPanel open={open} onClose={() => setOpen(false)} pending={pending} onPendingConsumed={consumePending} />}
    </>
  );
}
