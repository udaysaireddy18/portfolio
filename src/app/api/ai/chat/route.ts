import { z } from "zod";
import { retrieveLexical } from "@/lib/ai/retrieve";
import { buildLocalAnswer } from "@/lib/ai/local-answer";
import { resolveProvider, streamProvider, type ChatMessage } from "@/lib/ai/provider";
import { encodeEvent, type StreamEvent } from "@/lib/ai/protocol";
import { checkRateLimit, clientKey } from "@/lib/ai/rate-limit";
import { vectorRetrieve } from "@/lib/ai/vector";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1200),
      }),
    )
    .min(1)
    .max(12),
  locale: z.enum(["en", "te", "hi"]).default("en"),
});

function jsonError(message: string, status: number, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`ai:${clientKey(request)}`, 20, 60_000);
  if (!limit.allowed) {
    return jsonError("Too many questions in a short time. Please wait a moment and try again.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > 20_000) return jsonError("Request is too large.", 413);
    raw = JSON.parse(text);
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  const parsed = chatSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Please send a question between 1 and 1,200 characters.", 400);
  }
  const { messages, locale } = parsed.data;
  const last = messages[messages.length - 1];
  if (last.role !== "user") return jsonError("The last message must be from the visitor.", 400);
  const question = last.content.slice(0, 800);
  const history: ChatMessage[] = messages
    .slice(0, -1)
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));

  const docs = (await vectorRetrieve(question)) ?? retrieveLexical(question, 5);
  const sources = docs.slice(0, 3).map((d) => ({ title: d.title, href: d.href }));
  const provider = resolveProvider();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let metaSent = false;
      const send = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(encodeEvent(event)));
        if (event.type === "meta") metaSent = true;
      };

      try {
        if (provider && docs.length > 0) {
          const generator = streamProvider(provider, docs, history, question, locale);
          let first: IteratorResult<string>;
          try {
            first = await generator.next();
          } catch (providerError) {
            console.error("[UDAY.AI] provider unavailable, using local guide:", providerError instanceof Error ? providerError.message : "unknown");
            send({ type: "meta", mode: "local", sources, notice: "AI provider unavailable — answered by the local retrieval guide." });
            streamLocal(send, question, docs, locale);
            send({ type: "done" });
            return;
          }

          send({ type: "meta", mode: provider.mode, model: provider.model, sources });
          let sent = false;
          try {
            if (!first.done && first.value) {
              send({ type: "delta", text: first.value });
              sent = true;
            }
            if (!first.done) {
              for await (const chunk of generator) {
                if (chunk) {
                  send({ type: "delta", text: chunk });
                  sent = true;
                }
              }
            }
            if (!sent) throw new Error("Provider returned an empty answer");
          } catch (streamError) {
            console.error("[UDAY.AI] provider stream interrupted:", streamError instanceof Error ? streamError.message : "unknown");
            send({
              type: "delta",
              text: "\n\n[The AI provider connection was interrupted. Here is a local summary from Uday's approved knowledge base instead.]\n\n",
            });
            send({ type: "delta", text: buildLocalAnswer(question, docs, locale) });
          }
        } else {
          send({
            type: "meta",
            mode: "local",
            sources,
            notice: provider ? "No matching approved context was found." : undefined,
          });
          streamLocal(send, question, docs, locale);
        }
        send({ type: "done" });
      } catch (error) {
        console.error("[UDAY.AI] unexpected error:", error instanceof Error ? error.message : "unknown");
        try {
          if (!metaSent) send({ type: "meta", mode: "local", sources });
          send({ type: "delta", text: buildLocalAnswer(question, docs, locale) });
          send({ type: "done" });
        } catch {
          /* stream already closed */
        }
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Content-Type-Options": "nosniff",
      "X-AI-Mode": provider ? provider.mode : "local",
    },
  });
}

function streamLocal(
  send: (event: StreamEvent) => void,
  question: string,
  docs: Parameters<typeof buildLocalAnswer>[1],
  locale: Parameters<typeof buildLocalAnswer>[2],
) {
  const answer = buildLocalAnswer(question, docs, locale);
  const words = answer.match(/\S+\s*/g) ?? [answer];
  for (let i = 0; i < words.length; i += 6) {
    send({ type: "delta", text: words.slice(i, i + 6).join("") });
  }
}
