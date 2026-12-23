import "server-only";
import { getDb } from "./db";
const memory = new Map<string, { n: number; until: number }>();
/** Counts in the database when there is one, so limits hold across server instances. Otherwise in this process. */
export async function bumpRate(key: string, max: number, seconds: number): Promise<boolean> {
  const db = await getDb().catch(() => null);
  if (db) { try { return await db.bumpRate(key, max, seconds); } catch { /* fall through to memory */ } }
  const now = Date.now(), e = memory.get(key); if (memory.size > 5000) for (const [k, v] of memory) if (v.until < now) memory.delete(k);
  if (!e || e.until < now) { memory.set(key, { n: 1, until: now + seconds * 1000 }); return true; } return ++e.n <= max;
}
