export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export function isSupabaseConfigured(): boolean {
  return supabaseEnv().configured;
}

export function isAdminEmailAllowed(email: string | undefined | null): boolean {
  if (!email) return false;
  const allow = process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean) ?? [];
  return allow.includes(email.toLowerCase());
}
