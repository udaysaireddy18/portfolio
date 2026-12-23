import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    name: "The Fifth Dimension — Medapati Uday Sai Reddy",
    short_name: "Fifth Dimension",
    description:
      "The interactive portfolio of Medapati Uday Sai Reddy — software development, AI, laboratories and photography.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#050505",
    theme_color: "#050505",
    id: siteUrl,
    categories: ["portfolio", "education", "technology", "photography"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      { name: "Projects", short_name: "Projects", url: "/innovation", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Labs", short_name: "Labs", url: "/labs", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Photography", short_name: "Gallery", url: "/perspective", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "UDAY.AI", short_name: "UDAY.AI", url: "/intelligence", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
