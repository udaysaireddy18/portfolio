"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button type="button" className="btn btn-ghost pro-action-btn" onClick={() => window.print()}>
      <Printer size={15} aria-hidden="true" /> Print / save PDF
    </button>
  );
}
