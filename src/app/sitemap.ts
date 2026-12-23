import type { MetadataRoute } from "next";
import { dimensions, projects } from "@/config/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  const routes: { path: string; priority: number; frequency: "daily" | "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, frequency: "weekly" },
    { path: "/professional", priority: 0.9, frequency: "monthly" },
    { path: "/labs", priority: 0.8, frequency: "monthly" },
    { path: "/terminal", priority: 0.6, frequency: "monthly" },
    { path: "/intelligence", priority: 0.8, frequency: "monthly" },
    ...dimensions.map((d) => ({ path: d.route, priority: 0.8, frequency: "monthly" as const })),
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, priority: p.featured ? 0.9 : 0.6, frequency: "monthly" as const })),
    { path: "/privacy", priority: 0.3, frequency: "monthly" },
  ];
  return routes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.frequency,
    priority: r.priority,
  }));
}
