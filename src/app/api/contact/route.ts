import { z } from "zod";
import { contactSchema, fieldErrors } from "@/lib/validation/contact";
import { env } from "@/lib/env";
import { json, limited, readJson, sameOrigin } from "@/lib/request";
import { getContent } from "@/services/content";
import { getDb } from "@/services/db";
const Trap = z.object({ company: z.string().max(200).default(""), elapsed: z.number().default(0) });
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "This request came from another site." }, 403);
  const over = await limited(req, "contact", 5, 3600); if (over) return over;
  const body = await readJson(req, 16000), r = contactSchema.safeParse(body), t = Trap.safeParse(body);
  if (!r.success) return json({ error: "Please check the highlighted fields.", fields: fieldErrors(r.error) }, 400);
  // A filled hidden field, or a form completed in under two seconds, is a script. It is told nothing useful.
  if (!t.success || t.data.company || t.data.elapsed < 2000) return json({ ok: true });
  const m = r.data; if ((m.message.match(/https?:\/\//g) ?? []).length > 4) return json({ error: "Please use fewer links.", fields: { message: "Use four links or fewer." } }, 400);
  let stored = false, sent = false;
  try { const db = await getDb(); if (db) { await db.addMessage(m); stored = true; } } catch (e) { console.error("contact store:", e instanceof Error ? e.message : "failed"); }
  if (env.resendKey && env.contactFrom) try { const to = env.contactTo ?? (await getContent()).profile.email, x = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${env.resendKey}`, "content-type": "application/json" }, body: JSON.stringify({ from: env.contactFrom, to: [to], reply_to: m.email, subject: `Portfolio: ${m.subject.replace(/[\r\n]+/g, " ")}`, text: `${m.name} <${m.email}>\n\n${m.message}` }) }); sent = x.ok; if (!x.ok) console.error("contact email:", x.status); } catch { console.error("contact email: unreachable"); }
  if (!stored && !sent) return json({ error: "Messages cannot be delivered from this site yet." }, 503); return json({ ok: true });
}
