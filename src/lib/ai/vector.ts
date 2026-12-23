import { createClient } from "@supabase/supabase-js";
import type { KnowledgeDoc } from "@/lib/ai/knowledge";

interface MatchRow {
  title: string | null;
  href: string | null;
  content: string;
  similarity: number;
}

/**
 * Optional pgvector retrieval. Enabled only when AI_RETRIEVAL_MODE=vector and
 * OPENAI_API_KEY + Supabase public env vars are configured and the embedding
 * pipeline (scripts/ingest-knowledge.mjs) has been run. Any failure returns null
 * so the route silently falls back to the always-available lexical retriever.
 */
export async function vectorRetrieve(question: string, count = 5): Promise<KnowledgeDoc[] | null> {
  if (process.env.AI_RETRIEVAL_MODE !== "vector") return null;
  const key = process.env.OPENAI_API_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key || !url || !anon) return null;

  try {
    const embeddingResponse = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
        input: question,
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!embeddingResponse.ok) return null;
    const embeddingJson = (await embeddingResponse.json()) as { data?: { embedding?: number[] }[] };
    const embedding = embeddingJson.data?.[0]?.embedding;
    if (!embedding) return null;

    const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.rpc("match_ai_document_chunks", {
      query_embedding: embedding,
      match_count: count,
    });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return (data as MatchRow[]).map((row, i) => ({
      id: `vector-${i}`,
      title: row.title || "Portfolio knowledge",
      text: row.content,
      href: row.href || "/",
      tags: [],
      kind: "site" as const,
    }));
  } catch {
    return null;
  }
}
