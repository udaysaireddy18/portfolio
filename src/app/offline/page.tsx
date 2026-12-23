import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "You're offline",
  description: "Reconnect to explore The Fifth Dimension.",
  robots: { index: false, follow: false },
};

const links = [
  { href: "/", label: "Home — The Core" },
  { href: "/identity", label: "01 Identity" },
  { href: "/engineering", label: "02 Engineering" },
  { href: "/innovation", label: "03 Innovation" },
  { href: "/perspective", label: "04 Perspective" },
  { href: "/intelligence", label: "05 Intelligence" },
  { href: "/professional", label: "Professional profile" },
  { href: "/labs", label: "Interactive labs" },
];

export default function OfflinePage() {
  return (
    <div style={{ minHeight: "80dvh", display: "grid", placeItems: "center", padding: "120px 24px 80px" }}>
      <div style={{ maxWidth: 620 }}>
        <p className="eyebrow">Offline mode</p>
        <h1 style={{ fontSize: "clamp(42px, 8vw, 84px)", marginTop: 18 }}>
          The signal <span className="serif-italic">paused.</span>
        </h1>
        <p style={{ marginTop: 22, color: "var(--muted)", fontSize: 17 }}>
          You&apos;re offline right now. Pages you&apos;ve already visited may still be available below; otherwise reconnect and
          THE CORE will come back online. Essential portfolio information stays readable without a connection.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-ghost btn-sm">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="panel-flat" style={{ padding: 20, marginTop: 32 }}>
          <p className="mono-label">Direct contact</p>
          <p style={{ marginTop: 10, color: "var(--fg-soft)" }}>
            Medapati Uday Sai Reddy · Andhra Pradesh, India
            <br />
            <a href="mailto:udaysaireddy181@gmail.com" className="inline-link">udaysaireddy181@gmail.com</a>
          </p>
        </div>
      </div>
    </div>
  );
}
