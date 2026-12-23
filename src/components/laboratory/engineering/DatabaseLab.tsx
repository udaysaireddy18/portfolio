"use client";
import { useEffect, useState } from "react";
import { Button, Field, Select, Tabs } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ResultTable } from "./ResultTable";
import { useSql, type SqlResult } from "./useSql";
type Tab = "sql" | "schema" | "joins" | "normal" | "tx";
type Sql = ReturnType<typeof useSql>;
const examples = [
  { id: "a", name: "Average marks by course", sql: "SELECT c.title, COUNT(*) AS students, ROUND(AVG(e.marks), 1) AS average\nFROM courses c\nJOIN enrolments e ON e.course_id = c.id\nGROUP BY c.id\nORDER BY average DESC;" },
  { id: "b", name: "Courses nobody takes", sql: "SELECT title\nFROM courses\nWHERE id NOT IN (SELECT course_id FROM enrolments);" },
  { id: "c", name: "Rank within a course", sql: "SELECT c.title, s.name, e.marks,\n  RANK() OVER (PARTITION BY c.id ORDER BY e.marks DESC) AS place\nFROM enrolments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.id = e.course_id;" },
  { id: "d", name: "Break a constraint on purpose", sql: "INSERT INTO enrolments VALUES (1, 5, 140);" },
  { id: "e", name: "How a query is planned", sql: "EXPLAIN QUERY PLAN\nSELECT * FROM students WHERE id = 3;" },
];
export default function DatabaseLab() {
  const [t, set] = useState<Tab>("sql"), db = useSql();
  return <div><Tabs label="Section" value={t} onChange={set} tabs={[{ id: "sql", name: "SQL editor" }, { id: "schema", name: "Relationships" }, { id: "joins", name: "Joins" }, { id: "normal", name: "Normal forms" }, { id: "tx", name: "Transactions" }]} />
    {!db.ready ? <p className="p-8 text-mute" role="status">Starting the database engine</p> : t === "sql" ? <Editor db={db} /> : t === "schema" ? <Schema /> : t === "joins" ? <Joins db={db} /> : t === "normal" ? <Normal /> : <Transactions db={db} />}</div>;
}
function Editor({ db }: { db: Sql }) {
  const [ex, setEx] = useState("a"), [sql, setSql] = useState(examples[0].sql), [r, setR] = useState<SqlResult | null>(null), [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); setR(await db.run(sql)); setBusy(false); };
  return (
    <div className="grid lg:grid-cols-[1fr_17rem]">
      <div className="min-w-0 space-y-5 border-line p-4 sm:p-6 lg:border-r">
        <Select label="Start from an example" value={ex} options={examples} onChange={(id) => { setEx(id); setSql(examples.find((x) => x.id === id)!.sql); setR(null); }} />
        <Field label="Your SQL" hint="Ctrl or Command with Enter runs it">{(f) => <textarea {...f} rows={8} className="field tech leading-6" spellCheck={false} value={sql} maxLength={6000} onChange={(e) => setSql(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void go(); } }} />}</Field>
        <div className="flex gap-2"><Button solid disabled={busy || !sql.trim()} onClick={go}>{busy ? "Running" : "Run query"}</Button><Button onClick={async () => { await db.reset(); setR(null); }}>Restore data</Button></div>
        <ResultTable r={r} />
      </div>
      <div className="p-4 sm:p-6"><h3 className="mb-4 text-base">Tables</h3><div className="space-y-4">{Object.entries(db.schema).map(([n, c]) => <details key={n} open={n === "students"}><summary className="tech cursor-pointer py-1 text-fg">{n}</summary><ul className="tech pl-4">{c.map((x) => <li key={x.name} className="flex justify-between gap-2"><span>{x.name}</span><span className="text-mute">{x.pk ? "key" : x.type.toLowerCase()}</span></li>)}</ul></details>)}</div></div>
    </div>
  );
}
const er = [{ n: "departments", x: 20, y: 40, f: ["id", "name"] }, { n: "students", x: 260, y: 40, f: ["id", "name", "department_id", "year"] }, { n: "enrolments", x: 510, y: 130, f: ["student_id", "course_id", "marks"] }, { n: "courses", x: 260, y: 270, f: ["id", "title", "credits"] }];
const rel = [["departments", "students", "One department has many students. A student may have none."], ["students", "enrolments", "One student has many enrolments."], ["courses", "enrolments", "One course has many enrolments."]] as const;
function Schema() {
  const [on, setOn] = useState(0), at = (n: string) => er.find((x) => x.n === n)!;
  return (
    <div className="p-4 sm:p-6"><svg viewBox="0 0 700 410" className="w-full" role="img" aria-label="Entity relationship diagram">
      {rel.map(([a, b], i) => { const p = at(a), q = at(b), x1 = p.x + 170, y1 = p.y + 40, x2 = q.x, y2 = q.y + 40, m = (x1 + x2) / 2; return <g key={a} stroke={i === on ? "var(--accent)" : "var(--mute)"} strokeWidth={i === on ? 2.5 : 1.2} fill="none"><path d={`M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} /><path d={`M${x2 - 12} ${y2} L${x2} ${y2 - 8} M${x2 - 12} ${y2} L${x2} ${y2 + 8} M${x1 + 7} ${y1 - 7} V${y1 + 7}`} /></g>; })}
      {er.map((t) => { const hot = rel[on].includes(t.n as never); return <g key={t.n} transform={`translate(${t.x},${t.y})`}><rect width="170" height={34 + t.f.length * 22} fill="var(--bg)" stroke={hot ? "var(--accent)" : "var(--line)"} /><text x="12" y="23" fontSize="15" fill="var(--fg)" fontFamily="var(--font-display)" fontWeight="600">{t.n}</text>{t.f.map((f, i) => <text key={f} x="12" y={48 + i * 22} fontSize="13" fill={f.endsWith("id") ? "var(--accent)" : "var(--fg2)"} fontFamily="var(--font-mono)">{f}</text>)}</g>; })}</svg>
      <ul className="grid gap-2 sm:grid-cols-3">{rel.map(([a, b, d], i) => <li key={a}><button type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={cn("h-full w-full border p-4 text-left text-[0.9375rem]", on === i ? "border-fg text-fg" : "border-line")}><span className="tech mb-1 block text-accent">{a} → {b}</span>{d}</button></li>)}</ul>
      <p className="mt-6 max-w-2xl">Students and courses have a many-to-many relationship. The enrolments table turns it into two one-to-many relationships, and gives the marks somewhere to live.</p></div>
  );
}
const joinText = { INNER: "Only students whose department exists.", LEFT: "Every student. Student D has no department, so the right side is null.", RIGHT: "Every department. Mechanical has no students, so the left side is null.", "FULL OUTER": "Everything from both sides, matched where possible." };
type J = keyof typeof joinText;
function Joins({ db }: { db: Sql }) {
  const [j, setJ] = useState<J>("LEFT"), [r, setR] = useState<SqlResult | null>(null), sql = `SELECT s.name AS student, d.name AS department\nFROM students s\n${j} JOIN departments d ON d.id = s.department_id;`;
  useEffect(() => { let live = true; void db.run(sql).then((x) => { if (live) setR(x); }); return () => { live = false; }; }, [sql]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-8 p-4 sm:p-6 lg:grid-cols-2"><div><div className="flex flex-wrap gap-2">{(Object.keys(joinText) as J[]).map((k) => <Button key={k} sm aria-pressed={j === k} onClick={() => setJ(k)}>{k}</Button>)}</div>
      <svg viewBox="0 0 320 180" className="my-6 w-full max-w-sm" role="img" aria-label={`${j} join`}><defs><clipPath id="jl"><circle cx="125" cy="90" r="70" /></clipPath></defs><circle cx="125" cy="90" r="70" fill={j === "LEFT" || j === "FULL OUTER" ? "var(--fg2)" : "transparent"} stroke="var(--fg)" /><circle cx="200" cy="90" r="70" fill={j === "RIGHT" || j === "FULL OUTER" ? "var(--fg2)" : "transparent"} stroke="var(--fg)" /><circle cx="200" cy="90" r="70" fill="var(--accent)" clipPath="url(#jl)" /><text x="78" y="95" fontSize="13" textAnchor="middle" fill={j === "LEFT" || j === "FULL OUTER" ? "var(--bg)" : "var(--fg)"}>students</text><text x="235" y="95" fontSize="13" textAnchor="middle" fill={j === "RIGHT" || j === "FULL OUTER" ? "var(--bg)" : "var(--fg)"}>depts</text></svg>
      <p className="text-fg">{joinText[j]}</p><pre className="tech scroll-x mt-4 border border-line bg-bg p-4">{sql}</pre></div><ResultTable r={r} /></div>
  );
}
type NF = { title: string; body: string; tables: { name: string; cols: string[]; keys: string[]; rows: string[][] }[] };
const forms: NF[] = [
  { title: "Unnormalized", body: "Several values share one cell. You cannot search, count or constrain what is inside it.", tables: [{ name: "orders", cols: ["order", "customer", "city", "items"], keys: ["order"], rows: [["1", "Customer A", "Kakinada", "Pen 10, Book 60"], ["2", "Customer B", "Rajahmundry", "Pen 10"]] }] },
  { title: "First normal form", body: "One value per cell. But the customer now repeats on every line, and the price of a pen depends on the item alone.", tables: [{ name: "order_lines", cols: ["order", "item", "price", "customer", "city"], keys: ["order", "item"], rows: [["1", "Pen", "10", "Customer A", "Kakinada"], ["1", "Book", "60", "Customer A", "Kakinada"], ["2", "Pen", "10", "Customer B", "Rajahmundry"]] }] },
  { title: "Second normal form", body: "Every column depends on the whole key. Prices move to items, customers move to orders. City still depends on the customer, not on the order.", tables: [{ name: "order_lines", cols: ["order", "item"], keys: ["order", "item"], rows: [["1", "Pen"], ["1", "Book"], ["2", "Pen"]] }, { name: "items", cols: ["item", "price"], keys: ["item"], rows: [["Pen", "10"], ["Book", "60"]] }, { name: "orders", cols: ["order", "customer", "city"], keys: ["order"], rows: [["1", "Customer A", "Kakinada"], ["2", "Customer B", "Rajahmundry"]] }] },
  { title: "Third normal form", body: "Every column depends on the key and nothing but the key. Each fact is now stored once, so it can only be changed in one place.", tables: [{ name: "order_lines", cols: ["order", "item"], keys: ["order", "item"], rows: [["1", "Pen"], ["1", "Book"], ["2", "Pen"]] }, { name: "items", cols: ["item", "price"], keys: ["item"], rows: [["Pen", "10"], ["Book", "60"]] }, { name: "orders", cols: ["order", "customer"], keys: ["order"], rows: [["1", "Customer A"], ["2", "Customer B"]] }, { name: "customers", cols: ["customer", "city"], keys: ["customer"], rows: [["Customer A", "Kakinada"], ["Customer B", "Rajahmundry"]] }] },
];
function Normal() {
  const [i, set] = useState(0), f = forms[i];
  return <div className="p-4 sm:p-6"><div className="flex flex-wrap items-center gap-2"><Button disabled={i === 0} onClick={() => set(i - 1)}>Back</Button><Button solid disabled={i === 3} onClick={() => set(i + 1)}>Next step</Button><h3 className="ml-3 text-xl">{f.title}</h3></div><p className="my-6 max-w-2xl text-fg" aria-live="polite">{f.body}</p><div className="grid items-start gap-6 md:grid-cols-2">{f.tables.map((t) => <div key={i + t.name} className="scroll-x border border-line"><p className="tech bg-bg2 px-3 py-2 text-fg">{t.name}</p><table className="tech w-full text-left"><thead><tr>{t.cols.map((c) => <th key={c} className={cn("px-3 py-1.5 font-normal", t.keys.includes(c) ? "text-accent" : "text-mute")}>{c}{t.keys.includes(c) && <span className="sr-only"> (key)</span>}</th>)}</tr></thead><tbody>{t.rows.map((r, k) => <tr key={k} className="border-t border-line">{r.map((v, m) => <td key={m} className="px-3 py-1.5">{v}</td>)}</tr>)}</tbody></table></div>)}</div><p className="mt-5 text-sm text-mute">Key columns are highlighted.</p></div>;
}
function Transactions({ db }: { db: Sql }) {
  const [log, setLog] = useState<string[]>([]), [open, setOpen] = useState(false), [r, setR] = useState<SqlResult | null>(null), [amt, setAmt] = useState("150");
  const refresh = async () => setR(await db.run("SELECT owner, balance FROM accounts;"));
  useEffect(() => { void refresh(); return () => { void db.run("ROLLBACK;"); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async (sql: string) => { const x = await db.run(sql); setLog((l) => [...l, x.error ? `${sql}\n  error: ${x.error}` : sql].slice(-9)); await refresh(); return !x.error; };
  const n = Math.max(1, Math.min(9999, Math.round(Number(amt)) || 1));
  return (
    <div className="grid gap-8 p-4 sm:p-6 lg:grid-cols-2"><div className="space-y-5"><p>Move money from A to B in two steps. If something fails between them, rolling back leaves no trace. Try to move more than A has.</p>
      <div className="w-32"><Field label="Amount">{(f) => <input {...f} type="number" className="field" value={amt} onChange={(e) => setAmt(e.target.value)} />}</Field></div>
      <div className="flex flex-wrap gap-2"><Button solid disabled={open} onClick={async () => { if (await go("BEGIN;")) setOpen(true); }}>Begin</Button><Button disabled={!open} onClick={() => go(`UPDATE accounts SET balance = balance - ${n} WHERE id = 1;`)}>Take from A</Button><Button disabled={!open} onClick={() => go(`UPDATE accounts SET balance = balance + ${n} WHERE id = 2;`)}>Give to B</Button><Button disabled={!open} onClick={async () => { if (await go("COMMIT;")) setOpen(false); }}>Commit</Button><Button disabled={!open} onClick={async () => { if (await go("ROLLBACK;")) setOpen(false); }}>Roll back</Button></div>
      <p role="status" className="text-fg">{open ? "A transaction is open. Changes are not permanent yet." : "No transaction is open."}</p>
      <div className="scroll-x"><table className="w-full text-left text-[0.9375rem]"><tbody>{[["Atomic", "All of the steps happen, or none."], ["Consistent", "Rules such as balance ≥ 0 hold before and after."], ["Isolated", "Others do not see half-finished work."], ["Durable", "Once committed, it survives a crash. Not here: this database lives in memory."]].map(([a, b]) => <tr key={a} className="border-t border-line"><th className="py-2 pr-4 font-medium text-fg">{a}</th><td>{b}</td></tr>)}</tbody></table></div></div>
      <div className="space-y-5"><ResultTable r={r} /><pre className="tech min-h-40 whitespace-pre-wrap border border-line bg-bg p-4" role="log">{log.join("\n") || "Statements appear here."}</pre></div></div>
  );
}
