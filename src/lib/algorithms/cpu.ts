/** A 16-instruction-word teaching CPU. Data memory is 32 bytes, behind a 4-line direct-mapped cache. */
export interface CPU { pc: number; ir: string; acc: number; r: number[]; zero: boolean; mem: number[]; cache: { tag: number; data: number[]; valid: boolean }[]; phase: "fetch" | "decode" | "execute" | "halted"; hits: number; misses: number; cycles: number; touched: { mem?: number; line?: number; hit?: boolean; reg?: string }; note: string; op: string[]; error?: string }
export const programs: Record<string, { name: string; src: string; mem: number[] }> = {
  sum: { name: "Sum 1 to 5", mem: [], src: "MOV R0 5\nMOV R1 0\nADD R1 R0\nDEC R0\nJNZ 2\nSTORE R1 20\nHALT" },
  mul: { name: "Multiply 6 by 7", mem: [6, 7], src: "LOAD R0 0\nLOAD R1 1\nMOV R2 0\nADD R2 R0\nDEC R1\nJNZ 3\nSTORE R2 2\nHALT" },
  scan: { name: "Read memory in order", mem: [3, 1, 4, 1, 5, 9, 2, 6], src: "LOAD R0 0\nLOAD R1 1\nLOAD R2 2\nLOAD R3 3\nLOAD R0 4\nLOAD R1 5\nLOAD R2 16\nLOAD R3 0\nHALT" },
};
const OPS: Record<string, number> = { MOV: 2, ADD: 2, SUB: 2, AND: 2, LOAD: 2, STORE: 2, DEC: 1, INC: 1, JMP: 1, JNZ: 1, JZ: 1, HALT: 0 };
export const instructionSet = Object.keys(OPS);
export function assemble(src: string): { program: string[]; error?: string } {
  const program = src.split("\n").map((l) => l.replace(/;.*/, "").trim().toUpperCase().replace(/[,\s]+/g, " ")).filter(Boolean);
  for (const [i, l] of program.entries()) { const [op, ...a] = l.split(" "); if (!(op in OPS)) return { program, error: `Line ${i + 1}: ${op} is not an instruction` }; if (a.length !== OPS[op]) return { program, error: `Line ${i + 1}: ${op} takes ${OPS[op]} operand${OPS[op] === 1 ? "" : "s"}` }; if (!op.startsWith("J") && a[0] && !/^R[0-3]$/.test(a[0])) return { program, error: `Line ${i + 1}: ${a[0]} is not a register (R0 to R3)` }; if (a.slice(op.startsWith("J") ? 0 : 1).some((x) => !/^(R[0-3]|\d+)$/.test(x))) return { program, error: `Line ${i + 1}: operands are registers or whole numbers` }; }
  return program.length > 32 ? { program, error: "Use 32 instructions or fewer" } : { program };
}
export const boot = (mem: number[] = []): CPU => ({ pc: 0, ir: "", acc: 0, r: [0, 0, 0, 0], zero: false, mem: Array.from({ length: 32 }, (_, i) => mem[i] ?? 0), cache: Array.from({ length: 4 }, () => ({ tag: -1, data: [0, 0], valid: false })), phase: "fetch", hits: 0, misses: 0, cycles: 0, touched: {}, note: "Ready", op: [] });
export function stepCPU(c: CPU, program: string[]): CPU {
  if (c.phase === "halted") return c;
  const n: CPU = { ...c, r: [...c.r], mem: [...c.mem], cache: c.cache.map((l) => ({ ...l, data: [...l.data] })), touched: {}, cycles: c.cycles + 1 };
  if (c.phase === "fetch") { if (c.pc >= program.length) return { ...n, phase: "halted", note: "Ran past the last instruction" }; n.ir = program[c.pc]; n.note = `Fetch instruction ${c.pc}`; n.pc = c.pc + 1; n.phase = "decode"; return n; }
  if (c.phase === "decode") { n.op = c.ir.split(" "); n.note = `Decode: ${n.op[0]} with ${n.op.length - 1} operand${n.op.length === 2 ? "" : "s"}`; n.phase = "execute"; return n; }
  const [op, a, b] = c.op, ri = Number(a?.slice(1)), val = (x: string) => (x.startsWith("R") ? n.r[+x[1]] : Number(x)), set = (v: number) => { n.r[ri] = v & 0xff; n.zero = n.r[ri] === 0; n.touched.reg = `R${ri}`; };
  n.phase = "fetch"; n.note = `Execute ${c.ir}`;
  const line = (addr: number) => { const block = addr >> 1, i = block % 4, tag = block >> 2, l = n.cache[i], hit = l.valid && l.tag === tag; if (hit) n.hits++; else { n.misses++; n.cache[i] = { tag, valid: true, data: [n.mem[block * 2], n.mem[block * 2 + 1]] }; } n.touched = { mem: addr, line: i, hit }; return n.cache[i]; };
  switch (op) {
    case "MOV": set(val(b)); break; case "ADD": set(n.r[ri] + val(b)); break; case "SUB": set(n.r[ri] - val(b)); break; case "AND": set(n.r[ri] & val(b)); break;
    case "INC": set(n.r[ri] + 1); break; case "DEC": set(n.r[ri] - 1); break;
    case "LOAD": case "STORE": { const ad = val(b); if (ad > 31) return { ...n, phase: "halted", error: `Address ${ad} is outside memory (0 to 31)`, note: "Memory fault" }; const l = line(ad), t = { ...n.touched }; if (op === "LOAD") { set(l.data[ad & 1]); n.note += t.hit ? ": cache hit" : ": cache miss, block fetched from RAM"; } else { l.data[ad & 1] = n.r[ri]; n.mem[ad] = n.r[ri]; n.note += ": written to cache and RAM"; } n.touched = { ...n.touched, ...t }; break; }
    case "JMP": n.pc = val(a); break; case "JNZ": if (!n.zero) { n.pc = val(a); n.note += ": jump"; } else n.note += ": not taken"; break; case "JZ": if (n.zero) { n.pc = val(a); n.note += ": jump"; } else n.note += ": not taken"; break;
    case "HALT": n.phase = "halted"; n.note = "Halted"; break;
  }
  return n;
}
export type Gate = "AND" | "OR" | "XOR" | "NAND" | "NOR" | "NOT";
export const gateFn: Record<Gate, (a: boolean, b: boolean) => boolean> = { AND: (a, b) => a && b, OR: (a, b) => a || b, XOR: (a, b) => a !== b, NAND: (a, b) => !(a && b), NOR: (a, b) => !(a || b), NOT: (a) => !a };
export interface Part { id: string; type: Gate | "IN" | "OUT"; x: number; y: number; on?: boolean }
export interface Wire { from: string; to: string; pin: number }
/** Settles a circuit by repeated evaluation; reports feedback loops that never settle. */
export function evaluate(parts: Part[], wires: Wire[]) {
  let v: Record<string, boolean> = Object.fromEntries(parts.map((p) => [p.id, p.type === "IN" && !!p.on]));
  for (let k = 0; k <= parts.length + 1; k++) { const n = { ...v }; for (const p of parts) { if (p.type === "IN") continue; const pin = (i: number) => { const w = wires.find((x) => x.to === p.id && x.pin === i); return w ? v[w.from] : false; }; n[p.id] = p.type === "OUT" ? pin(0) : gateFn[p.type](pin(0), pin(1)); } if (parts.every((p) => n[p.id] === v[p.id])) return { values: v, stable: true }; v = n; }
  return { values: v, stable: false };
}
