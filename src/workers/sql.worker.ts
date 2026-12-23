/// <reference lib="webworker" />
// SQLite in WebAssembly, in its own thread so a slow query cannot freeze the page.
import initSqlJs, { type Database } from "sql.js";
import { labSchema } from "@/lib/database/lab-schema";
let db: Database | null = null;
const ready = (async () => { const SQL = await initSqlJs({ locateFile: () => "/vendor/sql-wasm-browser.wasm" }); const make = () => { db?.close(); db = new SQL.Database(); db.run(labSchema); }; make(); return make; })();
self.onmessage = async (e: MessageEvent<{ id: number; sql?: string; reset?: boolean }>) => {
  const { id, sql, reset } = e.data;
  try {
    const make = await ready; if (reset) make();
    const t = performance.now();
    const results = sql ? db!.exec(sql).slice(0, 6).map((r) => ({ columns: r.columns, rows: r.values.slice(0, 200).map((row) => row.map((v) => (v instanceof Uint8Array ? `blob (${v.length} bytes)` : v))), total: r.values.length })) : [];
    const changes = sql && !results.length ? db!.getRowsModified() : 0;
    const s = db!.exec("select m.name, p.name, p.type, p.pk from sqlite_master m join pragma_table_info(m.name) p where m.type='table' order by m.name, p.cid")[0];
    const schema: Record<string, { name: string; type: string; pk: boolean }[]> = {};
    s?.values.forEach(([t2, n, ty, pk]) => (schema[String(t2)] ??= []).push({ name: String(n), type: String(ty), pk: !!pk }));
    self.postMessage({ id, results, changes, ms: performance.now() - t, schema });
  } catch (err) { self.postMessage({ id, error: err instanceof Error ? err.message : String(err) }); }
};
