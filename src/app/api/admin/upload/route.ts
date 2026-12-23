import { getAdmin } from "@/services/auth";
import { store } from "@/services/media";
import { json, sameOrigin } from "@/lib/request";
export const maxDuration = 60;
const MAX = 15 * 1024 * 1024;
export async function POST(req: Request) { if (!sameOrigin(req)) return json({ error: "This request came from another site." }, 403); const a = await getAdmin(); if (!a) return json({ error: "Sign in again." }, 401); if (Number(req.headers.get("content-length") ?? 0) > MAX + 10000) return json({ error: "Use a file under 15 MB." }, 413); const f = (await req.formData().catch(() => null))?.get("file"); if (!(f instanceof File) || !f.size) return json({ error: "Choose a file." }, 400); if (f.size > MAX) return json({ error: "Use a file under 15 MB." }, 413); try { return json(await store(a, f)); } catch (e) { const m = e instanceof Error ? e.message : ""; return json({ error: /^(Use|The file)/.test(m) ? m : "This file could not be read as an image or PDF." }, 422); } }
