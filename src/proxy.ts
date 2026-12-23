import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { boot } from "@/config/boot";
const bootHash = crypto.subtle.digest("SHA-256", new TextEncoder().encode(boot)).then((d) => `'sha256-${Buffer.from(d).toString("base64")}'`);
/** Runs for /admin only: a per-request script nonce, and a refreshed Supabase session. The real access check is in services/auth.ts. */
export async function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64"), dev = process.env.NODE_ENV !== "production", url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const csp = ["default-src 'self'", `script-src 'self' 'nonce-${nonce}' ${await bootHash} 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data: blob: ${url}`, "font-src 'self'", `connect-src 'self' ${url} ${url.replace(/^http/, "ws")}${dev ? " ws:" : ""}`, "object-src 'none'", "base-uri 'none'", "form-action 'self'", `frame-ancestors ${dev || process.env.ALLOW_LOCAL_DB_IN_PRODUCTION === "1" ? process.env.FRAME_ANCESTORS || "'none'" : "'none'"}`].join("; ");
  const h = new Headers(req.headers); h.set("x-nonce", nonce); h.set("Content-Security-Policy", csp); let res = NextResponse.next({ request: { headers: h } });
  if (url && key) { const sb = createServerClient(url, key, { cookies: { getAll: () => req.cookies.getAll(), setAll: (list) => { list.forEach((c) => req.cookies.set(c.name, c.value)); h.set("cookie", req.cookies.toString()); res = NextResponse.next({ request: { headers: h } }); list.forEach((c) => res.cookies.set(c.name, c.value, c.options)); } } }); await sb.auth.getUser().catch(() => null); }
  res.headers.set("Content-Security-Policy", csp); res.headers.set("Cache-Control", "no-store"); res.headers.set("X-Robots-Tag", "noindex, nofollow"); return res;
}
export const config = { matcher: ["/admin/:path*"] };
