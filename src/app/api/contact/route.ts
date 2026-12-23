import { z } from "zod";
import { profile } from "@/config/portfolio";
import { checkRateLimit, clientKey } from "@/lib/ai/rate-limit";
import { getPublicSupabase } from "@/lib/database/public";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  subject: z.string().trim().min(2, "Please add a subject.").max(120, "Subject is too long."),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(4000, "Message is too long (4,000 characters max)."),
  /** Honeypot field — real visitors never fill this. */
  website: z.string().max(200).optional().default(""),
  /** Client timestamp used for a minimum fill-time check. */
  startedAt: z.number().optional(),
});

function json(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const limited = checkRateLimit(`contact:${clientKey(request)}`, 5, 10 * 60_000);
  if (!limited.allowed) {
    return json({ ok: false, error: `Too many messages sent. Please try again in ${Math.ceil(limited.retryAfterSeconds / 60)} minute(s).` }, 429);
  }

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > 16_000) return json({ ok: false, error: "Message is too large." }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return json({ ok: false, error: first?.message ?? "Please check the form fields.", field: first?.path?.[0] }, 400);
  }
  const { name, email, subject, message, website, startedAt } = parsed.data;

  // Spam signals: silently accept so bots learn nothing, but do not deliver.
  const tooFast = typeof startedAt === "number" && Date.now() - startedAt < 1500;
  if (website.trim().length > 0 || tooFast) {
    return json({ ok: true, delivered: true, message: "Thank you — your message has been received." });
  }

  // Basic content hygiene: reject link-stuffed spam.
  const linkCount = (message.match(/https?:\/\//gi) || []).length;
  if (linkCount > 4) {
    return json({ ok: false, error: "Please reduce the number of links in your message." }, 400);
  }

  const supabase = getPublicSupabase();
  if (supabase) {
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
      status: "new",
    });
    if (!error) {
      return json({ ok: true, delivered: true, message: "Thank you — your message has been delivered to Uday's private inbox." });
    }
    console.error("[contact] Supabase insert failed:", error.message);
    return json(
      { ok: false, error: `The inbox is temporarily unavailable. Please email Uday directly at ${profile.email}.` },
      503,
    );
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (webhook) {
    try {
      const hookResponse = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, source: "fifth-dimension-portfolio" }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!hookResponse.ok) throw new Error(`Webhook returned ${hookResponse.status}`);
      return json({ ok: true, delivered: true, message: "Thank you — your message has been delivered." });
    } catch (error) {
      console.error("[contact] webhook failed:", error instanceof Error ? error.message : "unknown");
      return json(
        { ok: false, error: `Message delivery failed. Please email Uday directly at ${profile.email}.` },
        502,
      );
    }
  }

  // No server inbox configured yet: validate, then hand off to the visitor's mail app.
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n— ${name} (${email})`)}`;
  return json({
    ok: true,
    delivered: false,
    mailto,
    message: `Your message passed validation, but the private server inbox is not connected yet. Your email app will open so you can send it directly to ${profile.email}.`,
  });
}
