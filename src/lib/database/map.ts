import type { Content } from "@/types/content";
export type Row = Record<string, unknown>;
export type ContentRows = Record<"profiles" | "education" | "skill_categories" | "skills" | "interests" | "projects" | "project_media" | "archive_projects" | "certificates" | "photo_categories" | "photos", Row[]>;
const slug = (s: string) => s.toLowerCase().replace(/\+/g, "p").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function toRows(c: Content): ContentRows {
  const p = c.profile;
  return {
    profiles: [{ id: "owner", full_name: p.fullName, display_name: p.displayName, roles: p.roles, tagline: p.tagline, intro: p.intro, ambitions: p.ambitions, photography_interest: p.photographyInterest, location: p.location, email: p.email, github: p.github, linkedin: p.linkedin, portrait_url: p.portraitUrl, currently_learning: p.currentlyLearning }],
    education: c.education.map((e, i) => ({ id: e.id, degree: e.degree, field: e.field, institution: e.institution, period: e.period, status: e.status, summary: e.summary, details: e.details, image_url: e.imageUrl ?? null, position: i + 1, published: true })),
    skill_categories: c.skills.map((s, i) => ({ id: s.id, name: s.name, position: i + 1, published: true })), skills: c.skills.flatMap((s) => s.skills.map((n, i) => ({ id: `${s.id}-${slug(n)}`, category_id: s.id, name: n, position: i + 1, published: true }))), interests: c.interests.map((n, i) => ({ id: slug(n), name: n, position: i + 1, published: true })),
    projects: c.projects.map((x, i) => ({ id: x.slug, slug: x.slug, title: x.title, status: x.status, status_note: x.statusNote, featured: x.featured, summary: x.summary, problem: x.problem, solution: x.solution, contribution: x.contribution, stack: x.stack, architecture: x.architecture, database: x.database, challenges: x.challenges, lessons: x.lessons, future: x.future, github: x.github, demo: x.demo, experience: x.experience, experience_note: x.experienceNote, position: i + 1, published: true })),
    project_media: c.projects.flatMap((x) => x.screenshots.map((s, i) => ({ id: `${x.slug}-${i}`, project_id: x.slug, url: s.url, alt: s.alt, position: i + 1, published: true }))),
    archive_projects: c.archive.map((a, i) => ({ id: slug(a.title), title: a.title, summary: a.summary, stack: a.stack, github: a.github, demo: a.demo, position: i + 1, published: true })),
    certificates: c.certificates.map((x, i) => ({ id: x.id, title: x.title, issuer: x.issuer, via: x.via ?? null, issued_on: x.date, image_url: x.imageUrl, pdf_url: x.pdfUrl, verify_url: x.verifyUrl, position: i + 1, published: true })),
    photo_categories: c.photoCategories.map((n, i) => ({ id: slug(n), name: n, position: i + 1, published: true })), photos: c.photos.map((x, i) => ({ id: x.id, category_id: slug(x.category), title: x.title, url: x.url, edited_from_url: x.editedFromUrl ?? null, alt: x.alt, width: x.width, height: x.height, is_sample: x.sample, exif: x.exif ?? null, position: i + 1, published: true })),
  };
}
const day = (d: unknown) => (d ? (d instanceof Date ? d.toISOString() : String(d)).slice(0, 10) : null);
/** Rows must already be in display order. */
export function fromRows(r: ContentRows): Content | null {
  const p = r.profiles[0]; if (!p) return null; const s = (v: unknown) => String(v ?? ""), n = (v: unknown) => (v ? String(v) : null), a = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
  return {
    profile: { fullName: s(p.full_name), displayName: s(p.display_name), roles: a(p.roles), tagline: a(p.tagline), intro: s(p.intro), ambitions: s(p.ambitions), photographyInterest: s(p.photography_interest), location: s(p.location), email: s(p.email), github: s(p.github), linkedin: s(p.linkedin), portraitUrl: n(p.portrait_url), currentlyLearning: n(p.currently_learning), resumeUrl: n(p.resume_url) },
    education: r.education.map((e) => ({ id: s(e.id), degree: s(e.degree), field: s(e.field), institution: s(e.institution), period: s(e.period), status: e.status as "current", summary: s(e.summary), details: a(e.details), imageUrl: n(e.image_url) })),
    skills: r.skill_categories.map((c) => ({ id: s(c.id), name: s(c.name), skills: r.skills.filter((k) => k.category_id === c.id).map((k) => s(k.name)) })), interests: r.interests.map((x) => s(x.name)),
    projects: r.projects.map((x) => ({ slug: s(x.slug), title: s(x.title), status: x.status as "Concept", statusNote: s(x.status_note), featured: !!x.featured, summary: s(x.summary), problem: s(x.problem), solution: s(x.solution), contribution: s(x.contribution), stack: a(x.stack), architecture: x.architecture as Content["projects"][0]["architecture"], database: x.database as Content["projects"][0]["database"], challenges: x.challenges as { title: string; body: string }[], lessons: a(x.lessons), future: a(x.future), screenshots: r.project_media.filter((m) => m.project_id === x.id).map((m) => ({ url: s(m.url), alt: s(m.alt) })), github: n(x.github), demo: n(x.demo), experience: (x.experience as "bank") ?? null, experienceNote: s(x.experience_note) })),
    archive: r.archive_projects.map((x) => ({ title: s(x.title), summary: s(x.summary), stack: a(x.stack), github: s(x.github), demo: n(x.demo) })),
    certificates: r.certificates.map((x) => ({ id: s(x.id), title: s(x.title), issuer: s(x.issuer), via: n(x.via) ?? undefined, date: day(x.issued_on), imageUrl: n(x.image_url), pdfUrl: n(x.pdf_url), verifyUrl: n(x.verify_url) })),
    photoCategories: r.photo_categories.map((c) => s(c.name)), photos: r.photos.map((x) => ({ id: s(x.id), title: s(x.title), category: s(r.photo_categories.find((c) => c.id === x.category_id)?.name), url: s(x.url), editedFromUrl: n(x.edited_from_url), alt: s(x.alt), width: Number(x.width), height: Number(x.height), sample: !!x.is_sample, exif: (x.exif as Record<string, string>) ?? null })),
  };
}
