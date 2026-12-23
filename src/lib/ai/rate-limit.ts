interface Bucket {
  timestamps: number[];
}

/**
 * Lightweight in-memory sliding-window limiter for single-instance and preview
 * deployments. On multi-instance/serverless production, back this with Upstash
 * Redis or a Supabase table if you need a global guarantee — see docs/SECURITY.md.
 */
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

export function checkRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, bucket] of buckets) {
      if (bucket.timestamps.every((t) => now - t > windowMs)) buckets.delete(k);
    }
  }
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { timestamps: [] };
    buckets.set(key, bucket);
  }
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);
  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  bucket.timestamps.push(now);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "anonymous";
  return ip.slice(0, 80);
}
