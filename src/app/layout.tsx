import type { Metadata, Viewport } from "next";
import {
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import "@/styles/home.css";
import "@/styles/dimensions.css";
import "@/styles/labs.css";
import { AppProviders } from "@/components/providers/AppProviders";
import SiteHeader from "@/components/navigation/SiteHeader";
import SiteFooter from "@/components/navigation/SiteFooter";
import AIDock from "@/components/ai/AIDock";
import ScrollProgress from "@/components/animations/ScrollProgress";
import RevealObserver from "@/components/animations/RevealObserver";
import ServiceWorkerRegister from "@/components/providers/ServiceWorkerRegister";
import { profile, projects } from "@/config/portfolio";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Medapati Uday Sai Reddy | Software Developer & Photographer",
    template: "%s | The Fifth Dimension",
  },
  description:
    "The Fifth Dimension — the interactive portfolio of Medapati Uday Sai Reddy, a Computer Science student at Aditya University, aspiring software developer, AI enthusiast and photographer.",
  applicationName: "The Fifth Dimension",
  authors: [{ name: profile.fullName, url: profile.github }],
  creator: profile.fullName,
  publisher: profile.fullName,
  keywords: [
    "Medapati Uday Sai Reddy",
    "Uday Sai Reddy",
    "The Fifth Dimension",
    "Computer Science student",
    "software developer portfolio",
    "photographer",
    "Aditya University",
    "AI portfolio",
    "ShareX",
  ],
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "The Fifth Dimension",
    title: "Medapati Uday Sai Reddy | Software Developer & Photographer",
    description:
      "An immersive, AI-powered personal universe: five dimensions of identity, engineering, innovation, perspective and intelligence.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Medapati Uday Sai Reddy | Software Developer & Photographer",
    description:
      "An immersive, AI-powered portfolio — five dimensions of code, ideas, photography and intelligence.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
    { media: "(prefers-color-scheme: light)", color: "#f1f0ec" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    alternateName: profile.displayName,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    jobTitle: "Computer Science Student · Aspiring Software Developer · Photographer",
    description: profile.shortBio,
    address: { "@type": "PostalAddress", addressRegion: "Andhra Pradesh", addressCountry: "IN" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Aditya University" },
      { "@type": "CollegeOrUniversity", name: "Aditya College of Engineering and Technology" },
    ],
    knowsAbout: ["C", "C++", "Python", "JavaScript", "HTML", "CSS", "MySQL", "Supabase", "Firebase", "Data Analytics", "Photography"],
    sameAs: [profile.github, profile.linkedin],
  };
  const workJsonLd = projects.map((p) => ({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: p.summary,
    creator: { "@type": "Person", name: profile.fullName },
    url: `${siteUrl}/projects/${p.slug}`,
    ...(p.github ? { codeRepository: p.github } : {}),
    ...(p.demo ? { sameAs: p.demo } : {}),
  }));
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "The Fifth Dimension",
    url: siteUrl,
    description: "An immersive, AI-powered personal portfolio for Medapati Uday Sai Reddy.",
    author: { "@type": "Person", name: profile.fullName },
  };

  return (
    <html
      lang="en"
      data-theme="dark"
      data-mode="immersive"
      data-quality="high"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, websiteJsonLd, ...workJsonLd]) }}
        />
        <AppProviders>
          <ScrollProgress />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <AIDock />
          <RevealObserver />
          <ServiceWorkerRegister />
        </AppProviders>
      </body>
    </html>
  );
}
