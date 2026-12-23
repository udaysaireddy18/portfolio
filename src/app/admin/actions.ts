"use server";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { profileSection, sections, type Section } from "@/config/admin";
import { nullable, rowSchema } from "@/lib/validation/admin";
import { fieldErrors } from "@/lib/validation/contact";
import { requireAdmin, signIn, signOut } from "@/services/auth";
import { bumpRate } from "@/services/rate";
import { visitor } from "@/lib/request";
import { knowledge } from "@/services/retrieval";
import { embed, provider } from "@/services/ai";
export interface Result { ok?: boolean; error?: string; fields?: Record<string, string>; message?: string }
const find = (slug: string): Section => { const s = slug === "profile" ? profileSection : sections.find((x) => x.slug === slug); if (!s) throw new Error("Unknown section"); return s; };
/** Database wording is for the log. The person sees something they can act on. */
const explain = (e: unknown): string => { const m = e instanceof Error ? e.message : ""; console.error("admin:", m); return /duplicate|unique/i.test(m) ? "Something with that name or address already exists." : /foreign key/i.test(m) ? "Something else still uses this. Move or remove that first." : "This could not be saved."; };
const refresh = () => { updateTag("content"); revalidatePath("/", "layout"); };
export async function login(_: Result, f: FormData): Promise<Result> { const h = await headers(), who = visitor(new Request("http://admin", { headers: { "x-forwarded-for": h.get("x-forwarded-for") ?? "" } }), "login"); if (!(await bumpRate(`login:${who}`, 8, 900))) return { error: "Too many attempts. Wait 15 minutes and try again." }; const p = z.object({ email: z.string().max(200).default(""), password: z.string().min(1).max(300) }).safeParse(Object.fromEntries(f)); if (!p.success) return { error: "Enter your password." }; const e = await signIn(p.data.email, p.data.password); if (e) return { error: e }; redirect("/admin"); }
export async function logout() { await signOut(); redirect("/admin/login"); }
export async function saveRow(slug: string, data: unknown): Promise<Result> {
  const { db } = await requireAdmin(), s = find(slug), p = rowSchema(s).safeParse(data); if (!p.success) return { error: "Please check the highlighted fields.", fields: fieldErrors(p.error) }; const row = { ...p.data } as Record<string, unknown>; for (const k of nullable) if (row[k] === "") row[k] = null; if (s.table === "archive_projects") row.github ??= "";
  try { if (s.slug === "profile") row.id = "owner"; else if (!row.id) { row.id = crypto.randomUUID(); const all = await db.select(s.table, { order: "position", desc: true, limit: 1 }); row.position = Number(all[0]?.position ?? 0) + 1; } else { const was = (await db.select(s.table)).find((r) => r.id === row.id); if (!was) return { error: "This was deleted by someone else." }; row.position = was.position; } await db.save(s.table, row); } catch (e) { return { error: explain(e) }; } refresh(); return { ok: true, message: "Saved" };
}
export async function deleteRow(slug: string, id: string): Promise<Result> { const { db } = await requireAdmin(), s = find(slug); if (s.slug === "profile") return { error: "The profile cannot be deleted." }; try { await db.remove(s.table, z.string().max(80).parse(id)); } catch (e) { return { error: explain(e) }; } refresh(); return { ok: true }; }
export async function setPublished(slug: string, id: string, on: boolean): Promise<Result> { const { db } = await requireAdmin(), s = find(slug); if (!s.publish) return { error: "This cannot be published." }; try { const row = (await db.select(s.table)).find((r) => r.id === id); if (!row) return { error: "This was deleted." }; const { updated_at: _u, ...rest } = row; void _u; await db.save(s.table, { ...rest, published: z.boolean().parse(on) }); } catch (e) { return { error: explain(e) }; } refresh(); return { ok: true }; }
export async function reorder(slug: string, ids: string[]): Promise<Result> { const { db } = await requireAdmin(), s = find(slug); if (!s.position) return { error: "This has no order." }; try { await db.rpc("reorder_rows", { p_table: s.table, p_ids: z.array(z.string().max(80)).max(500).parse(ids) }); } catch (e) { return { error: explain(e) }; } refresh(); return { ok: true }; }
export async function messageStatus(id: string, status: string): Promise<Result> { const { db } = await requireAdmin(); const st = z.enum(["new", "read", "replied", "spam"]).parse(status); try { const m = (await db.select("contact_messages")).find((x) => x.id === id); if (!m) return { error: "This message was deleted." }; await db.save("contact_messages", { ...m, status: st }); } catch (e) { return { error: explain(e) }; } revalidatePath("/admin"); return { ok: true }; }
export async function deleteMessage(id: string): Promise<Result> { const { db } = await requireAdmin(); try { await db.remove("contact_messages", z.uuid().parse(id)); } catch (e) { return { error: explain(e) }; } revalidatePath("/admin"); return { ok: true }; }
export async function deleteConversation(id: string): Promise<Result> { const { db } = await requireAdmin(); try { await db.remove("ai_conversations", z.uuid().parse(id)); } catch (e) { return { error: explain(e) }; } revalidatePath("/admin"); return { ok: true }; }
export async function rebuildIndex(): Promise<Result> { const { db } = await requireAdmin(); if (!provider()) return { error: "Add GEMINI_API_KEY or OPENAI_API_KEY first. Until then the assistant uses keyword search." }; try { const k = await knowledge(), v = await embed(k.map((c) => `${c.title}\n${c.text}`), "document"); const n = await db.rpc<number>("replace_embeddings", { p_rows: k.map((c, i) => ({ chunk_id: c.id, title: c.title, section: c.section, href: c.href, content: c.text, embedding: JSON.stringify(v[i]) })) }); return { ok: true, message: `${n} passages indexed` }; } catch (e) { console.error("index:", e instanceof Error ? e.message : ""); return { error: "The index could not be rebuilt. Check the API key and try again." }; } }
