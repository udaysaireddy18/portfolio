import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Database, LogOut, ShieldAlert } from "lucide-react";
import AdminDashboard, {
  type AdminCategory,
  type AdminCertification,
  type AdminEducation,
  type AdminMessage,
  type AdminPhoto,
  type AdminProject,
  type AdminSkill,
  type AdminSkillCategory,
} from "@/components/admin/AdminDashboard";
import { signOutAction } from "@/app/admin/actions";
import { getAdminSession, createSupabaseServerClient } from "@/lib/database/server";
import type { Photo } from "@/types/content";

export const metadata: Metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const ALLOWED_EXIF = ["camera", "lens", "focalLength", "aperture", "shutter", "iso"] as const;

function sanitizeExif(value: unknown): Photo["exif"] | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const out: NonNullable<Photo["exif"]> = {};
  for (const key of ALLOWED_EXIF) {
    if (typeof source[key] === "string" && source[key]) out[key] = source[key] as string;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function AdminNotice({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="admin-shell admin-auth-shell" aria-labelledby="admin-notice-title">
      <div className="site-container admin-auth-container">
        <div className="admin-auth-card">
          <p className="eyebrow">
            <ShieldAlert size={13} aria-hidden="true" /> Admin dashboard
          </p>
          <h1 className="dim-title" id="admin-notice-title">
            {title}
          </h1>
          {children}
          <div className="admin-notice-actions">
            {action}
            <Link href="/" className="text-link admin-back-link">
              <ArrowLeft size={14} aria-hidden="true" /> Back to the portfolio
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session.configured) {
    return (
      <AdminNotice title="Admin is locked.">
        <div className="admin-setup" role="note">
          <p>
            <Database size={16} aria-hidden="true" /> This deployment has no Supabase environment variables, so the
            private dashboard is switched off and the public portfolio runs from its built-in verified content.
          </p>
          <p>
            To enable editing, contact messages and photo uploads, follow <code>docs/SUPABASE.md</code>: run the
            migrations, set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then
            sign in at <code>/admin/login</code>.
          </p>
        </div>
      </AdminNotice>
    );
  }

  if (!session.user) redirect("/admin/login");

  if (!session.isAdmin) {
    return (
      <AdminNotice
        title="Not authorised."
        action={
          <form action={signOutAction}>
            <button type="submit" className="btn btn-ghost btn-sm">
              <LogOut size={14} aria-hidden="true" /> Sign out
            </button>
          </form>
        }
      >
        <p className="admin-alert is-bad" role="alert">
          {session.email} is signed in, but this account is not listed in the <code>admin_users</code> table. Ask the
          site owner to add your user ID, or sign out and use an administrator account.
        </p>
      </AdminNotice>
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const [messagesRes, projectsRes, educationRes, certsRes, categoriesRes, skillsRes, photosRes, photoCatsRes] =
    await Promise.all([
      supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("education").select("*").order("sort_order", { ascending: true }),
      supabase.from("certificates").select("*").order("sort_order", { ascending: true }),
      supabase.from("skill_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("skills").select("*").order("category_id", { ascending: true }).order("sort_order", { ascending: true }),
      supabase.from("photography").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
      supabase.from("photography_categories").select("*").order("sort_order", { ascending: true }),
    ]);

  const responses = [messagesRes, projectsRes, educationRes, certsRes, categoriesRes, skillsRes, photosRes, photoCatsRes];
  const failed = responses.find((r) => r.error);
  if (failed?.error) {
    return (
      <AdminNotice title="Database setup needed.">
        <p className="admin-alert is-bad" role="alert">
          Signed in as {session.email}, but a dashboard query failed: <code>{failed.error.message}</code>
        </p>
        <p>
          Make sure every file in <code>supabase/migrations/</code> and then <code>supabase/seed.sql</code> have been
          applied, and that your user ID exists in <code>admin_users</code>. See <code>docs/SUPABASE.md</code>.
        </p>
      </AdminNotice>
    );
  }

  const rawPhotos = (photosRes.data ?? []) as unknown as Array<Record<string, unknown>>;
  const photos: AdminPhoto[] = rawPhotos.map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ""),
    alt: String(row.alt ?? ""),
    image_url: String(row.image_url ?? ""),
    width: Number(row.width ?? 0),
    height: Number(row.height ?? 0),
    category_id: row.category_id === null || row.category_id === undefined ? null : Number(row.category_id),
    published: Boolean(row.published),
    sort_order: Number(row.sort_order ?? 0),
    is_sample: Boolean(row.is_sample),
    exif: sanitizeExif(row.exif),
  }));

  return (
    <AdminDashboard
      email={session.email ?? "administrator"}
      messages={(messagesRes.data ?? []) as unknown as AdminMessage[]}
      projects={(projectsRes.data ?? []) as unknown as AdminProject[]}
      education={(educationRes.data ?? []) as unknown as AdminEducation[]}
      certifications={(certsRes.data ?? []) as unknown as AdminCertification[]}
      skillCategories={(categoriesRes.data ?? []) as unknown as AdminSkillCategory[]}
      skills={(skillsRes.data ?? []) as unknown as AdminSkill[]}
      categories={(photoCatsRes.data ?? []) as unknown as AdminCategory[]}
      photos={photos}
    />
  );
}
