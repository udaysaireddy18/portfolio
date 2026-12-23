export type StreamEvent =
  | { type: "meta"; mode: "local" | "gemini" | "openai"; model?: string; sources: { title: string; href: string }[]; notice?: string }
  | { type: "delta"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };

export function encodeEvent(event: StreamEvent): string {
  return `${JSON.stringify(event)}\n`;
}
