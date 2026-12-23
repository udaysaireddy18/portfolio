import Link from "next/link";
import { requireAdmin } from "@/services/auth";
import { provider } from "@/services/ai";
import { env } from "@/lib/env";
import { Reindex } from "@/components/admin/Reindex";
export default async function Page() {
  const { db, local } = await requireAdmin(), [msgs, photos, profile, idx, log, sum] = await Promise.all([db.select("contact_messages"), db.select("photos"), db.select("profiles"), db.select("ai_embeddings", { order: "created_at", desc: true, limit: 1000 }), db.select("audit_log", { order: "id", desc: true, limit: 8 }), db.rpc<{ views: number; visitors: number }>("analytics_summary", { p_days: 30 })]);
  const todo = [!profile[0]?.portrait_url && ["Add a portrait", "/admin/profile"], photos.some((p) => p.is_sample) && ["Replace the sample photographs with your own", "/admin/photos"], !provider() && ["Add an AI key so the assistant can write answers", null], !env.resendKey && !local && ["Add an email key to be told about new messages", null]].filter(Boolean) as [string, string | null][];
  return <><h1 className="text-4xl">Overview</h1><div className="mt-8 grid gap-x-12 gap-y-10 xl:grid-cols-2">
    <section><h2 className="mb-3 text-xl">Last 30 days</h2><p className="text-lg"><span className="text-fg">{sum.views}</span> page views from <span className="text-fg">{sum.visitors}</span> daily visitors, and <span className="text-fg">{msgs.filter((m) => m.status === "new").length}</span> unread messages.</p></section>
    <section><h2 className="mb-3 text-xl">Assistant</h2><p>{provider() ? `Connected to ${provider() === "gemini" ? "Gemini" : "OpenAI"}. ${idx.length} passages are indexed.` : "No AI key. Questions are answered by searching the site."}</p>{provider() && <Reindex />}</section>
    {todo.length > 0 && <section><h2 className="mb-3 text-xl">Still to do</h2><ul>{todo.map(([n, h]) => <li key={n} className="border-t border-line py-2.5">{h ? <Link href={h} className="link">{n}</Link> : n}</li>)}</ul></section>}
    <section><h2 className="mb-3 text-xl">Recent changes</h2>{log.length ? <ul className="text-[0.9375rem]">{log.map((l) => <li key={String(l.id)} className="flex justify-between gap-4 border-t border-line py-2"><span>{String(l.action)} in {String(l.table_name).replace(/_/g, " ")}</span><time className="text-mute">{new Date(String(l.at)).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</time></li>)}</ul> : <p className="text-mute">Nothing yet.</p>}</section></div></>;
}
