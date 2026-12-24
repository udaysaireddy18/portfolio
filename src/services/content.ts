import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { content } from "@/config/content";
import type { Content } from "@/types/content";
import { fromRows, type ContentRows } from "@/lib/database/map";
import { publicClient, type Client } from "./client";
const retired = new Set(["campus-navigator", "saferoad-ai", "matrix-os", "bank-management-system", "finance-insights"]);
export async function readContent(c: Client): Promise<Content | null> {
  const list = ["education", "skill_categories", "skills", "interests", "projects", "project_media", "archive_projects", "certificates", "photo_categories", "photos"] as const, rows = { profiles: await c.select("profiles") } as ContentRows;
  await Promise.all(list.map(async (t) => { rows[t] = await c.select(t, { published: true, order: "position" }); }));
  const published = fromRows(rows);
  if (!published) return null;
  // Older databases can still contain retired work. Keep private records intact and let new published projects through.
  return {
    ...published,
    projects: published.projects.filter((p) => !retired.has(p.slug)),
    photos: published.photos.filter((p) => !p.sample),
    archive: [],
  };
}
const fromDatabase = unstable_cache(async () => { const c = await publicClient(); return c ? readContent(c) : null; }, ["content-projects"], { tags: ["content"], revalidate: 3600 });
/** Published content from the database, or the bundled content when there is no database or it cannot be reached. */
export const getContent = cache(async (): Promise<Content> => { if (!(await publicClient())) return content; try { return (await fromDatabase()) ?? content; } catch (e) { console.error("content:", e instanceof Error ? e.message : e); return content; } });
