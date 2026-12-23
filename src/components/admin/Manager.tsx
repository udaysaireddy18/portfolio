"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Section } from "@/config/admin";
import { deleteRow, reorder, setPublished } from "@/app/admin/actions";
import { Button, Dialog } from "@/components/ui";
import { Editor, type Row } from "./Editor";
type Refs = Record<string, { id: string; name: string }[]>;
export function Manager({ section: s, rows, refs }: { section: Section; rows: Row[]; refs: Refs }) {
  const [edit, setEdit] = useState<Row | null>(null), [ask, setAsk] = useState<Row | null>(null), [msg, setMsg] = useState(""), [busy, go] = useTransition(), router = useRouter();
  const act = (f: () => Promise<{ error?: string }>, ok: string) => go(async () => { const r = await f(); setMsg(r.error ?? ok); router.refresh(); }), move = (i: number, d: number) => { const ids = rows.map((r) => String(r.id)); [ids[i], ids[i + d]] = [ids[i + d], ids[i]]; act(() => reorder(s.slug, ids), "Order saved"); }, sub = s.fields.find((f) => f.type === "ref");
  if (edit) return <><button type="button" className="link mb-6 min-h-9" onClick={() => setEdit(null)}>Back to {s.title.toLowerCase()}</button><h1 className="mb-8 text-3xl">{edit.id ? String(edit[s.name]) : `New ${s.one}`}</h1><Editor section={s} row={edit} refs={refs} done={() => { setEdit(null); setMsg("Saved"); router.refresh(); }} /></>;
  return (
    <><div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-4xl">{s.title}</h1><Button solid onClick={() => setEdit({ published: false })}>New {s.one}</Button></div><p role="status" className="my-4 min-h-6 text-sm">{busy ? "Working" : msg}</p>
      {rows.length ? <ul className="border-t border-line">{rows.map((r, i) => <li key={String(r.id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3"><div className="min-w-0 flex-1 basis-56"><button type="button" onClick={() => setEdit(r)} className="block max-w-full truncate text-left text-lg text-fg hover:underline">{String(r[s.name])}</button><p className="text-sm text-mute">{[sub && refs[sub.ref!]?.find((x) => x.id === r[sub.key])?.name, r.status, r.is_sample && "Sample", r.published ? "Published" : "Draft"].filter(Boolean).join(", ")}</p></div>
        <div className="flex flex-wrap gap-1.5"><Button sm aria-label={`Move ${r[s.name]} up`} disabled={busy || i === 0} onClick={() => move(i, -1)}>↑</Button><Button sm aria-label={`Move ${r[s.name]} down`} disabled={busy || i === rows.length - 1} onClick={() => move(i, 1)}>↓</Button><Button sm disabled={busy} onClick={() => act(() => setPublished(s.slug, String(r.id), !r.published), r.published ? "Hidden from the site" : "Published")}>{r.published ? "Unpublish" : "Publish"}<span className="sr-only"> {String(r[s.name])}</span></Button><Button sm onClick={() => setEdit(r)}>Edit<span className="sr-only"> {String(r[s.name])}</span></Button><Button sm onClick={() => setAsk(r)}>Delete<span className="sr-only"> {String(r[s.name])}</span></Button></div></li>)}</ul> : <p>Nothing here yet.</p>}
      <Dialog open={!!ask} onClose={() => setAsk(null)} label="Confirm deletion" className="w-[min(28rem,calc(100vw-2rem))] border border-line p-6">{ask && <><h2 className="text-2xl">Delete “{String(ask[s.name])}”?</h2><p className="my-4">This cannot be undone. To hide it and keep it, unpublish it.</p><div className="flex gap-2"><Button solid onClick={() => { const id = String(ask.id); setAsk(null); act(() => deleteRow(s.slug, id), "Deleted"); }}>Delete</Button><Button onClick={() => setAsk(null)}>Keep</Button></div></>}</Dialog></>
  );
}
