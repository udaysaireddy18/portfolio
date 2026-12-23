import "server-only";
import { serviceClient } from "./client";
import type { ContactInput } from "@/lib/validation/contact";
export interface Match { chunk_id: string; title: string; section: string; href: string; content: string; similarity: number }
/** Server-side operations that use the secret key. Null when no database is configured, and callers carry on without one. */
export async function getDb() {
  const c = await serviceClient(); if (!c) return null;
  return {
    bumpRate: (key: string, max: number, seconds: number) => c.rpc<boolean>("bump_rate", { p_key: key, p_max: max, p_seconds: seconds }),
    publicDocuments: async () => (await c.select("ai_documents", { published: true, order: "position" })).map((d) => ({ id: String(d.id), title: String(d.title), body: String(d.body) })),
    matchEmbeddings: async (v: number[], k: number) => (await c.rpc<Match[]>("match_embeddings", { p_query: JSON.stringify(v), p_count: k })) ?? [],
    saveTurn: async (id: string, q: string, a: string) => { await c.rpc("save_turn", { p_conversation: id, p_question: q, p_answer: a }); },
    addMessage: async (m: ContactInput) => { await c.save("contact_messages", { id: crypto.randomUUID(), ...m }); },
    track: async (e: { path: string; visitor: string; referrer: string | null; device: string }) => { await insertEvent(c, e); },
  };
}
const insertEvent = (c: NonNullable<Awaited<ReturnType<typeof serviceClient>>>, e: Record<string, unknown>) => c.rpc("track_visit", { p_path: e.path, p_visitor: e.visitor, p_referrer: e.referrer, p_device: e.device });
