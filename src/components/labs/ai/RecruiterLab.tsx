"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, ShieldCheck } from "lucide-react";
import { RECRUITER_FOCUSES, composeRecruiterBrief, type RecruiterFocus } from "@/lib/labs/recruiter";

export default function RecruiterLab() {
  const [focus, setFocus] = useState<RecruiterFocus>("internship");
  const brief = useMemo(() => composeRecruiterBrief(focus), [focus]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · recruiter assistant</p>
          <h4>A role-focused brief built from verified facts only</h4>
        </div>
        <span className="tag">
          <BriefcaseBusiness size={12} aria-hidden="true" /> Deterministic · no model call
        </span>
      </div>

      <div className="recruiter-tabs" role="group" aria-label="Role focus">
        {RECRUITER_FOCUSES.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`recruiter-tab ${focus === f.id ? "is-active" : ""}`}
            aria-pressed={focus === f.id}
            onClick={() => setFocus(f.id)}
          >
            <strong>{f.label}</strong>
            <small>{f.description}</small>
          </button>
        ))}
      </div>

      <article className="recruiter-brief" aria-live="polite">
        <p className="eyebrow">Brief · {RECRUITER_FOCUSES.find((f) => f.id === focus)?.label}</p>
        <h5>{brief.headline}</h5>
        <p className="recruiter-summary">{brief.summary}</p>

        <div className="recruiter-evidence">
          {brief.evidence.map((e) => (
            <div className="recruiter-evidence-row" key={e.label}>
              <div>
                <strong>{e.label}</strong>
                <p>{e.text}</p>
              </div>
              <Link href={e.href} className="inline-link">
                Open <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div className="recruiter-gaps">
          <p className="mono-label">
            <ShieldCheck size={13} aria-hidden="true" /> What is intentionally not claimed
          </p>
          <ul className="bullet-list">
            {brief.gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </article>

      <p className="lab-explain">
        <strong>How it works:</strong> the recruiter assistant is a transparent template over the same approved configuration
        that powers the visible portfolio. It has no model call, no hidden scoring and no invented proficiency levels — its
        value is in reorganising verified facts for a reader&apos;s focus and stating the gaps openly. For free-form questions,
        use UDAY.AI instead.
      </p>
    </div>
  );
}
