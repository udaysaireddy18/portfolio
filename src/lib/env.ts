import "server-only";
import { randomBytes } from "node:crypto";
/** Without HASH_SALT the hashes are still private, but counts restart whenever the server does. */
const spare = randomBytes(24).toString("hex");
const v = (k: string) => process.env[k]?.trim() || undefined;
/** Server settings. Read lazily so a build never needs secrets. */
export const env = {
  get gemini() { return v("GEMINI_API_KEY"); }, get openai() { return v("OPENAI_API_KEY"); },
  get geminiModel() { return v("GEMINI_MODEL") ?? "gemini-3.5-flash-lite"; }, get openaiModel() { return v("OPENAI_MODEL") ?? "gpt-5.4-mini"; },
  get supabaseUrl() { return v("NEXT_PUBLIC_SUPABASE_URL"); }, get supabaseKey() { return v("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ?? v("NEXT_PUBLIC_SUPABASE_ANON_KEY"); }, get serviceKey() { return v("SUPABASE_SECRET_KEY") ?? v("SUPABASE_SERVICE_ROLE_KEY"); },
  get resendKey() { return v("RESEND_API_KEY"); }, get contactTo() { return v("CONTACT_TO_EMAIL"); }, get contactFrom() { return v("CONTACT_FROM_EMAIL"); },
  get salt() { return v("HASH_SALT") ?? spare; },
  /** Embedded Postgres for local work. Refused in production unless explicitly allowed for a preview. */
  get localDb() { return v("LOCAL_DB") === "1" && (process.env.NODE_ENV !== "production" || v("ALLOW_LOCAL_DB_IN_PRODUCTION") === "1"); }, get localPassword() { return v("LOCAL_ADMIN_PASSWORD"); },
};
