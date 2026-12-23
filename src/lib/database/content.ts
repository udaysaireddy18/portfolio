import {
  certifications as configCertifications,
  education as configEducation,
  photos as configPhotos,
  projects as configProjects,
  skillCategories as configSkills,
} from "@/config/portfolio";
import { getPublicSupabase } from "@/lib/database/public";
import type {
  CertificationItem,
  EducationItem,
  Photo,
  Project,
  ProjectStatus,
  SkillCategory,
} from "@/types/content";

const STATUSES: ProjectStatus[] = ["Completed", "In Development", "Prototype", "Concept"];
const EXPERIENCES: Project["experience"][] = [
  "sharex-flow",
  "campus-map",
  "road-reports",
  "matrix-terminal",
  "bank-ledger",
  "finance-dashboard",
];

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapProject(row: any): Project {
  const status = STATUSES.includes(row.status) ? (row.status as ProjectStatus) : "Concept";
  const experience = EXPERIENCES.includes(row.experience) ? (row.experience as Project["experience"]) : "sharex-flow";
  return {
    slug: String(row.slug),
    title: String(row.title),
    shortTitle: String(row.short_title || row.title),
    tagline: String(row.tagline || ""),
    summary: String(row.summary || ""),
    status,
    featured: Boolean(row.featured),
    year: String(row.year || ""),
    category: String(row.category || ""),
    problem: String(row.problem || ""),
    solution: String(row.solution || ""),
    contribution: String(row.contribution || ""),
    architectureNote: String(row.architecture_note || ""),
    architecture: {
      nodes: Array.isArray(row.architecture?.nodes) ? row.architecture.nodes : [],
      flow: Array.isArray(row.architecture?.flow) ? row.architecture.flow : [],
    },
    stack: Array.isArray(row.stack) ? row.stack : [],
    database: Array.isArray(row.database) ? row.database : [],
    challenges: Array.isArray(row.challenges) ? row.challenges : [],
    lessons: Array.isArray(row.lessons) ? row.lessons : [],
    future: Array.isArray(row.future) ? row.future : [],
    github: row.github || null,
    demo: row.demo || null,
    experience,
    evidenceNote: String(row.evidence_note || ""),
  };
}

function mapEducation(row: any): EducationItem {
  return {
    id: String(row.id),
    degree: String(row.degree),
    field: String(row.field || ""),
    institution: String(row.institution),
    period: String(row.period || ""),
    status: row.status === "current" ? "current" : "completed",
    summary: String(row.summary || ""),
    details: Array.isArray(row.details) ? row.details : [],
  };
}

function mapCertification(row: any): CertificationItem {
  return {
    id: String(row.id),
    title: String(row.title),
    issuer: String(row.issuer || ""),
    issuedAt: row.issued_at ?? null,
    credentialId: row.credential_id ?? null,
    verificationUrl: row.verification_url ?? null,
    image: row.image_url ?? null,
    summary: String(row.summary || ""),
  };
}

const ALLOWED_EXIF = ["camera", "lens", "focalLength", "aperture", "shutter", "iso"] as const;

function mapPhoto(row: any): Photo {
  const exifSource = row.exif && typeof row.exif === "object" ? row.exif : {};
  const exif: NonNullable<Photo["exif"]> = {};
  for (const key of ALLOWED_EXIF) {
    if (typeof exifSource[key] === "string" && exifSource[key]) exif[key] = exifSource[key];
  }
  const category = row.photography_categories?.name || row.category || "Uncategorised";
  return {
    id: String(row.id),
    title: String(row.title || "Untitled"),
    category,
    src: String(row.image_url),
    width: Number(row.width || 1600),
    height: Number(row.height || 1200),
    alt: String(row.alt || row.title || "Photograph"),
    isSample: false,
    exif: Object.keys(exif).length ? exif : undefined,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */



export async function getPublicProjects(): Promise<Project[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return configProjects;
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error || !data || data.length === 0) return configProjects;
    return data.map(mapProject);
  } catch {
    return configProjects;
  }
}

export async function getPublicEducation(): Promise<EducationItem[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return configEducation;
  try {
    const { data, error } = await supabase
      .from("education")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return configEducation;
    return data.map(mapEducation);
  } catch {
    return configEducation;
  }
}

export async function getPublicCertifications(): Promise<CertificationItem[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return configCertifications;
  try {
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return configCertifications;
    return data.map(mapCertification);
  } catch {
    return configCertifications;
  }
}

export async function getPublicSkills(): Promise<SkillCategory[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return configSkills;
  try {
    const [cats, skills] = await Promise.all([
      supabase.from("skill_categories").select("*").eq("published", true).order("sort_order", { ascending: true }),
      supabase.from("skills").select("*").eq("published", true).order("sort_order", { ascending: true }),
    ]);
    if (cats.error || skills.error || !cats.data || cats.data.length === 0) return configSkills;
    return cats.data.map((cat) => ({
      id: String(cat.slug || cat.id),
      title: String(cat.title),
      description: String(cat.description || ""),
      skills: (skills.data || []).filter((s) => s.category_id === cat.id).map((s) => String(s.name)),
    }));
  } catch {
    return configSkills;
  }
}

export async function getPublicPhotos(): Promise<Photo[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return configPhotos;
  try {
    const { data, error } = await supabase
      .from("photography")
      .select("*, photography_categories(name)")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return configPhotos;
    // Real uploads only. The gallery shows clearly labelled sample plates when this is empty.
    return data.filter((row) => typeof row.image_url === "string" && row.image_url.length > 0 && !row.is_sample).map(mapPhoto);
  } catch {
    return configPhotos;
  }
}
