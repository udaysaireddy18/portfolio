import type { MetadataRoute } from "next";
import { getContent } from "@/services/content";
import { labs, labHref } from "@/config/labs";
import { dimensions } from "@/config/dimensions";
import { site } from "@/config/site";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const { projects } = await getContent(); return ["/", "/professional", ...dimensions.map((d) => d.href), "/projects", ...projects.map((p) => `/projects/${p.slug}`), "/labs", "/terminal", ...labs.map(labHref)].map((p) => ({ url: site.url + (p === "/" ? "" : p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : p.split("/").length < 3 ? 0.8 : 0.6 })); }
