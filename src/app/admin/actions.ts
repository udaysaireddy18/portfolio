"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { createSupabaseServerClient, getAdminSession } from "@/lib/database/server";

export interface AuthState {
  error: string | null;
}

const BUCKET = "photography";
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXIF = ["camera", "lens", "focalLength", "aperture", "shutter", "iso"] as const;

function str(formData: FormData, key: string, max = 4000): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function nullable(formData: FormData, key: string, max = 200): string | null {
  const value = str(formData, key, max);
  return value ? value : null;
}

function bool(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function int(formData: FormData, key: string, fallback = 0): number {
  const n = Number.parseInt(str(formData, key, 12), 10);
  return Number.isFinite(n) ? n : fallback;
}

function list(formData: FormData, key: string, maxItems = 40): string[] {
  return str(formData, key, 6000)
    .split(/\r?\n|,/)
    .map((item) => item.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

function tags(formData: FormData, key: string, maxItems = 40): string[] {
  return str(formData, key, 2000)
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

/** Server-side authorisation for every mutation. RLS enforces the same rule in the database. */
async function requireAdmin() {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    throw new Error("Not authorised. Sign in with an administrator account.");
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

function refreshPublicContent() {
  revalidatePath("/", "layout");
  revalidatePath("/admin");
}

/* ───────────────────────────── authentication ───────────────────────────── */

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = str(formData, "email", 200);
  const password = str(formData, "password", 200);
  if (!email || !password) return { error: "Enter your administrator email and password." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase is not configured for this deployment." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Sign-in failed. Check the email and password, then try again." };

  // Only rows in admin_users are administrators. A valid Supabase user who is
  // not listed there is signed straight back out.
  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "")
    .maybeSingle();
  if (!adminRow) {
    await supabase.auth.signOut();
    return { error: "This account is not authorised for the admin dashboard." };
  }

  redirect("/admin");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ───────────────────────────── projects ───────────────────────────── */

const STATUSES = ["Completed", "In Development", "Prototype", "Concept"];

export async function updateProjectAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const slug = str(formData, "slug", 120);
  if (!slug) return;
  const status = str(formData, "status", 40);
  const published = bool(formData, "published");

  const { error } = await supabase
    .from("projects")
    .update({
      title: str(formData, "title", 160),
      short_title: str(formData, "short_title", 80),
      tagline: str(formData, "tagline", 280),
      summary: str(formData, "summary", 3000),
      status: STATUSES.includes(status) ? status : "Concept",
      featured: bool(formData, "featured"),
      year: str(formData, "year", 40),
      category: str(formData, "category", 80),
      problem: str(formData, "problem", 4000),
      solution: str(formData, "solution", 4000),
      contribution: str(formData, "contribution", 4000),
      architecture_note: str(formData, "architecture_note", 2000),
      stack: tags(formData, "stack"),
      challenges: list(formData, "challenges"),
      lessons: list(formData, "lessons"),
      future: list(formData, "future"),
      github: nullable(formData, "github", 300),
      demo: nullable(formData, "demo", 300),
      evidence_note: str(formData, "evidence_note", 1000),
      published,
      sort_order: int(formData, "sort_order", 0),
    })
    .eq("slug", slug);

  if (error) console.error("[admin] updateProject", error.message);
  refreshPublicContent();
}

/* ───────────────────────────── education ───────────────────────────── */

export async function updateEducationAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;

  const { error } = await supabase
    .from("education")
    .update({
      degree: str(formData, "degree", 160),
      field: str(formData, "field", 160),
      institution: str(formData, "institution", 200),
      period: str(formData, "period", 80),
      status: str(formData, "status", 20) === "current" ? "current" : "completed",
      summary: str(formData, "summary", 2000),
      details: list(formData, "details"),
      published: bool(formData, "published"),
      sort_order: int(formData, "sort_order", 0),
    })
    .eq("id", id);

  if (error) console.error("[admin] updateEducation", error.message);
  refreshPublicContent();
}

/* ───────────────────────────── certifications ───────────────────────────── */

export async function updateCertificationAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;

  const { error } = await supabase
    .from("certificates")
    .update({
      title: str(formData, "title", 200),
      issuer: str(formData, "issuer", 200),
      issued_at: nullable(formData, "issued_at", 10),
      credential_id: nullable(formData, "credential_id", 160),
      verification_url: nullable(formData, "verification_url", 400),
      summary: str(formData, "summary", 2000),
      published: bool(formData, "published"),
      sort_order: int(formData, "sort_order", 0),
    })
    .eq("id", id);

  if (error) console.error("[admin] updateCertification", error.message);
  refreshPublicContent();
}

/* ───────────────────────────── skills ───────────────────────────── */

export async function addSkillAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const categoryId = int(formData, "category_id", 0);
  const name = str(formData, "name", 80);
  if (!categoryId || !name) return;

  const { error } = await supabase.from("skills").insert({
    category_id: categoryId,
    name,
    published: true,
    sort_order: int(formData, "sort_order", 100),
  });
  if (error) console.error("[admin] addSkill", error.message);
  refreshPublicContent();
}

export async function deleteSkillAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = int(formData, "id", 0);
  if (!id) return;
  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) console.error("[admin] deleteSkill", error.message);
  refreshPublicContent();
}

export async function updateSkillCategoryAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = int(formData, "id", 0);
  if (!id) return;
  const { error } = await supabase
    .from("skill_categories")
    .update({
      title: str(formData, "title", 80),
      description: str(formData, "description", 400),
      published: bool(formData, "published"),
      sort_order: int(formData, "sort_order", 0),
    })
    .eq("id", id);
  if (error) console.error("[admin] updateSkillCategory", error.message);
  refreshPublicContent();
}

/* ───────────────────────────── contact messages ───────────────────────────── */

export async function setMessageReadAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;
  const { error } = await supabase
    .from("contact_messages")
    .update({ read: bool(formData, "read") })
    .eq("id", id);
  if (error) console.error("[admin] setMessageRead", error.message);
  revalidatePath("/admin");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;
  const { error } = await supabase.from("contact_messages").delete().eq("id", id);
  if (error) console.error("[admin] deleteMessage", error.message);
  revalidatePath("/admin");
}

/* ───────────────────────────── photography ───────────────────────────── */

const IMAGE_FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif"]);

export async function uploadPhotoAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return;
  if (file.size > MAX_UPLOAD_BYTES) {
    console.error("[admin] uploadPhoto: file exceeds 8 MB limit");
    return;
  }

  const title = str(formData, "title", 120);
  const alt = str(formData, "alt", 240);
  const categoryId = int(formData, "category_id", 0);
  if (!title || !categoryId) return;

  try {
    const input = Buffer.from(await file.arrayBuffer());
    const probe = sharp(input, { failOn: "error" });
    const meta = await probe.metadata();
    if (!meta.format || !IMAGE_FORMATS.has(meta.format)) {
      console.error("[admin] uploadPhoto: unsupported image format");
      return;
    }

    // Re-encode through sharp. This strips EXIF/IPTC/XMP (including GPS)
    // because sharp only copies metadata when explicitly asked to.
    const { data: processed, info } = await sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    const filename = `${Date.now()}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "photo"}.jpg`;

    const upload = await supabase.storage.from(BUCKET).upload(filename, processed, {
      contentType: "image/jpeg",
      cacheControl: "31536000",
      upsert: false,
    });
    if (upload.error) {
      console.error("[admin] uploadPhoto storage", upload.error.message);
      return;
    }

    const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(filename);

    const exif: Record<string, string> = {};
    for (const key of ALLOWED_EXIF) {
      const value = str(formData, `exif_${key}`, 80);
      if (value) exif[key] = value;
    }

    const { error } = await supabase.from("photography").insert({
      title,
      alt: alt || title,
      image_url: publicUrl.publicUrl,
      width: info.width,
      height: info.height,
      category_id: categoryId,
      published: bool(formData, "published"),
      sort_order: int(formData, "sort_order", 50),
      exif: Object.keys(exif).length > 0 ? exif : null,
      is_sample: false,
    });
    if (error) {
      console.error("[admin] uploadPhoto insert", error.message);
      await supabase.storage.from(BUCKET).remove([filename]);
    }
  } catch (cause) {
    console.error("[admin] uploadPhoto failed", cause instanceof Error ? cause.message : "unknown error");
  }
  refreshPublicContent();
}

export async function updatePhotoAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;

  const exif: Record<string, string> = {};
  for (const key of ALLOWED_EXIF) {
    const value = str(formData, `exif_${key}`, 80);
    if (value) exif[key] = value;
  }

  const { error } = await supabase
    .from("photography")
    .update({
      title: str(formData, "title", 120),
      alt: str(formData, "alt", 240),
      category_id: int(formData, "category_id", 0) || null,
      published: bool(formData, "published"),
      sort_order: int(formData, "sort_order", 0),
      exif: Object.keys(exif).length > 0 ? exif : null,
    })
    .eq("id", id);

  if (error) console.error("[admin] updatePhoto", error.message);
  refreshPublicContent();
}

export async function deletePhotoAction(formData: FormData): Promise<void> {
  const supabase = await requireAdmin();
  const id = str(formData, "id", 80);
  if (!id) return;

  const { data: row } = await supabase
    .from("photography")
    .select("image_url, is_sample")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("photography").delete().eq("id", id);
  if (error) {
    console.error("[admin] deletePhoto", error.message);
    return;
  }

  // Best-effort storage cleanup for images hosted in the public bucket.
  const url: string | null = row?.image_url ?? null;
  if (url && !row?.is_sample) {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const index = url.indexOf(marker);
    if (index >= 0) {
      const objectPath = decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
      await supabase.storage.from(BUCKET).remove([objectPath]);
    }
  }
  refreshPublicContent();
}
