import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profileSection, sections } from "@/config/admin";
import { requireAdmin } from "@/services/auth";
import { Manager } from "@/components/admin/Manager";
import { Editor } from "@/components/admin/Editor";
import { Conversations, Messages } from "@/components/admin/Inbox";
import { Analytics, type Summary } from "@/components/admin/Analytics";
type P = { params: Promise<{ section: string }> }; const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = (await params).section; return { title: sections.find((x) => x.slug === s)?.title ?? s[0].toUpperCase() + s.slice(1) }; }
export default async function Page({ params }: P) {
  const { section } = await params, { db, local } = await requireAdmin();
  if (section === "messages") return <Messages rows={plain(await db.select("contact_messages", { order: "created_at", desc: true, limit: 300 }))} live={local ? null : { url: process.env.NEXT_PUBLIC_SUPABASE_URL!, key: (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)! }} />;
  if (section === "conversations") return <Conversations rows={plain(await db.select("ai_messages", { order: "id", limit: 1000 }))} />; if (section === "analytics") return <Analytics s={plain(await db.rpc<Summary>("analytics_summary", { p_days: 30 }))} />;
  if (section === "profile") return <><h1 className="mb-8 text-4xl">Profile</h1><Editor section={profileSection} row={plain((await db.select("profiles"))[0] ?? {})} refs={{}} /></>;
  const s = sections.find((x) => x.slug === section); if (!s) notFound(); const refs: Record<string, { id: string; name: string }[]> = {}; for (const f of s.fields) if (f.ref) refs[f.ref] = (await db.select(f.ref, { order: "position" })).map((r) => ({ id: String(r.id), name: String(r.name ?? r.title) }));
  return <Manager key={s.slug} section={s} rows={plain(await db.select(s.table, { order: "position" }))} refs={refs} />;
}
