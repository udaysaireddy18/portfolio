import raw from "./tiny-transformer.json";
/** A line-by-line forward pass of the trained model in tools/train_tiny_transformer.py. Every intermediate is returned so it can be shown. */
type M = number[][];
const { vocab, d: D, heads: H, ctx: T, ff: FF } = raw, w = raw.w as unknown as Record<string, number[]>;
export const words = vocab.filter((v) => v !== "<pad>"), context = T, facts = { parameters: Object.values(w).reduce((s, x) => s + x.length, 0), trainedOn: raw.trainedOn, loss: raw.finalLoss };
export const reference = raw.check as unknown as { text: string; top: [string, number][] };
export const softmax = (x: number[], temp = 1) => { const m = Math.max(...x), e = x.map((v) => Math.exp((v - m) / temp)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
const lin = (W: number[], x: number[], out: number, b?: number[]) => Array.from({ length: out }, (_, i) => { let s = b ? b[i] : 0; for (let j = 0; j < x.length; j++) s += W[i * x.length + j] * x[j]; return s; });
const norm = (x: number[], n: string) => { const m = x.reduce((a, b) => a + b, 0) / x.length, v = x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length; return x.map((z, i) => ((z - m) / Math.sqrt(v + 1e-5)) * w[`${n}.weight`][i] + w[`${n}.bias`][i]); };
const add = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);
export function forward(ids: number[]) {
  const L = ids.length, S = D / H, emb: M = ids.map((t) => w["tok.weight"].slice(t * D, t * D + D)), pos: M = ids.map((_, p) => w["pos.weight"].slice(p * D, p * D + D)), h0 = emb.map((e, i) => add(e, pos[i])), n = h0.map((x) => norm(x, "ln1"));
  const q = n.map((x) => lin(w["q.weight"], x, D)), k = n.map((x) => lin(w["k.weight"], x, D)), v = n.map((x) => lin(w["v.weight"], x, D)), attention: number[][][] = [], z = Array.from({ length: L }, () => Array(D).fill(0) as number[]);
  for (let h = 0; h < H; h++) { const A: M = []; for (let i = 0; i < L; i++) { const s = Array.from({ length: i + 1 }, (_, j) => { let x = 0; for (let c = 0; c < S; c++) x += q[i][h * S + c] * k[j][h * S + c]; return x / Math.sqrt(S); }), p = softmax(s); A.push([...p, ...Array(L - i - 1).fill(0)]); p.forEach((pj, j) => { for (let c = 0; c < S; c++) z[i][h * S + c] += pj * v[j][h * S + c]; }); } attention.push(A); }
  const h1 = h0.map((x, i) => add(x, lin(w["o.weight"], z[i], D))), h2 = h1.map((x) => add(x, lin(w["f2.weight"], lin(w["f1.weight"], norm(x, "ln2"), FF, w["f1.bias"]).map((a) => Math.max(0, a)), D, w["f2.bias"])));
  return { embeddings: emb, positions: pos, attention, afterAttention: h1, output: h2, logits: lin(w["head.weight"], norm(h2[L - 1], "lnf"), vocab.length) };
}
export function tokenize(text: string) { const t = text.toLowerCase().replace(/\./g, " . ").split(/\s+/).filter(Boolean).slice(0, T); return { tokens: t, ids: t.map((x) => vocab.indexOf(x)), unknown: t.filter((x) => !vocab.includes(x)) }; }
export const predictions = (logits: number[], temp = 1, n = 6) => softmax(logits.map((l, i) => (i ? l : -1e9)), temp).map((p, i) => ({ word: vocab[i], p })).sort((a, b) => b.p - a.p).slice(0, n);
