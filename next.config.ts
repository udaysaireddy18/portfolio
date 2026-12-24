import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const dev = process.env.NODE_ENV !== "production";
// Public pages are statically rendered, so inline framework scripts cannot carry
// a per-request nonce. /admin is dynamic and gets a strict nonce policy in proxy.ts.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' blob: data: ${supabase}${dev ? " ws:" : ""}`,
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  `frame-ancestors ${process.env.FRAME_ANCESTORS || "'self'"}`,
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  // Equal to the pages' revalidate time. A longer value adds stale-while-revalidate, which makes browsers show an out-of-date page once after an edit.
  expireTime: 3600,
  reactStrictMode: true,
  devIndicators: false,
  allowedDevOrigins: ["*.e2b.app"],
  serverExternalPackages: ["@electric-sql/pglite", "@electric-sql/pglite-pgvector", "sharp"],
  turbopack: { root: import.meta.dirname },
  images: { remotePatterns: supabase ? [{ protocol: "https", hostname: new URL(supabase).hostname }] : [], qualities: [75, 85] },
  async redirects() {
    return [
      { source: "/engineering", destination: "/achievements", permanent: true },
      { source: "/engineering/:lab", destination: "/labs/engineering/:lab", permanent: true },
    ];
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(self), gyroscope=(self), accelerometer=(self), xr-spatial-tracking=(self), geolocation=(), payment=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [
      { source: "/(.*)", headers: base },
      { source: "/((?!admin).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};
export default config;
