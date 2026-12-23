"use client";

import { useMemo, useState } from "react";
import { Database, Table2 } from "lucide-react";
import { DEMO_QUERIES, NORMAL_FORMS, demoTables, runDemoQuery, type DemoQueryId } from "@/lib/labs/database";

export default function DatabaseLab() {
  const [queryId, setQueryId] = useState<DemoQueryId>("join");
  const query = DEMO_QUERIES.find((q) => q.id === queryId) ?? DEMO_QUERIES[0];
  const result = useMemo(() => runDemoQuery(queryId), [queryId]);

  const tables = [demoTables.students, demoTables.courses, demoTables.enrollments];

  return (
    <div className="lab-stack">
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Database systems · relational queries</p>
            <h4>What SQL actually does to rows</h4>
          </div>
          <span className="tag">
            <Database size={12} aria-hidden="true" /> Synthetic teaching data
          </span>
        </div>

        <div className="db-lab-layout">
          <div className="db-lab-left">
            <div className="db-tabs" role="group" aria-label="Demo query">
              {DEMO_QUERIES.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`db-query-btn ${queryId === q.id ? "is-active" : ""}`}
                  aria-pressed={queryId === q.id}
                  onClick={() => setQueryId(q.id)}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <pre className="db-sql" aria-label="SQL query"><code>{query.sql}</code></pre>
            <p className="lab-explain"><strong>Idea:</strong> {query.idea}</p>

            <details className="lab-details">
              <summary>Show the three base tables</summary>
              <div className="db-base-tables">
                {tables.map((t) => (
                  <div key={t.name}>
                    <p className="mono-label">{t.name}</p>
                    <div className="lab-table-wrap">
                      <table className="lab-table lab-table-sm">
                        <thead>
                          <tr>
                            {t.columns.map((c) => (
                              <th key={c}>{c}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.rows.map((r, i) => (
                            <tr key={i}>
                              {r.map((cell, j) => (
                                <td key={j}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          </div>

          <div className="db-lab-right">
            <div className="db-result-head">
              <span className="mono-label">
                <Table2 size={13} aria-hidden="true" /> Result
              </span>
              <span className="mono-label">{result.rows.length} row{result.rows.length === 1 ? "" : "s"}</span>
            </div>
            <div className="lab-table-wrap db-result-table">
              <table className="lab-table">
                <thead>
                  <tr>
                    {result.columns.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="lab-explain" aria-live="polite">{result.note}</p>
          </div>
        </div>
      </div>

      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Database systems · normalisation</p>
            <h4>Why split a table into relations?</h4>
          </div>
        </div>
        <div className="nf-grid">
          {NORMAL_FORMS.map((nf) => (
            <article className="nf-card" key={nf.form}>
              <span className="tag tag-accent">{nf.form}</span>
              <p>{nf.rule}</p>
              <small>{nf.example}</small>
            </article>
          ))}
        </div>
        <p className="lab-explain">
          Normalisation removes redundancy and update anomalies. The cost is that reading a complete picture back needs joins —
          which is exactly what the query runner above is doing over the <code>students</code>, <code>courses</code> and{" "}
          <code>enrollments</code> relations.
        </p>
      </div>
    </div>
  );
}
