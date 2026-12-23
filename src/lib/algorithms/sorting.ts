export interface SortStep { arr: number[]; compare: number[]; swap: number[]; sorted: number[]; pivot?: number; range?: [number, number]; line: number; comparisons: number; writes: number; note: string }
export interface Algo { id: string; name: string; best: string; average: string; worst: string; space: string; stable: string; idea: string; code: string[]; run: (input: number[], target?: number) => SortStep[] }

/** Collects a snapshot for every meaningful action, so the UI can play forwards and backwards. */
class Rec {
  steps: SortStep[] = []; comparisons = 0; writes = 0; sorted = new Set<number>();
  constructor(public a: number[]) {}
  push(line: number, note: string, o: Partial<SortStep> = {}) { this.steps.push({ arr: [...this.a], compare: [], swap: [], sorted: [...this.sorted], line, note, comparisons: this.comparisons, writes: this.writes, ...o }); }
  less(i: number, j: number, line: number, o: Partial<SortStep> = {}) { this.comparisons++; this.push(line, `Compare ${this.a[i]} and ${this.a[j]}`, { compare: [i, j], ...o }); return this.a[i] < this.a[j]; }
  swap(i: number, j: number, line: number, o: Partial<SortStep> = {}) { [this.a[i], this.a[j]] = [this.a[j], this.a[i]]; this.writes += 2; this.push(line, `Swap ${this.a[j]} and ${this.a[i]}`, { swap: [i, j], ...o }); }
  end(line: number) { this.a.forEach((_, i) => this.sorted.add(i)); this.push(line, "Sorted"); return this.steps; }
}

export const algorithms: Algo[] = [
  { id: "bubble", name: "Bubble sort", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "Yes",
    idea: "Neighbours in the wrong order swap places. After each pass the largest remaining value has bubbled to the end. If a pass makes no swap, the list is sorted.",
    code: ["for end = n-1 down to 1", "  swapped = false", "  for i = 0 to end-1", "    if a[i+1] < a[i]", "      swap a[i], a[i+1]", "      swapped = true", "  if not swapped: stop"],
    run(input) { const r = new Rec([...input]), a = r.a; for (let e = a.length - 1; e > 0; e--) { let sw = false; r.push(1, `Pass over the first ${e + 1} values`); for (let i = 0; i < e; i++) if (r.less(i + 1, i, 3)) { r.swap(i, i + 1, 4); sw = true; } r.sorted.add(e); if (!sw) { r.push(6, "No swaps in this pass, so it is sorted"); break; } } return r.end(0); } },
  { id: "selection", name: "Selection sort", best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "No",
    idea: "Find the smallest unsorted value and put it next. It always makes the same number of comparisons, but very few writes.",
    code: ["for i = 0 to n-2", "  min = i", "  for j = i+1 to n-1", "    if a[j] < a[min]", "      min = j", "  swap a[i], a[min]"],
    run(input) { const r = new Rec([...input]), a = r.a; for (let i = 0; i < a.length - 1; i++) { let m = i; r.push(1, `Assume ${a[i]} is the smallest`, { pivot: m }); for (let j = i + 1; j < a.length; j++) if (r.less(j, m, 3, { pivot: m })) { m = j; r.push(4, `${a[m]} is the new smallest`, { pivot: m }); } if (m !== i) r.swap(i, m, 5); r.sorted.add(i); } return r.end(0); } },
  { id: "insertion", name: "Insertion sort", best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", stable: "Yes",
    idea: "Grow a sorted section on the left. Each new value slides back until it meets something smaller. Very fast when the input is nearly sorted.",
    code: ["for i = 1 to n-1", "  j = i", "  while j > 0 and a[j] < a[j-1]", "    swap a[j], a[j-1]", "    j = j - 1"],
    run(input) { const r = new Rec([...input]), a = r.a; for (let i = 1; i < a.length; i++) { r.push(1, `Insert ${a[i]} into the sorted section`, { pivot: i }); let j = i; while (j > 0 && r.less(j, j - 1, 2)) { r.swap(j, j - 1, 3); j--; } } return r.end(0); } },
  { id: "merge", name: "Merge sort", best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", stable: "Yes",
    idea: "Split until every piece has one value, then merge pieces by repeatedly taking the smaller front value. It is never slow, at the cost of extra memory.",
    code: ["sort(lo, hi)", "  if hi - lo < 1: return", "  mid = (lo + hi) / 2", "  sort(lo, mid); sort(mid+1, hi)", "  while both halves have values", "    take the smaller front value", "  copy what is left"],
    run(input) {
      const r = new Rec([...input]), a = r.a;
      const go = (lo: number, hi: number) => {
        if (hi <= lo) return; const mid = (lo + hi) >> 1; r.push(2, `Split positions ${lo} to ${hi}`, { range: [lo, hi] }); go(lo, mid); go(mid + 1, hi);
        const out: number[] = []; let i = lo, j = mid + 1;
        while (i <= mid && j <= hi) { r.comparisons++; r.push(4, `Compare ${a[i]} and ${a[j]}`, { compare: [i, j], range: [lo, hi] }); out.push(a[j] < a[i] ? a[j++] : a[i++]); }
        while (i <= mid) out.push(a[i++]); while (j <= hi) out.push(a[j++]);
        out.forEach((v, k) => { a[lo + k] = v; r.writes++; r.push(k < out.length - 1 ? 5 : 6, `Write ${v}`, { swap: [lo + k], range: [lo, hi] }); });
      };
      go(0, a.length - 1); return r.end(0);
    } },
  { id: "quick", name: "Quick sort", best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)", stable: "No",
    idea: "Pick a pivot, move smaller values to its left, and repeat on each side. Usually the fastest in practice. A bad pivot every time makes it quadratic.",
    code: ["sort(lo, hi)", "  pivot = a[hi]; p = lo", "  for i = lo to hi-1", "    if a[i] < pivot", "      swap a[i], a[p]; p = p + 1", "  swap a[p], a[hi]", "  sort(lo, p-1); sort(p+1, hi)"],
    run(input) {
      const r = new Rec([...input]), a = r.a;
      const go = (lo: number, hi: number) => {
        if (lo > hi) return; if (lo === hi) { r.sorted.add(lo); return; }
        let p = lo; const o = { pivot: hi, range: [lo, hi] as [number, number] }; r.push(1, `Pivot is ${a[hi]}`, o);
        for (let i = lo; i < hi; i++) if (r.less(i, hi, 3, o)) { if (i !== p) r.swap(i, p, 4, o); p++; }
        if (p !== hi) r.swap(p, hi, 5); r.sorted.add(p); r.push(6, `${a[p]} is in its final place`, { range: [lo, hi] }); go(lo, p - 1); go(p + 1, hi);
      };
      go(0, a.length - 1); return r.end(0);
    } },
  { id: "binary", name: "Binary search", best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", stable: "n/a",
    idea: "On a sorted list, look at the middle. Half of the remaining values can be thrown away with every comparison.",
    code: ["lo = 0; hi = n-1", "while lo <= hi", "  mid = (lo + hi) / 2", "  if a[mid] == target: return mid", "  if a[mid] < target: lo = mid + 1", "  else: hi = mid - 1", "return not found"],
    run(input, target = input[0]) {
      const r = new Rec([...input].sort((x, y) => x - y)), a = r.a; let lo = 0, hi = a.length - 1; r.push(0, `Search for ${target} in the sorted list`, { range: [lo, hi] });
      while (lo <= hi) { const m = (lo + hi) >> 1; r.comparisons++; r.push(3, `Middle value is ${a[m]}`, { compare: [m], range: [lo, hi] }); if (a[m] === target) { r.sorted.add(m); r.push(3, `Found ${target} at position ${m}`, { range: [m, m] }); return r.steps; } if (a[m] < target) { lo = m + 1; r.push(4, `${a[m]} is too small: keep the right half`, { range: [lo, hi] }); } else { hi = m - 1; r.push(5, `${a[m]} is too large: keep the left half`, { range: [lo, hi] }); } }
      r.push(6, `${target} is not in the list`, { range: [1, 0] }); return r.steps;
    } },
];
