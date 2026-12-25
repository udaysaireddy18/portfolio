import type { Content } from "@/types/content";
import { labs, labHref } from "@/config/labs";
import { formatDate } from "@/lib/utils";
export interface Chunk { id: string; title: string; href: string; section: string; text: string }
/** Everything the assistant may use. Built from published content, so it cannot drift from the site. */
export function buildKnowledge(c: Content, extra: { id: string; title: string; body: string }[] = []): Chunk[] {
  const p = c.profile, o: Chunk[] = [], add = (id: string, title: string, section: string, href: string, text: string) => o.push({ id, title, section, href, text });
  add("about", "About Uday", "Identity", "/identity", `${p.intro} His full name is ${p.fullName}. He is a ${p.roles.join(" and ").toLowerCase()} based in ${p.location}.`);
  add("ambitions", "Career ambitions", "Identity", "/identity", `Career goal and ambition: ${p.ambitions}`);
  if (p.currentlyLearning) add("learning", "Currently learning", "Identity", "/identity", `Uday is currently learning about ${p.currentlyLearning.toLowerCase()}.`);
  add("photography", "Photography", "Perspective", "/perspective", `${p.photographyInterest} The Perspective dimension has a gallery and an exposure simulator.${c.photos.some((x) => x.sample) ? " The gallery currently shows AI-generated sample images until Uday uploads his own photographs." : c.photos.length === 0 ? " The gallery is empty until Uday publishes his own photographs." : ""}`);
  add("education", "Education", "Identity", "/identity#education", c.education.map((e) => `${e.degree} in ${e.field} at ${e.institution}, ${e.period}${e.status === "completed" ? " (completed)" : " (current)"}.`).join(" "));
  c.education.forEach((e) => add(`edu-${e.id}`, `${e.degree}, ${e.institution}`, "Identity", "/identity#education", `${e.degree} in ${e.field}, ${e.institution}, ${e.period}. ${e.summary} ${e.details.join(" ")}`));
  add("skills", "Skills", "Identity", "/identity#skills", `Technical skills: ${c.skills.map((s) => `${s.name}: ${s.skills.join(", ")}`).join(". ")}.`);
  add("contact", "Contact", "Contact", "/#contact", `Contact Uday by email at ${p.email}, on LinkedIn at ${p.linkedin} or on GitHub at ${p.github}. The contact form on the home page also reaches him. He is open to internships and collaboration.`);
  add("projects", "Projects", "Innovation", "/innovation", `Uday's projects: ${c.projects.map((x) => `${x.title} (${x.status})`).join(", ")}.`);
  for (const x of c.projects) {
    const h = `/projects/${x.slug}`; add(`p-${x.slug}`, x.title, "Innovation", h, `${x.title}: ${x.summary} Status: ${x.status}. ${x.statusNote} Built with ${x.stack.join(", ")}.`);
    add(`p-${x.slug}-why`, `${x.title}: problem and approach`, "Innovation", h, `${x.title}. Problem: ${x.problem} Approach: ${x.solution} Contribution: ${x.contribution}`);
    if (x.architecture.nodes.length) add(`p-${x.slug}-arch`, `${x.title}: architecture`, "Innovation", h, `${x.title} architecture. ${x.architecture.nodes.map((n) => `${n.label}: ${n.detail}`).join(" ")}`);
    if (x.database.length) add(`p-${x.slug}-db`, `${x.title}: database`, "Innovation", h, `${x.title} database tables. ${x.database.map((t) => `${t.name} (${t.columns.join(", ")})`).join("; ")}.`);
    if (x.challenges.length || x.lessons.length) add(`p-${x.slug}-learn`, `${x.title}: challenges and lessons`, "Innovation", h, `${x.title} challenges and lessons. ${x.challenges.map((y) => `${y.title}: ${y.body}`).join(" ")} ${x.lessons.join(" ")}`);
    if (x.future.length) add(`p-${x.slug}-next`, `${x.title}: planned work`, "Innovation", h, `${x.title} future plans: ${x.future.join("; ")}.`);
  }
  c.archive.forEach((x, i) => add(`a-${i}`, x.title, "Innovation", "/innovation#archive", `${x.title}: ${x.summary} Built with ${x.stack.join(", ")}.`));
  add("certs", "Certificates", "Achievements", "/achievements", `Certificates: ${c.certificates.map((x) => `${x.title}, ${x.issuer}${x.via ? ` through ${x.via}` : ""}${x.date ? `, ${formatDate(x.date)}` : ""}`).join("; ")}.`);
  for (const [g, n, h] of [["engineering", "Computer science", "/labs#computer-science"], ["ai", "Artificial intelligence", "/labs#ai"], ["graphics", "Computer graphics", "/labs#graphics"]] as const) add(`labs-${g}`, `${n} laboratories`, n, h, `${n} laboratories on this site: ${labs.filter((l) => l.group === g).map((l) => l.title).join(", ")}.`);
  labs.forEach((l) => add(`lab-${l.slug}`, l.title, l.group === "engineering" ? "Computer science" : l.group === "ai" ? "Artificial intelligence" : "Computer graphics", labHref(l), `${l.title} laboratory: ${l.blurb}`));
  extra.forEach((d) => d.body.match(/[\s\S]{1,900}(?:\s|$)/g)?.forEach((t, i) => add(`doc-${d.id}-${i}`, d.title, "Notes", "/intelligence", t.trim())));
  return o;
}
