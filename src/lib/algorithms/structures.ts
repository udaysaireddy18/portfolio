/** Immutable operations that also report the nodes they touched. */
export interface Op<T> { state: T; trace: number[]; note: string; ok: boolean; cost: string }
export interface Item { id: number; v: number }
let uid = 1; export const item = (v: number): Item => ({ id: uid++, v });
const res = <T,>(state: T, trace: number[], note: string, cost: string, ok = true): Op<T> => ({ state, trace, note, ok, cost });

export const list = {
  insertAt: (s: Item[], v: number, i: number, linked: boolean) => { const k = Math.max(0, Math.min(s.length, i)), n = item(v); return res([...s.slice(0, k), n, ...s.slice(k)], linked ? [...s.slice(0, k).map((x) => x.id), n.id] : [n.id, ...s.slice(k).map((x) => x.id)], linked ? `Walk ${k} link${k === 1 ? "" : "s"}, then repoint two` : `Shift ${s.length - k} value${s.length - k === 1 ? "" : "s"} to the right`, "O(n)"); },
  remove: (s: Item[], v: number, linked: boolean) => { const i = s.findIndex((x) => x.v === v); return i < 0 ? res(s, s.map((x) => x.id), `${v} is not in the list`, "O(n)", false) : res(s.filter((_, j) => j !== i), s.slice(0, i + 1).map((x) => x.id), linked ? `Point past ${v}` : `Remove ${v} and shift the rest left`, "O(n)"); },
  search: (s: Item[], v: number) => { const i = s.findIndex((x) => x.v === v); return res(s, s.slice(0, i < 0 ? s.length : i + 1).map((x) => x.id), i < 0 ? `Checked all ${s.length}: ${v} is not here` : `Found ${v} at position ${i}`, "O(n)", i >= 0); },
  push: (s: Item[], v: number) => { const n = item(v); return res([...s, n], [n.id], `Add ${v} at the end`, "O(1)"); },
  pop: (s: Item[]) => (s.length ? res(s.slice(0, -1), [s.at(-1)!.id], `Remove ${s.at(-1)!.v} from the top`, "O(1)") : res(s, [], "The stack is empty", "O(1)", false)),
  dequeue: (s: Item[]) => (s.length ? res(s.slice(1), [s[0].id], `Remove ${s[0].v} from the front`, "O(1)") : res(s, [], "The queue is empty", "O(1)", false)),
};
export interface Tree { id: number; v: number; l: Tree | null; r: Tree | null }
export type Order = "in-order" | "pre-order" | "post-order" | "level-order";
export const bst = {
  insert(t: Tree | null, v: number): Op<Tree | null> {
    const trace: number[] = []; let ok = true;
    const go = (n: Tree | null): Tree => { if (!n) { const x = { ...item(v), l: null, r: null }; trace.push(x.id); return x; } trace.push(n.id); if (v === n.v) { ok = false; return n; } return v < n.v ? { ...n, l: go(n.l) } : { ...n, r: go(n.r) }; };
    const state = go(t); return res(state, trace, ok ? `Compare down ${trace.length - 1} level${trace.length === 2 ? "" : "s"}, then attach ${v}` : `${v} is already in the tree`, "O(height)", ok);
  },
  search(t: Tree | null, v: number): Op<Tree | null> { const trace: number[] = []; let n = t; while (n) { trace.push(n.id); if (n.v === v) return res(t, trace, `Found ${v} after ${trace.length} comparison${trace.length > 1 ? "s" : ""}`, "O(height)"); n = v < n.v ? n.l : n.r; } return res(t, trace, `${v} is not in the tree`, "O(height)", false); },
  remove(t: Tree | null, v: number): Op<Tree | null> {
    const trace: number[] = []; let note = `${v} is not in the tree`, ok = false;
    const go = (n: Tree | null, x: number): Tree | null => {
      if (!n) return null; trace.push(n.id); if (x < n.v) return { ...n, l: go(n.l, x) }; if (x > n.v) return { ...n, r: go(n.r, x) };
      if (!ok) { ok = true; note = !n.l && !n.r ? `${v} is a leaf, so remove it` : !n.l || !n.r ? `${v} has one child, which takes its place` : `${v} has two children, so its in-order successor takes its place`; }
      if (!n.l) return n.r; if (!n.r) return n.l; let m = n.r; while (m.l) { trace.push(m.id); m = m.l; } return { ...n, v: m.v, r: go(n.r, m.v) };
    };
    const state = go(t, v); return res(state, trace, note, "O(height)", ok);
  },
  walk(t: Tree | null, o: Order): Op<Tree | null> {
    const ids: number[] = [], vs: number[] = [], hit = (n: Tree) => { ids.push(n.id); vs.push(n.v); };
    if (o === "level-order") { const q = t ? [t] : []; while (q.length) { const n = q.shift()!; hit(n); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } }
    else { const go = (n: Tree | null) => { if (!n) return; if (o === "pre-order") hit(n); go(n.l); if (o === "in-order") hit(n); go(n.r); if (o === "post-order") hit(n); }; go(t); }
    return res(t, ids, vs.join(", ") || "The tree is empty", "O(n)");
  },
  layout(t: Tree | null) { const out: { id: number; v: number; x: number; d: number; parent: number | null }[] = []; let x = 0; const go = (n: Tree | null, d: number, p: number | null) => { if (!n) return; go(n.l, d + 1, n.id); out.push({ id: n.id, v: n.v, x: x++, d, parent: p }); go(n.r, d + 1, n.id); }; go(t, 0, null); return out; },
};
