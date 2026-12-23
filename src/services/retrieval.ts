import "server-only";
import { buildKnowledge, type Chunk } from "@/lib/ai/knowledge";
import { search, type Hit } from "@/lib/ai/search";
import { getContent } from "./content";
import { getDb } from "./db";
import { embed, provider } from "./ai";
let memo: { key: string; chunks: Chunk[] } | null = null, vecs: { key: string; v: Promise<number[][]> } | null = null;
export async function knowledge() { const c = await getContent(), db = await getDb().catch(() => null), extra = db ? await db.publicDocuments().catch(() => []) : [], chunks = buildKnowledge(c, extra), key = JSON.stringify(chunks); if (memo?.key === key) return memo.chunks; memo = { key, chunks }; return chunks; }
/** Vector search when a provider is configured (pgvector if the index has been built, else in memory); keyword search otherwise. */
export async function retrieve(q: string, k = 6): Promise<{ hits: Hit[]; mode: "vector" | "keyword" }> {
  const chunks = await knowledge(); if (!provider()) return { hits: search(chunks, q, k), mode: "keyword" };
  try {
    const [qv] = await embed([q], "query"), db = await getDb().catch(() => null), found = db ? await db.matchEmbeddings(qv, k).catch(() => []) : [];
    // Stale embeddings may still point to projects no longer published.
    const current = new Map(chunks.map(chunk => [chunk.id, chunk]));
    const hits = found.flatMap(f => {
      const chunk = current.get(f.chunk_id);
      return chunk ? [{ chunk, score:f.similarity, why:[] }] : [];
    });
    if (hits.length) return { hits, mode:"vector" };
    if (vecs?.key !== memo!.key) { const v = embed(chunks.map((c) => `${c.title}\n${c.text}`), "document"); vecs = { key: memo!.key, v }; v.catch(() => { vecs = null; }); }
    const all = await vecs!.v; return { hits: chunks.map((chunk, i) => ({ chunk, score: all[i].reduce((s, x, j) => s + x * qv[j], 0), why: [] as string[] })).sort((a, b) => b.score - a.score).slice(0, k), mode: "vector" };
  } catch { return { hits: search(chunks, q, k), mode: "keyword" }; }
}
