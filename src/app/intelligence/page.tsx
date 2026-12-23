import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Brain,
  Check,
  Database,
  FileText,
  FlaskConical,
  Layers,
  Lock,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import { dimensionById } from "@/config/portfolio";
import { buildKnowledgeBase, suggestedPrompts } from "@/lib/ai/knowledge";

export const metadata: Metadata = {
  title: "Intelligence — A conversation with the work",
  description:
    "Meet UDAY.AI, the grounded portfolio assistant: its retrieval pipeline, how it stays honest without a model key, and the AI laboratory where neural networks, classical ML, attention and semantic search run in the browser.",
  alternates: { canonical: "/intelligence" },
};

const dim = dimensionById.intelligence;
const docCount = buildKnowledgeBase().length;

const PIPELINE = [
  {
    icon: FileText,
    step: "01",
    title: "Approved knowledge base",
    body: `${docCount} documents built from the same configuration that renders this portfolio — profile, education, skills, certification, projects, dimensions and contact details. Nothing outside these approved facts is available to retrieve.`,
  },
  {
    icon: Layers,
    step: "02",
    title: "Chunk & index",
    body: "The base is split into retrievable documents. The default lexical index scores query terms against text and tags; the optional vector path stores embeddings in Supabase pgvector for similarity search.",
  },
  {
    icon: Search,
    step: "03",
    title: "Retrieve",
    body: "Your question is normalised and tokenised, then the best-matching passages are selected. If nothing matches, the assistant is told there is no context — so it says it does not know instead of guessing.",
  },
  {
    icon: Bot,
    step: "04",
    title: "Ground & generate",
    body: "With a provider key configured, only the retrieved passages are passed to the model with instructions to stay within them. Without a key, a deterministic local guide composes the answer from the same passages and labels itself.",
  },
  {
    icon: Network,
    step: "05",
    title: "Stream the response",
    body: "Answers stream back as newline-delimited events (metadata, deltas, done) and cite the source sections they came from. The request is rate-limited and conversations are never stored by this site.",
  },
] as const;

const AI_LABS = [
  { id: "neural-network", label: "Neural network playground", detail: "Train a 2-layer tanh network on XOR, circles, spirals or a linear set and watch the decision boundary form." },
  { id: "classical-ml", label: "Classical machine learning", detail: "Gradient-descent linear regression, k-means++ clustering and click-to-query k-nearest neighbours." },
  { id: "attention", label: "Transformer attention", detail: "A scaled dot-product self-attention matrix over toy vectors — real softmax maths, clearly not an LLM." },
  { id: "retrieval", label: "Semantic & lexical search", detail: "The exact retrieval pipeline UDAY.AI uses, opened up so you can inspect scores and query terms." },
  { id: "recruiter", label: "Recruiter assistant", detail: "A deterministic, role-focused brief composed from verified facts only — with its gaps stated." },
  { id: "vision", label: "Computer vision (optional)", detail: "On-device hand landmark detection via MediaPipe, loaded only when you start it. No frames leave your browser." },
] as const;

export default function IntelligencePage() {
  return (
    <>
      <section className="dim-hero" aria-labelledby="intelligence-title">
        <div className="site-container dim-hero-grid">
          <div className="dim-hero-copy">
            <p className="eyebrow">Dimension {dim.number} · Intelligence</p>
            <h1 className="dim-hero-title" id="intelligence-title">
              A conversation <br />
              <span className="serif-italic">with the work.</span>
            </h1>
            <p className="dim-hero-lead">
              I use AI to prototype ideas, draft content and explore code. I check the output before using it. Try asking UDAY.AI about ShareX or my internship to see how it finds answers in this portfolio.
            </p>
            <div className="dim-hero-actions">
              <AskUdayButton prompt="Who is Uday?" className="btn btn-primary">
                <Sparkles size={15} aria-hidden="true" /> Ask UDAY.AI
              </AskUdayButton>
              <Link href="/labs?tab=ai" className="btn btn-ghost">
                <FlaskConical size={15} aria-hidden="true" /> Open the AI labs
              </Link>
                <a href="#architecture" className="btn btn-ghost">
                How it works <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Knowledge base</dt>
                <dd>{docCount} approved documents · no web browsing</dd>
              </div>
              <div>
                <dt className="mono-label">Languages</dt>
                <dd>English · తెలుగు · हिन्दी prompt support</dd>
              </div>
              <div>
                <dt className="mono-label">Fallback</dt>
                <dd>Local retrieval guide when no AI key is set</dd>
              </div>
            </dl>
          </div>
          <div className="dim-hero-visual">
            <div className="dim-hero-core">
              <LazyCore
                variant="intelligence"
                showRings
                showParticles
                interactive
                label="Neural network — an interactive cluster of glowing nodes representing a neural network"
              />
            </div>
            <div className="dim-hero-core-meta">
              <span className="mono-label">Neural network</span>
              <span className="mono-label">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dim-section" aria-labelledby="prompts-title">
        <div className="site-container dim-narrow">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">01 · Try it</p>
              <h2 className="dim-title" id="prompts-title">
                Ask the portfolio <span className="serif-italic">something.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Each prompt opens the assistant dock. Answers cite the sections they came from, so you can jump straight to
              the source.
            </p>
          </div>

          <div className="ai-prompts-grid" data-reveal>
            {suggestedPrompts.map((prompt) => (
              <AskUdayButton key={prompt} prompt={prompt} className="ai-prompt-tile">
                <span>{prompt}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </AskUdayButton>
            ))}
          </div>

          <div className="ai-honesty-panel" data-reveal>
            <ShieldCheck size={18} aria-hidden="true" />
            <div>
              <h3>What UDAY.AI is — and is not</h3>
              <ul className="bullet-list">
                <li>
                  It is an AI assistant, not Uday. It says so in its welcome message and identifies itself honestly.
                </li>
                <li>
                  It answers only from the approved knowledge base — {docCount} documents derived from the visible
                  portfolio. It has no browsing tool and cannot see private files or messages.
                </li>
                <li>
                  Without a configured provider key, responses come from a deterministic local retrieval guide and are
                  labelled &ldquo;Local guide&rdquo;. With a key, they come from Gemini or OpenAI and are labelled with the
                  provider.
                </li>
                <li>
                  Conversations live only in your browser tab for the session. They are not saved to a database, and the
                  site asks you not to share sensitive personal data.
                </li>
                <li>
                  For anything important — hiring, credentials, collaboration — verify with Uday directly by email.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="dim-section dim-section-alt" id="architecture" aria-labelledby="architecture-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">02 · Under the hood</p>
              <h2 className="dim-title" id="architecture-title">
                A grounded RAG pipeline, <span className="serif-italic">not a magic box.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Retrieval-augmented generation means finding the relevant facts first, then answering only from them. Here
              is the actual path a question takes through this site.
            </p>
          </div>

          <ol className="ai-pipeline">
            {PIPELINE.map((step, i) => {
              const Icon = step.icon;
              return (
                <li className="ai-pipeline-step" key={step.step} data-reveal style={{ "--reveal-delay": `${i * 60}ms` } as React.CSSProperties}>
                  <div className="ai-pipeline-rail" aria-hidden="true">
                    <span className="ai-pipeline-icon">
                      <Icon size={19} strokeWidth={1.5} />
                    </span>
                    {i < PIPELINE.length - 1 && <span className="ai-pipeline-line" />}
                  </div>
                  <div className="ai-pipeline-body">
                    <span className="mono-label">Step {step.step}</span>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="ai-arch-grid" data-reveal>
            <article className="ai-arch-card">
              <span className="ai-arch-icon" aria-hidden="true">
                <Brain size={18} aria-hidden="true" />
              </span>
              <h3>Three honest modes</h3>
              <p>
                <strong>Local guide</strong> — always available; deterministic answers composed from retrieved passages.{" "}
                <strong>Provider-grounded</strong> — Gemini or OpenAI stream an answer constrained to retrieved context.{" "}
                <strong>Vector retrieval</strong> — optional pgvector similarity via the{" "}
                <code>match_ai_document_chunks</code> database function when embeddings have been ingested.
              </p>
            </article>
            <article className="ai-arch-card">
              <span className="ai-arch-icon" aria-hidden="true">
                <Database size={18} aria-hidden="true" />
              </span>
              <h3>Guardrails in code</h3>
              <p>
                Zod request validation, an 800-character question limit, per-IP rate limiting, trimmed history and a
                strict system prompt that forbids invented facts. If retrieval returns nothing, the assistant admits it
                doesn&apos;t know.
              </p>
            </article>
            <article className="ai-arch-card">
              <span className="ai-arch-icon" aria-hidden="true">
                <Lock size={18} aria-hidden="true" />
              </span>
              <h3>Privacy by default</h3>
              <p>
                No chat transcripts are stored. The optional voice features use your browser&apos;s own speech services.
                The optional vision demo runs on-device and only loads its model when you explicitly start it.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="dim-section" aria-labelledby="ai-labs-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">03 · Learn by doing</p>
              <h2 className="dim-title" id="ai-labs-title">
                The AI lab is <span className="serif-italic">open.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Six browser labs explore the ideas behind the assistant. All are labelled educational simulations with
              toy-scale models — no benchmark claims, no hidden inference.
            </p>
          </div>

          <div className="ai-lab-grid">
            {AI_LABS.map((lab, i) => (
              <Link
                key={lab.id}
                href={`/labs?tab=ai#${lab.id}`}
                className="ai-lab-card"
                data-reveal
                style={{ "--reveal-delay": `${i * 55}ms` } as React.CSSProperties}
              >
                <span className="ai-lab-num mono-label">AI-0{i + 1}</span>
                <h3>{lab.label}</h3>
                <p>{lab.detail}</p>
                <span className="text-link">
                  Open lab <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="ai-privacy-line" data-reveal>
            <Check size={15} aria-hidden="true" />
            <p>
              Every AI lab runs on your device. Nothing you type, draw or point a camera at is uploaded by the labs.
            </p>
          </div>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href="/identity" className="next-dim-link">
            <span className="next-dim-num">01</span>
            <span className="next-dim-text">
              <strong>Return to Dimension 01 · Identity</strong>
              <small>Start the journey again from the person behind the pixels</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/labs?tab=ai" className="next-dim-link next-dim-secondary">
            <span className="next-dim-num">
              <FlaskConical size={18} aria-hidden="true" />
            </span>
            <span className="next-dim-text">
              <strong>Explore all interactive labs</strong>
              <small>Engineering, AI and computer graphics tracks</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
