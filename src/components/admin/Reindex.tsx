"use client";
import { useState, useTransition } from "react";
import { rebuildIndex, type Result } from "@/app/admin/actions";
import { Button } from "@/components/ui";
export function Reindex() { const [r, set] = useState<Result>({}), [busy, go] = useTransition(); return <div className="mt-4"><Button disabled={busy} onClick={() => go(async () => set(await rebuildIndex()))}>{busy ? "Rebuilding" : "Rebuild the index"}</Button><p role="status" className={`mt-2 text-sm ${r.error ? "text-[var(--bad)]" : ""}`}>{r.error ?? r.message}</p><p className="mt-1 text-sm text-mute">Do this after changing content, so answers use the new text.</p></div>; }
