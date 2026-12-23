"use client";

import type { ReactNode } from "react";

export default function AskUdayButton({
  prompt,
  className = "btn btn-primary",
  children,
  ariaLabel,
}: {
  prompt?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      onClick={() => window.dispatchEvent(new CustomEvent("uday:ai-open", { detail: { prompt } }))}
    >
      {children}
    </button>
  );
}
