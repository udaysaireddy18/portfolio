import "server-only";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { TABLES, type Client, type Role } from "./client";
import type { Row } from "@/lib/database/map";
export const LOCAL_ADMIN = "00000000-0000-4000-8000-000000000001";
/** Postgres compiled to WebAssembly, running the same migrations and policies as production. For local work and tests. */
export async function openLocal(dir?: string): Promise<PGlite> {
  const [{ PGlite: P }, { vector }] = await Promise.all([import("@electric-sql/pglite"), import("@electric-sql/pglite-pgvector")]);
  const db = new P({ dataDir: dir, extensions: { vector } }), root = process.cwd(), read = (f: string) => readFileSync(path.join(/*turbopackIgnore: true*/ root, f), "utf8"); await db.waitReady;
  const { rows } = await db.query<{ ok: boolean }>("select to_regclass('public.profiles') is not null as ok");
  if (!rows[0].ok) { await db.exec(read("supabase/local/shim.sql")); for (const f of readdirSync(path.join(/*turbopackIgnore: true*/ root, "supabase/migrations")).sort()) await db.exec(read(`supabase/migrations/${f}`)); await db.exec(read("supabase/seed/seed.sql")); await db.query("insert into public.admin_users (user_id, note) values ($1, 'local') on conflict do nothing", [LOCAL_ADMIN]); }
  return db;
}
const g = globalThis as unknown as { __local?: Promise<PGlite> };
const shared = () => (g.__local ??= (() => { const d = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data"); if (!existsSync(d)) mkdirSync(d, { recursive: true }); return openLocal(path.join(/*turbopackIgnore: true*/ d, "pg")); })());
const id = (s: string) => { if (!/^[a-z_]+$/.test(s)) throw new Error("Bad identifier"); return `"${s}"`; };
export function clientFor(open: () => Promise<PGlite>, role: Role): Client {
  const run = async (sql: string, args: unknown[] = []) => (await open()).transaction(async (tx) => { await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [role.kind === "user" ? role.id : ""]); await tx.exec(`set local role ${role.kind === "public" ? "anon" : role.kind === "service" ? "service_role" : "authenticated"}`); return (await tx.query<Row>(sql, args)).rows; });
  const t = (n: string) => { if (!TABLES.has(n)) throw new Error("Unknown table"); return `public.${id(n)}`; }, enc = (v: unknown) => (v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date) ? JSON.stringify(v) : Array.isArray(v) && v.some((x) => typeof x === "object") ? JSON.stringify(v) : v), JSONB = new Set(["architecture", "database", "challenges", "exif", "value"]);
  return {
    select: (table, o = {}) => run(`select * from ${t(table)} ${o.published ? "where published" : ""} ${o.order ? `order by ${id(o.order)} ${o.desc ? "desc" : "asc"}` : ""} limit ${Math.floor(o.limit ?? 1000)}`),
    async save(table, row) { const k = Object.keys(row), key = table === "site_settings" ? "key" : "id"; return (await run(`insert into ${t(table)} (${k.map(id).join(", ")}) values (${k.map((_, i) => `$${i + 1}`).join(", ")}) on conflict (${key}) do update set ${k.filter((c) => c !== key).map((c) => `${id(c)} = excluded.${id(c)}`).join(", ") || `${key} = excluded.${key}`} returning *`, k.map((c) => (JSONB.has(c) && row[c] !== null ? JSON.stringify(row[c]) : enc(row[c])))))[0]; },
    async remove(table, i) { await run(`delete from ${t(table)} where id::text = $1`, [i]); },
    async rpc<T>(fn: string, args: Row) { const k = Object.keys(args), r = await run(`select * from public.${id(fn)}(${k.map((n, i) => `${id(n)} => $${i + 1}${n === "p_query" ? "::extensions.vector" : ""}`).join(", ")})`, k.map((n) => (n === "p_rows" ? JSON.stringify(args[n]) : args[n]))); return (fn.startsWith("match_") ? r : (r[0]?.[fn] ?? null)) as T; },
  };
}
export const localClient = (role: Role) => clientFor(shared, role);
