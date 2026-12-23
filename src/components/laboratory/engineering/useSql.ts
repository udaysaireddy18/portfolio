"use client";
import { useCallback, useEffect, useRef, useState } from "react";
export interface SqlResult { results?: { columns: string[]; rows: (string | number | null)[][]; total: number }[]; changes?: number; ms?: number; error?: string; schema?: Record<string, { name: string; type: string; pk: boolean }[]> }
/** Talks to the SQL worker. A query that runs over five seconds is stopped by restarting the worker. */
export function useSql() {
  const w = useRef<Worker | null>(null), id = useRef(0), waiting = useRef(new Map<number, (r: SqlResult) => void>()), [ready, setReady] = useState(false), [schema, setSchema] = useState<NonNullable<SqlResult["schema"]>>({});
  const start = useCallback(() => {
    const k = new Worker(new URL("../../../workers/sql.worker.ts", import.meta.url), { type: "module" });
    k.onmessage = (e) => { if (e.data.schema) { setSchema(e.data.schema); setReady(true); } waiting.current.get(e.data.id)?.(e.data); waiting.current.delete(e.data.id); };
    k.onerror = () => { waiting.current.forEach((f) => f({ error: "The database engine could not start in this browser." })); waiting.current.clear(); };
    w.current = k; return k;
  }, []);
  const send = useCallback((m: { sql?: string; reset?: boolean }) => new Promise<SqlResult>((res) => {
    const n = ++id.current; const t = setTimeout(() => { if (!waiting.current.has(n)) return; waiting.current.delete(n); w.current?.terminate(); start(); res({ error: "Stopped after five seconds. The database was restarted with its original data." }); }, m.sql ? 5000 : 20000);
    waiting.current.set(n, (r) => { clearTimeout(t); res(r); }); w.current?.postMessage({ id: n, ...m });
  }), [start]);
  useEffect(() => { start(); void send({}); const q = waiting.current; return () => { w.current?.terminate(); q.clear(); }; }, [start, send]);
  return { ready, schema, run: (sql: string) => send({ sql }), reset: () => send({ reset: true }) };
}
