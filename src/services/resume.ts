import "server-only";
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { Content } from "@/types/content";
import { formatDate } from "@/lib/utils";
/** A one-to-two page résumé drawn from published content, so it is never out of date. */
export async function resumePdf(c: Content, site: string) {
  const doc = await PDFDocument.create(), R = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold), p = c.profile, L = 54, W = 595.28 - L * 2, ink = rgb(0.03, 0.03, 0.05), grey = rgb(0.36, 0.38, 0.42); let page = doc.addPage([595.28, 841.89]), y = 780;
  doc.setTitle(`${p.fullName}: résumé`); doc.setAuthor(p.fullName); doc.setLanguage("en"); doc.setSubject("Résumé");
  // The built-in PDF fonts cover Latin text only; anything else is dropped rather than failing.
  const safe = (s: string) => s.replace(/→/g, "to").replace(/[≥]/g, ">=").replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, "").trim(), need = (h: number) => { if (y - h < 48) { page = doc.addPage([595.28, 841.89]); y = 790; } };
  const wrap = (s: string, f: PDFFont, z: number, w: number) => { const o: string[] = []; let l = ""; for (const x of safe(s).split(/\s+/)) { const t = l ? `${l} ${x}` : x; if (f.widthOfTextAtSize(t, z) > w && l) { o.push(l); l = x; } else l = t; } if (l) o.push(l); return o; };
  const text = (s: string, { f = R, z = 9.7, col = ink, x = 0, gap = 3.6 } = {}) => { for (const l of wrap(s, f, z, W - x)) { need(z + gap); page.drawText(l, { x: L + x, y: y - z, size: z, font: f, color: col }); y -= z + gap; } }, head = (s: string) => { need(60); y -= 13; page.drawText(safe(s), { x: L, y: y - 11, size: 11.5, font: B, color: ink }); y -= 17; page.drawLine({ start: { x: L, y }, end: { x: L + W, y }, thickness: 0.6, color: rgb(0.78, 0.8, 0.83) }); y -= 8; };
  const link = (s: string, url: string) => { const l = safe(s), w = R.widthOfTextAtSize(l, 9.5); need(14); page.drawText(l, { x: L, y: y - 9.5, size: 9.5, font: R, color: grey }); const a = doc.context.register(doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [L, y - 12, L + w, y], Border: [0, 0, 0], A: { Type: "Action", S: "URI", URI: PDFString.of(url) } })); page.node.addAnnot(a); y -= 13; };
  text(p.fullName, { f: B, z: 22, gap: 6 }); text(`${p.roles.join(", ")}. ${p.location}.`, { z: 10.5, col: grey, gap: 6 }); link(p.email, `mailto:${p.email}`); link(p.github.replace(/^https?:\/\//, ""), p.github); link(p.linkedin.replace(/^https?:\/\/(www\.)?/, ""), p.linkedin); link(site.replace(/^https?:\/\//, ""), site);
  head("Profile"); text(p.intro); if (p.ambitions) text(p.ambitions); head("Education"); [...c.education].sort((a, b) => Number(b.status === "current") - Number(a.status === "current")).forEach((e) => { need(34); text(`${e.degree}, ${e.field}`, { f: B }); text(`${e.institution}, ${e.period}`, { col: grey }); y -= 4; });
  head("Skills"); c.skills.forEach((s) => text(`${s.name}: ${s.skills.join(", ")}`)); head("Projects"); c.projects.forEach((x) => { need(48); text(`${x.title} (${x.status})`, { f: B }); text(x.summary); text(x.stack.join(", ") + (x.demo ? `. ${x.demo}` : x.github ? `. ${x.github}` : ""), { col: grey, z: 8.8 }); y -= 5; });
  if (c.certificates.length) { head("Certificates"); c.certificates.forEach((x) => text(`${x.title}, ${x.issuer}${x.via ? ` through ${x.via}` : ""}${x.date ? `, ${formatDate(x.date)}` : ""}`)); }
  doc.catalog.set(PDFName.of("ViewerPreferences"), doc.context.obj({ DisplayDocTitle: true })); return doc.save();
}
