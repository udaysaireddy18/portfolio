/**
 * "Attention" illustration for the AI Lab. It performs real scaled dot-product
 * self-attention over toy hashed token embeddings — but the embeddings carry no
 * learned meaning, so the UI must always label this as a mechanism illustration,
 * not a language model.
 */

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max));
  const sum = exps.reduce((s, v) => s + v, 0) || 1;
  return exps.map((e) => e / sum);
}

function hashString(text: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function tokenizeSentence(sentence: string): string[] {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 14);
}

function embedding(token: string, dims: number, salt = 0): number[] {
  const out: number[] = [];
  for (let i = 0; i < dims; i++) {
    const h = hashString(`${token}|${salt}|${i}`, 0x9e3779b9 + i * 31);
    out.push(((h % 2000) / 1000 - 1) * 0.9);
  }
  const norm = Math.sqrt(out.reduce((s, v) => s + v * v, 0)) || 1;
  return out.map((v) => v / norm);
}

export interface AttentionResult {
  tokens: string[];
  weights: number[][];
}

export function toyAttention(sentence: string, dims = 12): AttentionResult {
  const tokens = tokenizeSentence(sentence);
  if (tokens.length === 0) return { tokens: [], weights: [] };
  const q = tokens.map((t) => embedding(t, dims, 1));
  const k = tokens.map((t) => embedding(t, dims, 2));
  const scale = Math.sqrt(dims);
  const weights = q.map((qi) =>
    softmax(k.map((kj) => qi.reduce((sum, v, d) => sum + v * kj[d], 0) / scale)),
  );
  return { tokens, weights };
}
