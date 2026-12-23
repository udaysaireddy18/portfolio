// Generates original procedural sample plates, PWA icons, and copies the resume.
// Run with: node scripts/generate-assets.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const pub = path.join(root, "public");
fs.mkdirSync(path.join(pub, "photography", "samples"), { recursive: true });
fs.mkdirSync(path.join(pub, "resume"), { recursive: true });

/* ── 1. Resume ─────────────────────────────────────────────────────────── */
const resumeCandidates = [
  path.join(process.env.TEMP || "", "opencode", "legacy-assets", "Uday-Sai-Reddy-Resume.pdf"),
  "C:/Users/udays/AppData/Local/Temp/opencode/legacy-assets/Uday-Sai-Reddy-Resume.pdf",
];
for (const candidate of resumeCandidates) {
  if (fs.existsSync(candidate)) {
    fs.copyFileSync(candidate, path.join(pub, "resume", "Uday-Sai-Reddy-Resume.pdf"));
    break;
  }
}
if (!fs.existsSync(path.join(pub, "resume", "Uday-Sai-Reddy-Resume.pdf"))) {
  console.warn("Resume PDF not found — add public/resume/Uday-Sai-Reddy-Resume.pdf manually.");
}

/* ── 2. PWA icons ──────────────────────────────────────────────────────── */
const iconSvg = fs.readFileSync(path.join(pub, "icon.svg"));
await sharp(iconSvg).resize(192, 192).png().toFile(path.join(pub, "icon-192.png"));
await sharp(iconSvg).resize(512, 512).png().toFile(path.join(pub, "icon-512.png"));
await sharp(iconSvg).resize(180, 180).png().toFile(path.join(pub, "apple-touch-icon.png"));
// Maskable icon: extra safe-zone padding on a solid background.
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#050505"/>
  <g transform="translate(256 256) scale(6.4) translate(-32 -32)">
    <circle cx="32" cy="32" r="26" fill="none" stroke="#6366f1" stroke-opacity="0.6" stroke-width="1"/>
    <circle cx="32" cy="32" r="20" fill="#0c0d14" stroke="#d7dce5" stroke-width="1.2"/>
    <path d="M22 18v15.5c0 7 4.2 11 10 11s10-4 10-11V18" fill="none" stroke="#f5f5f7" stroke-width="5.2" stroke-linecap="square"/>
    <circle cx="55" cy="22" r="2.2" fill="#8de8ff"/>
  </g>
</svg>`;
await sharp(Buffer.from(maskable)).resize(512, 512).png().toFile(path.join(pub, "icon-maskable-512.png"));

/* ── 3. Procedural sample plates (clearly labelled SAMPLE) ─────────────── */
const plates = [
  { category: "Nature", bg: ["#0b1410", "#1b2b22", "#050807"], accent: "#8de8ff", motif: "ridges" },
  { category: "Portrait", bg: ["#141013", "#27202a", "#070506"], accent: "#d7dce5", motif: "silhouette" },
  { category: "Street", bg: ["#0d1014", "#1c222b", "#050608"], accent: "#f0b35a", motif: "perspective" },
  { category: "Architecture", bg: ["#0b0d12", "#1d222e", "#050609"], accent: "#8de8ff", motif: "arches" },
  { category: "Travel", bg: ["#101018", "#22243a", "#06060a"], accent: "#818cf8", motif: "horizon" },
  { category: "Cinematic", bg: ["#140d0d", "#2a1716", "#060404"], accent: "#f5f5f7", motif: "frames" },
  { category: "Black and White", bg: ["#0c0c0c", "#242424", "#050505"], accent: "#f5f5f7", motif: "waves" },
];

const W = 1000;
const H = 1250;
for (let i = 0; i < plates.length; i++) {
  const p = plates[i];
  let motif = "";
  const lines = [];
  if (p.motif === "ridges") {
    for (let k = 0; k < 7; k++) {
      const y = 420 + k * 95;
      lines.push(`<path d="M0 ${y} C 220 ${y - 180 + k * 12}, 420 ${y + 110}, 650 ${y - 60 + k * 8} S 900 ${y + 40}, 1000 ${y - 30}" fill="none" stroke="${p.accent}" stroke-opacity="${0.5 - k * 0.055}" stroke-width="${2.4 - k * 0.2}"/>`);
    }
    motif = `<circle cx="690" cy="300" r="118" fill="none" stroke="${p.accent}" stroke-opacity="0.55" stroke-width="2"/><circle cx="690" cy="300" r="86" fill="${p.accent}" fill-opacity="0.08"/>${lines.join("")}`;
  } else if (p.motif === "silhouette") {
    motif = `<ellipse cx="500" cy="720" rx="330" ry="430" fill="url(#halo)" opacity="0.8"/>
      <path d="M500 330 C 590 330 640 410 640 505 C 640 570 612 618 585 646 C 600 700 660 720 760 790 C 840 845 880 950 900 1100 L 100 1100 C 120 950 160 845 240 790 C 340 720 400 700 415 646 C 388 618 360 570 360 505 C 360 410 410 330 500 330 Z" fill="#050506" stroke="${p.accent}" stroke-opacity="0.28" stroke-width="2"/>
      <path d="M420 520 C 470 500 530 500 580 520" fill="none" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="2"/>`;
  } else if (p.motif === "perspective") {
    for (let k = 0; k < 9; k++) {
      lines.push(`<line x1="${500 + (k - 4) * 20}" y1="520" x2="${-400 + k * 225}" y2="1250" stroke="${p.accent}" stroke-opacity="0.22" stroke-width="1.6"/>`);
    }
    motif = `<rect x="140" y="380" width="150" height="300" fill="#0a0c10" stroke="${p.accent}" stroke-opacity="0.35"/><rect x="710" y="330" width="180" height="380" fill="#0a0c10" stroke="${p.accent}" stroke-opacity="0.3"/><circle cx="520" cy="500" r="66" fill="${p.accent}" fill-opacity="0.18"/>${lines.join("")}<line x1="0" y1="520" x2="1000" y2="520" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="2"/>`;
  } else if (p.motif === "arches") {
    for (let k = 0; k < 5; k++) {
      const w = 180 + k * 130;
      lines.push(`<path d="M ${500 - w} 1100 L ${500 - w} ${690 - k * 36} A ${w} ${w * 0.9} 0 0 1 ${500 + w} ${690 - k * 36} L ${500 + w} 1100" fill="none" stroke="${p.accent}" stroke-opacity="${0.5 - k * 0.07}" stroke-width="2.2"/>`);
    }
    motif = lines.join("");
  } else if (p.motif === "horizon") {
    motif = `<circle cx="500" cy="540" r="180" fill="url(#halo)"/><line x1="0" y1="560" x2="1000" y2="560" stroke="${p.accent}" stroke-opacity="0.6" stroke-width="2"/>
      <path d="M0 900 C 200 820 320 880 500 840 S 800 780 1000 850 L 1000 1250 L 0 1250 Z" fill="#07070d" fill-opacity="0.85"/>
      <path d="M0 980 C 260 920 440 990 660 930 S 860 900 1000 940" fill="none" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.6"/>`;
  } else if (p.motif === "frames") {
    const bars = [0, 230, 770, 1000];
    motif = `<rect x="110" y="280" width="780" height="690" fill="none" stroke="${p.accent}" stroke-opacity="0.4" stroke-width="1.6"/>
      <rect x="230" y="420" width="540" height="420" fill="#0a0606" stroke="${p.accent}" stroke-opacity="0.28"/>
      <circle cx="500" cy="630" r="92" fill="none" stroke="${p.accent}" stroke-opacity="0.65" stroke-width="1.6"/>
      <path d="M410 630 L 590 630 M 500 540 L 500 720" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.2"/>`;
    void bars;
  } else {
    for (let k = 0; k < 14; k++) {
      const y = 360 + k * 46;
      lines.push(`<path d="M0 ${y} C 180 ${y - 90}, 300 ${y + 90}, 500 ${y} S 820 ${y - 90}, 1000 ${y + 30}" fill="none" stroke="${p.accent}" stroke-opacity="${0.55 - k * 0.032}" stroke-width="${2.6 - k * 0.11}"/>`);
    }
    motif = `<circle cx="500" cy="560" r="210" fill="none" stroke="${p.accent}" stroke-opacity="0.3" stroke-width="1.4"/>${lines.join("")}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.bg[0]}"/><stop offset="0.55" stop-color="${p.bg[1]}"/><stop offset="1" stop-color="${p.bg[2]}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${p.accent}" stop-opacity="0.34"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <radialGradient id="vig" cx="50%" cy="46%" r="72%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.72"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${motif}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.1"/>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="#f5f5f7">
    <text x="56" y="78" font-size="21" letter-spacing="4" opacity="0.86">SAMPLE PLATE</text>
    <text x="56" y="108" font-size="14" letter-spacing="2.6" opacity="0.6">NOT A PHOTOGRAPH · REPLACE WITH ORIGINAL WORK</text>
    <text x="56" y="${H - 82}" font-size="46" letter-spacing="1" font-family="Georgia, serif" font-style="italic">${p.category}</text>
    <text x="${W - 130}" y="${H - 82}" font-size="16" letter-spacing="3" opacity="0.6">0${i + 1} / 07</text>
    <line x1="56" y1="${H - 132}" x2="${W - 56}" y2="${H - 132}" stroke="#f5f5f7" stroke-opacity="0.22"/>
    <text x="56" y="${H - 44}" font-size="13" letter-spacing="3.4" opacity="0.5">THE FIFTH DIMENSION · PERSPECTIVE</text>
  </g>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#f5f5f7" stroke-opacity="0.18"/>
</svg>`;

  const file = path.join(pub, "photography", "samples", `sample-${i + 1}.svg`);
  fs.writeFileSync(file, svg, "utf8");
}

console.log("Generated sample plates, PWA icons and copied resume.");
