"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { buildKnowledgeBase } from "@/lib/ai/knowledge";
import { retrieveLexical, tokenize } from "@/lib/ai/retrieve";

const EXAMPLES = [
  "Who is Uday?",
  "Explain ShareX.",
  "What programming languages does he know?",
  "Where did he study B.Tech?",
  "Show his photography.",
  "What is he currently learning?",
];

export default function SemanticSearchLab() {
  const [query, setQuery] = useState("Who is Uday?");
  const docs = useMemo(() => buildKnowledgeBase(), []);
  const results = useMemo(() => retrieveLexical(query, 5, docs), [query, docs]);
  const terms = useMemo(() => [...new Set(tokenize(query))], [query]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · semantic &amp; lexical search</p>
          <h4>How UDAY.AI finds the right source document</h4>
        </div>
        <span className="tag">
          <Search size={12} aria-hidden="true" /> {docs.length} approved documents
        </span>
      </div>

      <div className="lab-form-row">
        <label className="lab-field lab-grow">
          <span className="mono-label">Query the approved knowledge base</span>
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ask a question…" />
        </label>
      </div>
      <div className="chip-row" aria-label="Example queries">
        {EXAMPLES.map((ex) => (
          <button type="button" key={ex} className="chip-btn" onClick={() => setQuery(ex)}>
            {ex}
          </button>
        ))}
      </div>

      {terms.length > 0 && (
        <p className="search-terms">
          <span className="mono-label">Query terms after stop-word removal &amp; normalisation:</span>{" "}
          {terms.map((t) => (
            <code className="ds-token" key={t}>{t}</code>
          ))}
        </p>
      )}

      {results.length === 0 ? (
        <div className="lab-result is-warn" role="status">
          <p>
            <strong>No approved document matched.</strong> The assistant does not guess in this case — with no context it says it
            doesn&apos;t know instead of inventing an answer.
          </p>
        </div>
      ) : (
        <ol className="search-results">
          {results.map((r, i) => (
            <li key={r.id} className="search-result">
              <div className="search-result-head">
                <span className="lab-step-num mono-label">{String(i + 1).padStart(2, "0")}</span>
                <strong>{r.title}</strong>
                <span className="tag">{r.kind}</span>
              </div>
              <p>{r.text.length > 260 ? `${r.text.slice(0, 260)}…` : r.text}</p>
              <div className="search-result-foot">
                <span className="mono-label">Score {r.score.toFixed(2)}</span>
                <Link href={r.href} className="inline-link">
                  Open source section <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="search-pipeline" aria-label="Retrieval pipeline">
        {[
          ["1", "Approved knowledge base", `${docs.length} documents built from the same config that renders the site.`],
          ["2", "Tokenise & normalise", "Lower-case, strip stop-words, stem simple plurals, plus Telugu/Hindi hints."],
          ["3", "Rank", "Lexical scoring over terms and tags, with a boost for featured, canonical documents."],
          ["4", "Ground", "The answer is composed only from the retrieved text — or it says it doesn't know."],
        ].map(([num, title, text]) => (
          <div className="search-pipeline-step" key={num}>
            <span className="mono-label">{num}</span>
            <strong>{title}</strong>
            <small>{text}</small>
          </div>
        ))}
      </div>
      <p className="lab-explain">
        <strong>Lexical vs vector:</strong> the lab shows the always-available lexical retriever. When a Supabase project and an
        OpenAI key are configured with <code>AI_RETRIEVAL_MODE=vector</code>, UDAY.AI instead embeds the question and calls the{" "}
        <code>match_ai_document_chunks</code> pgvector function — with the same honest fallback if that fails.
      </p>
    </div>
  );
}
