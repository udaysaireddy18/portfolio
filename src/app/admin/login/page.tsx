import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Database, KeyRound, ShieldAlert, Terminal } from "lucide-react";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/database/server";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session.configured && session.isAdmin) redirect("/admin");

  return (
    <section className="admin-shell admin-auth-shell" aria-labelledby="admin-login-title">
      <div className="site-container admin-auth-container">
        <div className="admin-auth-card">
          <p className="eyebrow">
            <KeyRound size={13} aria-hidden="true" /> Private area
          </p>
          <h1 className="dim-title" id="admin-login-title">
            Administrator <span className="serif-italic">sign in.</span>
          </h1>

          {!session.configured ? (
            <div className="admin-setup" role="note">
              <p>
                <ShieldAlert size={16} aria-hidden="true" />{" "}
                <strong>Supabase is not configured for this deployment.</strong> The admin dashboard is locked until{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are set.
              </p>
              <ol className="admin-steps">
                <li>
                  <Database size={14} aria-hidden="true" /> Create a Supabase project and run the SQL files in{" "}
                  <code>supabase/migrations/</code> (then <code>supabase/seed.sql</code>).
                </li>
                <li>
                  <KeyRound size={14} aria-hidden="true" /> Create your auth user in Supabase, then add its UUID to the{" "}
                  <code>admin_users</code> table.
                </li>
                <li>
                  <Terminal size={14} aria-hidden="true" /> Set the environment variables from <code>.env.example</code>{" "}
                  and restart the server.
                </li>
              </ol>
              <p className="mono-label">See docs/SUPABASE.md for the full walkthrough.</p>
            </div>
          ) : session.user && !session.isAdmin ? (
            <p className="admin-alert is-bad" role="alert">
              {session.email} is signed in but is not listed in <code>admin_users</code>. Public content continues to
              work; this dashboard stays closed. Sign out and use an administrator account.
            </p>
          ) : (
            <AdminLoginForm />
          )}

          <Link href="/" className="text-link admin-back-link">
            <ArrowLeft size={14} aria-hidden="true" /> Back to the portfolio
          </Link>
        </div>
      </div>
    </section>
  );
}
