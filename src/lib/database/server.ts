import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/database/config";

/** Cookie-bound server client for authentication and admin checks. */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const { url, anonKey, configured } = supabaseEnv();
  if (!configured || !url || !anonKey) return null;
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component where cookies are read-only. The
          // middleware/proxy refresh pattern is not required for this app;
          // sessions are refreshed on auth routes and client navigation.
        }
      },
    },
  });
}

export interface AdminSession {
  configured: boolean;
  user: User | null;
  isAdmin: boolean;
  email: string | null;
}

/** Server-side admin verification. The admin_users table is the source of truth. */
export async function getAdminSession(): Promise<AdminSession> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { configured: false, user: null, isAdmin: false, email: null };
  try {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user ?? null;
    if (!user) return { configured: true, user: null, isAdmin: false, email: null };
    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    return { configured: true, user, isAdmin: !error && Boolean(data), email: user.email ?? null };
  } catch {
    return { configured: true, user: null, isAdmin: false, email: null };
  }
}
