import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import { fromSupabase, type Client } from "./client";
export interface Admin { id: string; email: string; db: Client; local: boolean }
export const authMode = () => (env.localDb && env.localPassword ? "local" : env.supabaseUrl && env.supabaseKey ? "supabase" : null);
export async function supabaseSession() { const jar = await cookies(); return createServerClient(env.supabaseUrl!, env.supabaseKey!, { cookies: { getAll: () => jar.getAll(), setAll: (l) => { try { l.forEach((c) => jar.set(c.name, c.value, c.options)); } catch { /* pages cannot set cookies; the proxy refreshes the session */ } } } }); }
// The local sign-in exists so the admin can be tried without a Supabase project. env.localDb refuses it in production by default.
const g = globalThis as unknown as { __k?: Buffer }, secret = () => (g.__k ??= randomBytes(32)), sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
const same = (a: string, b: string) => { const x = Buffer.from(sign(a)), y = Buffer.from(sign(b)); return timingSafeEqual(x, y); };
export async function signIn(email: string, password: string): Promise<string | null> {
  if (authMode() === "local") { if (!same(password, env.localPassword!)) return "That password is not right."; const until = String(Date.now() + 8 * 3600e3); (await cookies()).set("local-admin", `${until}.${sign(until)}`, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 }); return null; }
  if (authMode() === "supabase") { const sb = await supabaseSession(), { error } = await sb.auth.signInWithPassword({ email, password }); if (error) return "The email or password is not right."; if (!(await getAdmin())) { await sb.auth.signOut(); return "The email or password is not right."; } return null; }
  return "The admin is not set up.";
}
export async function signOut() { if (authMode() === "local") (await cookies()).delete("local-admin"); else if (authMode() === "supabase") await (await supabaseSession()).auth.signOut(); }
/** The only way to obtain an administrator database client. Verified with the auth server on every request, never from the cookie alone. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (authMode() === "local") { const v = (await cookies()).get("local-admin")?.value, [until, mac] = v?.split(".") ?? []; if (!until || !mac || !same(mac, sign(until)) || Number(until) < Date.now()) return null; const { localClient, LOCAL_ADMIN } = await import("./local-db"); return { id: LOCAL_ADMIN, email: "local administrator", db: localClient({ kind: "user", id: LOCAL_ADMIN }), local: true }; }
  if (authMode() !== "supabase") return null; const sb = await supabaseSession(), { data } = await sb.auth.getUser(); if (!data.user) return null; const { data: row } = await sb.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle(); return row ? { id: data.user.id, email: data.user.email ?? "", db: fromSupabase(sb), local: false } : null;
});
export async function requireAdmin(): Promise<Admin> { const a = await getAdmin(); if (!a) redirect("/admin/login"); return a; }
