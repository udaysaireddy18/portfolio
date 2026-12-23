"use client";

import { useMemo, useState } from "react";
import { Grid3X3 } from "lucide-react";
import { toyAttention } from "@/lib/labs/attention";

const EXAMPLES = [
  ["The student built ShareX", "A small project focused on sharing academic files."],
  ["Who is Uday?", "Uday is a Computer Science student at Aditya University."],
  ["I write code to build worlds", "I use a camera to remember them."],
] as const;

export default function AttentionLab() {
  const [sentence, setSentence] = useState<string>(EXAMPLES[0][0]);
  const { tokens, weights } = useMemo(() => toyAttention(sentence || "", 16), [sentence]);
  const maxWeight = useMemo(() => weights.reduce((m, row) => Math.max(m, ...row), 0), [weights]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · transformers</p>
          <h4>Scaled dot-product self-attention, visualised</h4>
        </div>
        <span className="tag">
          <Grid3X3 size={12} aria-hidden="true" /> d = 16 toy vectors
        </span>
      </div>

      <div className="lab-form-row">
        <label className="lab-field lab-grow">
          <span className="mono-label">Sentence (up to 14 tokens)</span>
          <input className="input" value={sentence} onChange={(e) => setSentence(e.target.value)} maxLength={140} spellCheck={false} />
        </label>
      </div>
      <div className="chip-row" aria-label="Example sentences">
        {EXAMPLES.map(([ex]) => (
          <button type="button" key={ex} className="chip-btn" onClick={() => setSentence(ex)}>
            &ldquo;{ex}&rdquo;
          </button>
        ))}
      </div>

      {tokens.length > 0 ? (
        <div className="attn-layout">
          <div className="attn-matrix-wrap">
            <div className="attn-matrix" style={{ gridTemplateColumns: `88px repeat(${tokens.length}, minmax(44px, 1fr))` }} role="img" aria-label={`Attention weight matrix for ${tokens.length} tokens: ${tokens.join(", ")}`}>
              <span className="attn-corner mono-label">query ↓ key →</span>
              {tokens.map((t, i) => (
                <span className="attn-head mono-label" key={`col-${t}-${i}`} title={t}>{t}</span>
              ))}
              {tokens.map((rowToken, r) => (
                <div className="attn-row" key={`row-${rowToken}-${r}`} style={{ display: "contents" }}>
                  <span className="attn-row-label mono-label" title={rowToken}>{rowToken}</span>
                  {weights[r].map((w, c) => {
                    const intensity = maxWeight > 0 ? w / maxWeight : 0;
                    const cls = intensity > 0.62 ? "is-strong" : intensity > 0.3 ? "is-mid" : "";
                    return (
                      <span
                        className={`attn-cell ${cls}`}
                        key={`${r}-${c}`}
                        style={{ background: `rgba(99, 102, 241, ${(0.06 + intensity * 0.82).toFixed(3)})` }}
                        title={`“${rowToken}” attends to “${tokens[c]}” with weight ${w.toFixed(3)}`}
                      >
                        {w.toFixed(2).replace(/^0/, "")}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="lab-explain">
              Each row sums to 1: a token splits its attention across the tokens it can see. Brighter cells mean a larger share.
              Hover any cell to read the exact weight.
            </p>
          </div>

          <div className="attn-side">
            <div className="lab-readout">
              <span className="lab-step-badge mono-label">{tokens.length} tokens</span>
              <p>Tokens are lower-cased and split on punctuation, then capped at 14 — the same budget as one toy attention row.</p>
            </div>
            <div className="lab-result is-warn" role="note">
              <strong>Important:</strong> these query/key vectors are deterministic hashes of each token, not learned embeddings.
              The maths — dot product, scale by √d, softmax over keys — is real attention applied to tokens, but it carries no
              language understanding and is not a language model.
            </div>
            <p className="lab-explain">
              <strong>The formula:</strong> Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V. Real transformers learn Q, K and V with
              weights trained on huge text corpora, stack many heads, and add causal masks so a token never sees the future.
            </p>
          </div>
        </div>
      ) : (
        <p className="gallery-empty">Type a few words to see the attention matrix.</p>
      )}
    </div>
  );
}
