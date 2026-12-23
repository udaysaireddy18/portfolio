import { z } from "zod";
import { json, limited, readJson, sameOrigin } from "@/lib/request";
import { getContent } from "@/services/content";
import { knowledge, retrieve } from "@/services/retrieval";
import { generate, provider, systemPrompt } from "@/services/ai";
import { getDb } from "@/services/db";
import { detectLang, localReply } from "@/lib/ai/local";
import { navItems } from "@/lib/nav";
export const maxDuration = 45;
/** Tells the interface what is switched on, so it never offers something that does nothing. */
export async function GET() { return json({ model: !!provider(), storage: !!(await getDb().catch(() => null)) }); }
const Body = z.object({ message: z.string().trim().min(1).max(1000), lang: z.enum(["en", "te", "hi"]).default("en"), history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2500) })).max(12).default([]), save: z.boolean().default(false), conversation: z.uuid().optional() });
/** Replies as newline-delimited JSON: meta, then text and action events, then done. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "This request came from another site." }, 403);
  const over = await limited(req, "chat", 20, 300); if (over) return over;
  const b = Body.safeParse(await readJson(req, 40000)); if (!b.success) return json({ error: "Write a question of up to 1,000 characters." }, 400);
  const { message, lang, history, save, conversation } = b.data, c = await getContent(), pages = navItems(c), local = async () => localReply(message, c, await knowledge(), lang), enc = new TextEncoder();
  const stream = new ReadableStream({ async start(ctl) {
    let full = "", open = true; const send = (o: unknown) => { if (!open) return; try { ctl.enqueue(enc.encode(JSON.stringify(o) + "\n")); } catch { open = false; } }, say = (t: string) => { full += t; send({ type: "text", text: t }); };
    const offline = async (note?: string) => { const r = await local(); send({ type: "meta", mode: "local", note, sources: r.sources }); say(r.text); r.actions.forEach((a) => send({ type: "action", ...a })); };
    try {
      if (!provider()) await offline();
      else {
        const { hits } = await retrieve([history.filter((h) => h.role === "user").at(-1)?.text, message].filter(Boolean).join("\n"), 7), langName = { en: "English", te: "Telugu", hi: "Hindi" }[detectLang(message) ?? lang];
        let turns = [...history, { role: "user" as const, text: message }]; while (turns[0].role !== "user") turns = turns.slice(1);
        let started = false; const seen = new Set<string>();
        try { for await (const p of generate(systemPrompt(c.profile.displayName, hits.map((h) => h.chunk), langName), turns, pages.map((x) => x.href), AbortSignal.any([req.signal, AbortSignal.timeout(40000)]))) { if (!started) { started = true; send({ type: "meta", mode: "model", sources: hits.map((h) => ({ title: h.chunk.title, href: h.chunk.href })) }); } if ("text" in p) say(p.text); else { const t = pages.find((x) => x.href === p.open); if (t && !seen.has(t.href)) { seen.add(t.href); send({ type: "action", label: `Open ${t.label}`, href: t.href }); } } } if (!full && seen.size) say({ en: "Here is the page.", te: "ఇదిగో ఆ పేజీ.", hi: "यह रहा वह पेज।" }[lang]); }
        catch (e) { console.error("chat provider:", e instanceof Error ? e.message : "unknown"); if (started) send({ type: "error", error: "The answer was cut short. Please try again." }); else await offline("The language model could not be reached, so this answer comes from a search of the site."); }
        if (!started && !full) await offline("The language model returned nothing, so this answer comes from a search of the site.");
      }
      // Stored only when the visitor has switched it on.
      if (save && conversation && full) { const db = await getDb().catch(() => null); await db?.saveTurn(conversation, message, full).catch(() => {}); }
      send({ type: "done" });
    } catch { send({ type: "error", error: "Something went wrong. Please try again." }); }
    try { ctl.close(); } catch { /* the visitor has left */ }
  } });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
