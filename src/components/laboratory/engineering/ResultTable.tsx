import type { SqlResult } from "./useSql";
export function ResultTable({ r }: { r: SqlResult | null }) {
  if (!r) return null;
  if (r.error) return <p role="alert" className="tech text-[var(--bad)]">{r.error}</p>;
  if (!r.results?.length) return <p role="status" className="text-fg">Done. {r.changes ? `${r.changes} row${r.changes === 1 ? "" : "s"} changed.` : "No rows returned."}</p>;
  return <div className="space-y-6">{r.results.map((t, i) => <div key={i}><div className="scroll-x max-h-96 overflow-y-auto border border-line" tabIndex={0} role="region" aria-label="Query result"><table className="tech w-full text-left"><thead className="sticky top-0 bg-bg2 text-fg"><tr>{t.columns.map((c, j) => <th key={j} className="px-3 py-2 font-medium">{c}</th>)}</tr></thead><tbody>{t.rows.map((row, k) => <tr key={k} className="border-t border-line">{row.map((v, j) => <td key={j} className="whitespace-nowrap px-3 py-1.5">{v === null ? <span className="text-mute">null</span> : String(v)}</td>)}</tr>)}</tbody></table></div><p className="mt-2 text-sm text-mute">{t.total} row{t.total === 1 ? "" : "s"}{t.total > t.rows.length && `, first ${t.rows.length} shown`}{r.ms !== undefined && `, ${r.ms.toFixed(1)} ms`}</p></div>)}</div>;
}
