/** Creates the embedded database in .data ahead of time, so the first request does not have to. */
import { mkdirSync } from "node:fs";
import { openLocal } from "../src/services/local-db";
async function main() { mkdirSync(".data", { recursive: true }); const db = await openLocal(".data/pg"); const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.projects"); await db.close(); console.log(`Local database ready with ${rows[0].n} projects`); }
void main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
