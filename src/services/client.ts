import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Row } from "@/lib/database/map";
/** The few database operations the site needs. Supabase and the embedded database both implement them. */
export interface Client { select(table: string, o?: { published?: boolean; order?: string; desc?: boolean; limit?: number }): Promise<Row[]>; save(table: string, row: Row): Promise<Row>; remove(table: string, id: string): Promise<void>; rpc<T = unknown>(fn: string, args: Row): Promise<T> }
export type Role = { kind: "public" } | { kind: "service" } | { kind: "user"; id: string };
export const TABLES = new Set(["profiles", "education", "skill_categories", "skills", "interests", "projects", "project_media", "archive_projects", "certificates", "photo_categories", "photos", "media_assets", "site_settings", "contact_messages", "ai_documents", "ai_embeddings", "ai_conversations", "ai_messages", "analytics_events", "audit_log"]);
type SB = Pick<ReturnType<typeof createClient>, "from" | "rpc">;
export function fromSupabase(sb: SB): Client {
  const go = <T,>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; }, t = (n: string) => { if (!TABLES.has(n)) throw new Error("Unknown table"); return sb.from(n) as ReturnType<ReturnType<typeof createClient>["from"]>; };
  return {
    async select(table, o = {}) { let q = t(table).select("*"); if (o.published) q = q.eq("published", true); if (o.order) q = q.order(o.order, { ascending: !o.desc }); return go(await q.limit(o.limit ?? 1000)) as Row[]; },
    async save(table, row) { return go(await t(table).upsert(row as never).select().single()) as Row; }, async remove(table, id) { const { error } = await t(table).delete().eq("id", id); if (error) throw new Error(error.message); }, async rpc(fn, args) { return go(await (sb as unknown as { rpc(f: string, a: Row): PromiseLike<{ data: never; error: { message: string } | null }> }).rpc(fn, args)); },
  };
}
const opt = { auth: { persistSession: false, autoRefreshToken: false } };
let pub: Client | undefined, svc: Client | undefined;
export async function publicClient(): Promise<Client | null> { if (env.localDb) return (await import("./local-db")).localClient({ kind: "public" }); if (!env.supabaseUrl || !env.supabaseKey) return null; return (pub ??= fromSupabase(createClient(env.supabaseUrl, env.supabaseKey, opt))); }
export async function serviceClient(): Promise<Client | null> { if (env.localDb) return (await import("./local-db")).localClient({ kind: "service" }); if (!env.supabaseUrl || !env.serviceKey) return null; return (svc ??= fromSupabase(createClient(env.supabaseUrl, env.serviceKey, opt))); }
