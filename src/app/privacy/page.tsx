import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { profile } from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Privacy & Data Notes",
  description:
    "How this portfolio handles data: contact messages, UDAY.AI conversations, optional camera and microphone access, local storage keys and third-party services.",
  alternates: { canonical: "/privacy" },
};

const STORAGE_KEYS = [
  { key: "fifth-dim:theme", purpose: "Remembers your dark (Void) or light (Paper) theme." },
  { key: "fifth-dim:mode", purpose: "Remembers your selected experience mode: Immersive, Professional, Developer or Gallery." },
  { key: "fifth-dim:quality", purpose: "Remembers the 3D render-quality level you chose." },
  { key: "fifth-dim:intro-seen", purpose: "Ensures the opening sequence only plays automatically once." },
  { key: "fifth-dim:terminal-history", purpose: "Keeps the commands you typed in the simulated developer terminal, on your device." },
  { key: "fifth-dim:return-context", purpose: "Session-only: returns you to the right page when leaving Professional or Developer mode." },
] as const;

export default function PrivacyPage() {
  return (
    <>
      <section className="legal-hero" aria-labelledby="privacy-title">
        <div className="site-container dim-narrow">
          <p className="eyebrow">
            <ShieldCheck size={13} aria-hidden="true" /> Transparency
          </p>
          <h1 className="dim-title" id="privacy-title">
            Privacy &amp; <span className="serif-italic">data notes.</span>
          </h1>
          <p className="dim-hero-lead">
            This portfolio is a personal site run by {profile.fullName}. It collects as little as possible, keeps
            optional features opt-in, and this page explains every place data could go.
          </p>
        </div>
      </section>

      <section className="legal-section">
        <div className="site-container dim-narrow legal-prose">
          <h2>What is collected</h2>
          <h3>Contact form</h3>
          <p>
            When you send a message, the name, email address, subject and message you type are validated and used to
            deliver your note. Depending on how the site is configured at the time, it is stored in the site owner&rsquo;s
            private Supabase inbox (visible only to administrators), forwarded to a configured webhook, or handed to your
            own email app through a pre-filled mailto link. The form includes a hidden honeypot field and a minimum
            fill-time check to deter bots; the site also applies a temporary in-memory rate limit per connection, which
            is not written to disk.
          </p>

          <h3>UDAY.AI assistant</h3>
          <p>
            Questions you type into the assistant are sent to this site&rsquo;s API route, which retrieves relevant
            passages from the approved knowledge base. If the site owner has configured an AI provider key, the question
            and retrieved public passages are sent to that provider (Google Gemini or OpenAI) to generate an answer.
            Without a key, answers are generated locally on the server by a deterministic guide. Chat transcripts are not
            stored in a database by this site and are held only in your browser tab; closing or clearing the chat removes
            them.
          </p>

          <h3>Camera, microphone and voice</h3>
          <p>
            The optional hand-tracking demo in the AI lab asks for camera permission only after you click its start
            button. Video frames are processed in your browser and are not uploaded, recorded or stored; the detection
            library and model files are downloaded from a CDN when you start it. The optional voice-input and
            read-aloud buttons in the assistant use your browser&rsquo;s own speech services and are off by default; the
            browser may send audio to its speech provider according to your browser settings.
          </p>

          <h3>Local storage (no cookies for visitors)</h3>
          <p>
            The site stores a few small preferences in your browser&rsquo;s local or session storage. No analytics,
            advertising, tracking pixels or third-party marketing cookies are used.
          </p>
          <dl className="legal-keys">
            {STORAGE_KEYS.map((item) => (
              <div key={item.key}>
                <dt>
                  <code>{item.key}</code>
                </dt>
                <dd>{item.purpose}</dd>
              </div>
            ))}
          </dl>
          <p>You can clear these at any time through your browser&rsquo;s site-data settings.</p>

          <h2>Third-party services</h2>
          <ul className="bullet-list">
            <li>
              <strong>Supabase</strong> — optional backend for the private inbox, the admin dashboard (including photos
              and content) and optional vector retrieval. Only administrators sign in.
            </li>
            <li>
              <strong>AI provider (Gemini or OpenAI)</strong> — only used when the site owner configures a key, to
              generate answers for the assistant.
            </li>
            <li>
              <strong>CDN hosting for the optional vision model</strong> — jsDelivr and Google Cloud Storage deliver the
              MediaPipe runtime and model only when you start the hand-tracking demo.
            </li>
            <li>
              <strong>Hosting and fonts</strong> — web fonts are self-hosted with the application; the hosting
              provider&rsquo;s standard request logs may include IP addresses and user-agent strings as with any website.
            </li>
          </ul>

          <h2>Photography</h2>
          <p>
            No personal photographs have been published yet. Images marked &ldquo;Sample plate&rdquo; are procedural
            graphics generated for layout and are not photographs. Original photographs uploaded through the private
            admin area are re-encoded to remove metadata (including location/GPS), and only a short whitelist of camera
            settings supplied by the author (camera, lens, focal length, aperture, shutter, ISO) is stored and displayed.
          </p>

          <h2>Copyright and accuracy</h2>
          <p>
            Everything about {profile.displayName} on this site comes from information he supplied or from his public
            GitHub repositories. Where a fact is missing — certificate dates, credential IDs, original photographs or
            final deployment links — the site says so rather than inventing it. The interactive labs and project demos
            use synthetic sample data and are labelled as educational simulations.
          </p>

          <h2>Questions or removal requests</h2>
          <p>
            To ask a question or request removal of a contact message or other data, email{" "}
            <a href={`mailto:${profile.email}`} className="inline-link">
              <Mail size={13} aria-hidden="true" /> {profile.email}
            </a>
            . This page will be updated if features or providers change.
          </p>

          <div className="legal-foot">
            <Link href="/" className="text-link">
              <ArrowLeft size={14} aria-hidden="true" /> Back to the portfolio
            </Link>
            <span className="mono-label">Last reviewed: 2026</span>
          </div>
        </div>
      </section>
    </>
  );
}
