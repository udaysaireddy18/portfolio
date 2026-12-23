"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Calculator, Layers } from "lucide-react";
import {
  balancedBrackets,
  evaluatePostfix,
  infixToPostfix,
  simulateQueue,
  simulateStack,
  type StructureStep,
} from "@/lib/labs/structures";

type Mode = "stack" | "queue";

export default function DataStructuresLab() {
  const [mode, setMode] = useState<Mode>("stack");
  const [items, setItems] = useState<number[]>([12, 7, 25, 3]);
  const [value, setValue] = useState(42);
  const [log, setLog] = useState<StructureStep[]>([
    { action: "stack initialized", items: [12, 7, 25, 3], removed: null },
  ]);

  const push = () => {
    const v = Number.isFinite(value) ? Math.trunc(value) : 0;
    setLog((prev) => [...prev, ...simulateStack([{ type: "push", value: v }]).map((s) => ({ ...s }))].slice(-8));
    setItems((prev) => [...prev, v]);
    setValue((n) => n + 5);
  };
  const pop = () => {
    const step = simulateStack([{ type: "pop" }])[0];
    setLog((prev) => [
      ...prev,
      { ...step, action: "stack.pop()" },
    ].slice(-8));
    setItems((prev) => prev.slice(0, -1));
  };
  const enqueue = () => {
    const v = Number.isFinite(value) ? Math.trunc(value) : 0;
    setLog((prev) => [...prev, ...simulateQueue([{ type: "enqueue", value: v }])].slice(-8));
    setItems((prev) => [...prev, v]);
    setValue((n) => n + 5);
  };
  const dequeue = () => {
    const step = simulateQueue([{ type: "dequeue" }])[0];
    setLog((prev) => [...prev, { ...step, action: "queue.dequeue()" }].slice(-8));
    setItems((prev) => prev.slice(1));
  };
  const switchMode = (next: Mode) => {
    setMode(next);
    setItems(next === "stack" ? [12, 7, 25, 3] : [4, 18, 9, 31]);
    setLog([
      {
        action: next === "stack" ? "stack reset — push and pop from the top" : "queue reset — enqueue at the back, dequeue from the front",
        items: next === "stack" ? [12, 7, 25, 3] : [4, 18, 9, 31],
        removed: null,
      },
    ]);
  };

  return (
    <div className="lab-stack">
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Data structures · stack &amp; queue</p>
            <h4>LIFO vs FIFO, one operation at a time</h4>
          </div>
          <div className="ds-tabs" role="group" aria-label="Data structure">
            <button type="button" className={`chip-btn ${mode === "stack" ? "is-active" : ""}`} onClick={() => switchMode("stack")}>
              Stack
            </button>
            <button type="button" className={`chip-btn ${mode === "queue" ? "is-active" : ""}`} onClick={() => switchMode("queue")}>
              Queue
            </button>
          </div>
        </div>

        <div className="ds-stage">
          <div className="ds-visual" role="img" aria-label={`${mode} containing [${items.join(", ")}] from ${mode === "stack" ? "bottom to top" : "front to back"}`}>
            {mode === "stack" ? (
              <div className="ds-stack">
                {items.length === 0 && <span className="ds-empty mono-label">empty</span>}
                {[...items].reverse().map((v, i) => (
                  <span className={`ds-cell ${i === 0 ? "is-top" : ""}`} key={`${v}-${items.length - i}`}>
                    {v}
                    {i === 0 && <small className="mono-label">top</small>}
                  </span>
                ))}
              </div>
            ) : (
              <div className="ds-queue">
                {items.length === 0 && <span className="ds-empty mono-label">empty</span>}
                {items.map((v, i) => (
                  <span className={`ds-cell ${i === 0 ? "is-top" : ""} ${i === items.length - 1 ? "is-back" : ""}`} key={`${v}-${i}`}>
                    {v}
                    {i === 0 && <small className="mono-label">front</small>}
                    {i === items.length - 1 && items.length > 1 && <small className="mono-label">back</small>}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="ds-ops">
            <label className="lab-field">
              <span className="mono-label">Value</span>
              <input
                className="input lab-input-sm"
                type="number"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                aria-label="Value to add"
              />
            </label>
            <div className="ds-op-buttons">
              {mode === "stack" ? (
                <>
                  <button type="button" className="btn btn-accent btn-sm" onClick={push}>
                    <ArrowDownToLine size={14} aria-hidden="true" /> Push
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={pop} disabled={items.length === 0}>
                    <ArrowUpFromLine size={14} aria-hidden="true" /> Pop
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-accent btn-sm" onClick={enqueue}>
                    <ArrowDownToLine size={14} aria-hidden="true" /> Enqueue
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={dequeue} disabled={items.length === 0}>
                    <ArrowUpFromLine size={14} aria-hidden="true" /> Dequeue
                  </button>
                </>
              )}
            </div>
            <p className="lab-explain">
              {mode === "stack"
                ? "A stack is last-in, first-out: push and pop both touch the same end. Every operation is O(1)."
                : "A queue is first-in, first-out: elements join at the back and leave from the front. Every operation here is O(1)."}
            </p>
          </div>
        </div>

        <div className="ds-log" aria-live="polite">
          {log.map((entry, i) => (
            <div className={`ds-log-row ${entry.error ? "is-error" : ""}`} key={`${entry.action}-${i}`}>
              <span className="mono-label">{String(i + 1).padStart(2, "0")}</span>
              <code>{entry.action}</code>
              <span>
                {entry.error
                  ? entry.error
                  : `→ [${entry.items.join(", ")}]${entry.removed !== null ? ` · returned ${entry.removed}` : ""}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ExpressionLab />
    </div>
  );
}

function ExpressionLab() {
  const [expression, setExpression] = useState("(3 + 4) * 2 - 10 / 5");
  const result = useMemo(() => {
    try {
      const { tokens, steps } = infixToPostfix(expression);
      const evaluated = evaluatePostfix(tokens);
      return {
        error: null as string | null,
        tokens,
        steps,
        value: evaluated.value,
        evalSteps: evaluated.steps,
        brackets: balancedBrackets(expression),
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "Could not parse expression",
        tokens: [] as string[],
        steps: [] as string[],
        value: null as number | null,
        evalSteps: [] as string[],
        brackets: { balanced: false, badIndex: -1 },
      };
    }
  }, [expression]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Data structures · stacks in action</p>
          <h4>Infix → postfix → evaluate</h4>
        </div>
        <span className="tag">
          <Layers size={12} aria-hidden="true" /> Shunting-yard
        </span>
      </div>

      <div className="lab-form-row">
        <label className="lab-field lab-grow">
          <span className="mono-label">Expression (numbers, + − * / and parentheses)</span>
          <input
            className="input"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            spellCheck={false}
            placeholder="(3 + 4) * 2"
          />
        </label>
      </div>

      <div className="ds-brackets">
        <span className={`status-pill ${result.brackets.balanced ? "is-completed" : "is-concept"}`}>
          {result.brackets.balanced ? "Brackets balanced" : `Bracket mismatch at character ${result.brackets.badIndex + 1}`}
        </span>
        {result.error ? (
          <span className="lab-error" role="alert">{result.error}</span>
        ) : (
          <span className="ds-token-row" aria-label="Postfix tokens">
            {result.tokens.map((t, i) => (
              <code className={`ds-token ${t in { "+": 1, "-": 1, "*": 1, "/": 1 } ? "is-op" : ""}`} key={`${t}-${i}`}>{t}</code>
            ))}
          </span>
        )}
      </div>

      {!result.error && (
        <>
          <div className="ds-result">
            <Calculator size={16} aria-hidden="true" />
            <span>
              Postfix result: <strong>{result.value}</strong>
            </span>
            <span className="mono-label">The operator stack emptied left-to-right, so precedence and parentheses were respected.</span>
          </div>
          <details className="lab-details">
            <summary>Show the operator-stack steps ({result.steps.length})</summary>
            <ol className="lab-step-list">
              {result.steps.map((s, i) => (
                <li key={`${s}-${i}`}>{s}</li>
              ))}
            </ol>
          </details>
        </>
      )}
      <p className="lab-explain">
        <strong>Why a stack?</strong> When an operator arrives you may need to pause it until a higher-precedence operator has been
        applied. That “last one waiting goes first” order is exactly a stack.
      </p>
    </div>
  );
}
