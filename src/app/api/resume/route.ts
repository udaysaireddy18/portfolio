import { getContent } from "@/services/content";
import { resumePdf } from "@/services/resume";
import { site } from "@/config/site";
export const dynamic = "force-dynamic";
export async function GET() {
  const c = await getContent(); if (c.profile.resumeUrl) return Response.redirect(new URL(c.profile.resumeUrl, site.url), 302);
  const b = await resumePdf(c, site.url); return new Response(Buffer.from(b), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${c.profile.displayName.toLowerCase().replace(/\s+/g, "-")}-resume.pdf"`, "Cache-Control": "public, max-age=300" } });
}
