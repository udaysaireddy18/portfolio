import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "@/styles/globals.css";
import { site } from "@/config/site";
import { getContent } from "@/services/content";
import { navItems } from "@/lib/nav";
import { boot } from "@/config/boot";
import { Shell } from "@/components/navigation/Shell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const jet = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jet", display: "swap", preload: false });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | Uday Sai Reddy" },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: "Medapati Uday Sai Reddy", url: site.url }],
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  appleWebApp: { capable: true, title: "Uday Sai Reddy", statusBarStyle: "black" },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#050505" }, { color: "#050505" }], width: "device-width", initialScale: 1 };


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html lang="en" data-theme="void" data-mode="immersive" data-motion="on" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable} ${jet.variable} ${serif.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <Shell items={navItems(content)} portrait={content.profile.portraitUrl} />
        {children}
      </body>
    </html>
  );
}
