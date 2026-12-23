/**
 * A tiny, intentionally limited educational CPU simulator.
 * It is NOT a real ISA — just enough instructions to make the
 * fetch → decode → execute cycle visible (e.g. a factorial loop).
 */

export type RegisterName = "A" | "B" | "C" | "D";

export interface CpuSnapshot {
  cycle: number;
  pc: number;
  instructionIndex: number;
  ir: string;
  registers: Record<RegisterName, number>;
  output: number[];
  changed: RegisterName[];
  note: string;
  halted: boolean;
}

interface Instruction {
  op: "LDI" | "ADD" | "SUB" | "MUL" | "DEC" | "INC" | "JNZ" | "OUT" | "HLT";
  args: string[];
  raw: string;
}

const REGISTERS: RegisterName[] = ["A", "B", "C", "D"];
const MAX_STEPS = 500;

function parseProgram(lines: string[]): Instruction[] {
  const instructions: Instruction[] = [];
  for (const rawLine of lines) {
    const line = rawLine.replace(/;.*$/, "").trim();
    if (!line || line.endsWith(":")) continue;
    const [op, ...restParts] = line.split(/\s+/);
    const rest = restParts.join(" ");
    const upper = op.toUpperCase();
    if (!["LDI", "ADD", "SUB", "MUL", "DEC", "INC", "JNZ", "OUT", "HLT"].includes(upper)) {
      throw new Error(`Unknown instruction "${op}" in line "${rawLine}"`);
    }
    const args = rest.split(",").map((s) => s.trim()).filter(Boolean);
    instructions.push({ op: upper as Instruction["op"], args, raw: rawLine.trim() });
  }
  return instructions;
}

function isRegister(value: string): value is RegisterName {
  return (REGISTERS as string[]).includes(value);
}

export function runCpuProgram(lines: string[]): CpuSnapshot[] {
  const program = parseProgram(lines);
  const registers: Record<RegisterName, number> = { A: 0, B: 0, C: 0, D: 0 };
  const output: number[] = [];
  const snapshots: CpuSnapshot[] = [
    {
      cycle: 0,
      pc: 0,
      instructionIndex: -1,
      ir: "—",
      registers: { ...registers },
      output: [],
      changed: [],
      note: "Reset — registers cleared, PC = 0",
      halted: false,
    },
  ];

  let pc = 0;
  let cycle = 0;
  while (cycle < MAX_STEPS) {
    if (pc < 0 || pc >= program.length) {
      snapshots.push({
        cycle: cycle + 1,
        pc,
        instructionIndex: -1,
        ir: "—",
        registers: { ...registers },
        output: [...output],
        changed: [],
        note: "PC left the program — execution stopped",
        halted: true,
      });
      break;
    }
    const ins = program[pc];
    const changed: RegisterName[] = [];
    let note = "";
    let nextPc = pc + 1;
    let halted = false;
    const number = (arg: string | undefined) => {
      const value = Number(arg);
      if (!Number.isFinite(value)) throw new Error(`Invalid number "${arg}" in "${ins.raw}"`);
      return value;
    };
    const reg = (arg: string | undefined): RegisterName => {
      if (!arg || !isRegister(arg)) throw new Error(`Invalid register "${arg}" in "${ins.raw}"`);
      return arg;
    };

    switch (ins.op) {
      case "LDI": {
        const r = reg(ins.args[0]);
        const v = number(ins.args[1]);
        registers[r] = v;
        changed.push(r);
        note = `Decode LDI → load ${v} into ${r}`;
        break;
      }
      case "ADD":
      case "SUB":
      case "MUL": {
        const dst = reg(ins.args[0]);
        const src = reg(ins.args[1]);
        const before = registers[dst];
        if (ins.op === "ADD") registers[dst] += registers[src];
        else if (ins.op === "SUB") registers[dst] -= registers[src];
        else registers[dst] *= registers[src];
        changed.push(dst);
        note = `Decode ${ins.op} → ${dst}: ${before} → ${registers[dst]}`;
        break;
      }
      case "INC":
      case "DEC": {
        const r = reg(ins.args[0]);
        const before = registers[r];
        registers[r] += ins.op === "INC" ? 1 : -1;
        changed.push(r);
        note = `Decode ${ins.op} → ${r}: ${before} → ${registers[r]}`;
        break;
      }
      case "JNZ": {
        const r = reg(ins.args[0]);
        const target = number(ins.args[1]);
        if (registers[r] !== 0) {
          nextPc = target;
          note = `Decode JNZ → ${r} is ${registers[r]} (not zero) → jump to instruction ${target}`;
        } else {
          note = `Decode JNZ → ${r} is zero → continue to instruction ${pc + 1}`;
        }
        break;
      }
      case "OUT": {
        const r = reg(ins.args[0]);
        output.push(registers[r]);
        note = `Decode OUT → print ${registers[r]}`;
        break;
      }
      case "HLT":
        halted = true;
        note = "Decode HLT → halt clock";
        break;
    }

    cycle++;
    snapshots.push({
      cycle,
      pc: nextPc,
      instructionIndex: pc,
      ir: ins.raw,
      registers: { ...registers },
      output: [...output],
      changed,
      note,
      halted,
    });
    if (halted) break;
    pc = nextPc;
  }
  return snapshots;
}

/** Multiply 5 × 4 × 3 × 2 × 1 in a loop — expected output: 120. */
export const FACTORIAL_PROGRAM = [
  "LDI A, 5      ; counter n",
  "LDI B, 1      ; accumulator",
  "MUL B, A      ; acc = acc × n   (address 2)",
  "DEC A         ; n = n − 1",
  "JNZ A, 2      ; if n ≠ 0 repeat",
  "OUT B         ; print result",
  "HLT",
];

export const COUNTDOWN_PROGRAM = [
  "LDI A, 3",
  "OUT A",
  "DEC A",
  "JNZ A, 1",
  "OUT A",
  "HLT",
];
