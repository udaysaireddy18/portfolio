/**
 * Data-structure playground logic: stack/queue operation traces plus the
 * classic bracket checker and infix → postfix → evaluate pipeline.
 * Pure and deterministic so the lab UI only has to animate these results.
 */

export interface StructureStep {
  action: string;
  items: number[];
  removed: number | null;
  error?: string;
}

export function simulateStack(ops: { type: "push" | "pop"; value?: number }[]): StructureStep[] {
  const stack: number[] = [];
  const steps: StructureStep[] = [];
  for (const op of ops) {
    if (op.type === "push") {
      const value = op.value ?? 0;
      stack.push(value);
      steps.push({ action: `push(${value})`, items: [...stack], removed: null });
    } else {
      const removed = stack.length ? (stack.pop() as number) : null;
      steps.push({
        action: "pop()",
        items: [...stack],
        removed,
        ...(removed === null ? { error: "Stack underflow — nothing to pop" } : {}),
      });
    }
  }
  return steps;
}

export function simulateQueue(ops: { type: "enqueue" | "dequeue"; value?: number }[]): StructureStep[] {
  const queue: number[] = [];
  const steps: StructureStep[] = [];
  for (const op of ops) {
    if (op.type === "enqueue") {
      const value = op.value ?? 0;
      queue.push(value);
      steps.push({ action: `enqueue(${value})`, items: [...queue], removed: null });
    } else {
      const removed = queue.length ? (queue.shift() as number) : null;
      steps.push({
        action: "dequeue()",
        items: [...queue],
        removed,
        ...(removed === null ? { error: "Queue underflow — nothing to dequeue" } : {}),
      });
    }
  }
  return steps;
}

/** Checks (), [] and {} balance. Returns the offending index or -1. */
export function balancedBrackets(expression: string): { balanced: boolean; badIndex: number } {
  const stack: { char: string; index: number }[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  for (let i = 0; i < expression.length; i++) {
    const ch = expression[i];
    if (ch === "(" || ch === "[" || ch === "{") stack.push({ char: ch, index: i });
    else if (ch === ")" || ch === "]" || ch === "}") {
      const top = stack.pop();
      if (!top || top.char !== pairs[ch]) return { balanced: false, badIndex: i };
    }
  }
  return stack.length === 0 ? { balanced: true, badIndex: -1 } : { balanced: false, badIndex: stack[stack.length - 1].index };
}

const PRECEDENCE: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };

export function infixToPostfix(expression: string): { tokens: string[]; steps: string[] } {
  const tokens: string[] = [];
  const steps: string[] = [];
  const ops: string[] = [];
  const raw = expression.replace(/\s+/g, "");
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (/\d/.test(ch)) {
      let num = ch;
      while (i + 1 < raw.length && /[\d.]/.test(raw[i + 1])) num += raw[++i];
      tokens.push(num);
      steps.push(`Read operand ${num} → output`);
    } else if (ch === "(") {
      ops.push(ch);
      steps.push("Push ( onto the operator stack");
    } else if (ch === ")") {
      while (ops.length && ops[ops.length - 1] !== "(") tokens.push(ops.pop() as string);
      ops.pop();
      steps.push("Pop operators until ( and discard it");
    } else if (ch in PRECEDENCE) {
      while (ops.length && ops[ops.length - 1] !== "(" && PRECEDENCE[ops[ops.length - 1]] >= PRECEDENCE[ch]) {
        tokens.push(ops.pop() as string);
      }
      ops.push(ch);
      steps.push(`Push ${ch} (higher precedence operators stay below)`);
    } else {
      throw new Error(`Unsupported character "${ch}"`);
    }
  }
  while (ops.length) {
    const op = ops.pop() as string;
    if (op !== "(") tokens.push(op);
  }
  steps.push(`Pop remaining operators → ${tokens.join(" ")}`);
  return { tokens, steps };
}

export function evaluatePostfix(tokens: string[]): { value: number; steps: string[] } {
  const stack: number[] = [];
  const steps: string[] = [];
  for (const token of tokens) {
    if (token in PRECEDENCE) {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) throw new Error("Invalid expression — not enough operands");
      const value = token === "+" ? a + b : token === "-" ? a - b : token === "*" ? a * b : a / b;
      stack.push(value);
      steps.push(`${a} ${token} ${b} = ${value} → push`);
    } else {
      const value = Number(token);
      if (!Number.isFinite(value)) throw new Error(`Invalid number "${token}"`);
      stack.push(value);
      steps.push(`Push ${value}`);
    }
  }
  if (stack.length !== 1) throw new Error("Invalid expression — leftover operands");
  return { value: stack[0], steps };
}
