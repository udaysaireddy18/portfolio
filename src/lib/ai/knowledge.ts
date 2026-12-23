import {
  certifications,
  dimensions,
  education,
  interests,
  photographyCategories,
  profile,
  projects,
  skillCategories,
  socials,
} from "@/config/portfolio";

export interface KnowledgeDoc {
  id: string;
  title: string;
  text: string;
  href: string;
  tags: string[];
  kind: "profile" | "education" | "skill" | "certification" | "project" | "dimension" | "site" | "contact";
}

/**
 * The approved knowledge base for UDAY.AI. Everything here derives from
 * src/config/portfolio.ts — the same source the visible portfolio renders.
 * If you add content in /admin or the config, add a document here too.
 */
export function buildKnowledgeBase(): KnowledgeDoc[] {
  const docs: KnowledgeDoc[] = [];

  docs.push({
    id: "profile",
    title: "Profile — Medapati Uday Sai Reddy",
    kind: "profile",
    href: "/identity",
    tags: ["uday", "profile", "about", "who", "biography", "student", "developer", "photographer", "introduction"],
    text: `${profile.fullName}, known as ${profile.displayName}, is a Computer Science student, aspiring software developer, creative developer, AI enthusiast and photographer from ${profile.location}. ${profile.intro} He is currently in his second year of B.Tech in Computer Science and Engineering at Aditya University. His tagline is: "${profile.tagline.join(" ")}" He is ${profile.availability.toLowerCase()}`,
  });

  docs.push({
    id: "identity",
    title: "Dimension 01 — Identity",
    kind: "dimension",
    href: "/identity",
    tags: ["identity", "about", "biography", "story", "personal", "interests"],
    text: `The Identity dimension is the personal biography: education timeline, technical background, interests, photography interests, certifications and resume download. Uday's interests include ${interests.join(", ")}.`,
  });

  education.forEach((item) => {
    docs.push({
      id: `education-${item.id}`,
      title: `Education — ${item.degree}`,
      kind: "education",
      href: "/identity#education",
      tags: ["education", "study", "college", "university", "diploma", "btech", "academic", item.institution.toLowerCase()],
      text: `${item.degree} at ${item.institution}, ${item.period}. Status: ${item.status === "current" ? "currently studying" : "completed"}. ${item.summary} ${item.details.join(" ")}`,
    });
  });

  docs.push({
    id: "certifications",
    title: "Certifications",
    kind: "certification",
    href: "/identity#certifications",
    tags: ["certificate", "certification", "credential", "google", "cloud"],
    text: `Uday's certifications include ${certifications.map((c) => `${c.title} from ${c.issuer}`).join("; ")}.`,
  });

  skillCategories.forEach((cat) => {
    docs.push({
      id: `skill-${cat.id}`,
      title: `Skills — ${cat.title}`,
      kind: "skill",
      href: "/identity#skills",
      tags: ["skills", "technology", "tools", "knows", "technical", ...cat.skills.map((s) => s.toLowerCase()), cat.id],
      text: `${cat.title}: ${cat.skills.join(", ")}. ${cat.description} No proficiency percentages are claimed.`,
    });
  });

  docs.push({
    id: "resume",
    title: "Resume and contact",
    kind: "contact",
    href: "/identity#resume",
    tags: ["resume", "cv", "download", "contact", "email", "hire", "recruiter", "reach", "linkedin", "github"],
    text: `A resume PDF is available for download at ${profile.resume}. Contact Uday by email at ${profile.email}. GitHub: ${profile.github}. LinkedIn: ${profile.linkedin}. Location: ${profile.location}. ${profile.availability}`,
  });

  docs.push({
    id: "photography",
    title: "Dimension 04 — Perspective (Photography)",
    kind: "dimension",
    href: "/perspective",
    tags: ["photography", "photos", "gallery", "camera", "perspective", "lens", "iso", "aperture", "shutter"],
    text: `Perspective is Uday's photography dimension: an immersive gallery, an interactive 3D camera and a camera simulator explaining ISO, aperture, shutter speed, exposure, depth of field and focal length. Photography categories are ${photographyCategories.join(", ")}. No personal photographs have been uploaded yet — the gallery currently displays clearly labelled procedural sample plates, not claimed original photographs.`,
  });

  docs.push({
    id: "engineering-dimension",
    title: "Dimension 02 — Engineering",
    kind: "dimension",
    href: "/engineering",
    tags: ["engineering", "computer science", "algorithms", "data structures", "lab", "simulation", "os", "dbms"],
    text: "The Engineering dimension is an interactive computer science laboratory: algorithm visualizer (bubble, selection, insertion, merge, quick sort and binary search), data structure playground, graph algorithms (BFS, DFS, Dijkstra, A*), operating system simulator (FCFS, SJF, Round Robin, priority scheduling, memory and page replacement), computer architecture simulator, database lab and distributed systems lab. Every simulation is educational and runs in the browser.",
  });

  docs.push({
    id: "ai-dimension",
    title: "Dimension 05 — Intelligence and UDAY.AI",
    kind: "dimension",
    href: "/intelligence",
    tags: ["ai", "assistant", "uday.ai", "intelligence", "rag", "machine learning", "neural network", "chat"],
    text: "UDAY.AI is an AI assistant for this portfolio. It answers questions about Uday's education, skills, projects and background using only the approved knowledge base. It identifies itself as an AI assistant, admits when information is unavailable and never invents facts. Architecture: approved knowledge base → chunking → retrieval (local lexical retrieval, or Supabase pgvector when configured) → grounded response streaming. Without provider credentials it runs a clearly labelled local retrieval guide. The AI Lab adds a neural network playground, classical ML demos, optional local computer vision, transformer visualization, semantic search and a recruiter assistant.",
  });

  docs.push({
    id: "innovation-dimension",
    title: "Dimension 03 — Innovation",
    kind: "dimension",
    href: "/innovation",
    tags: ["innovation", "projects", "work", "exhibition", "case study"],
    text: "The Innovation dimension is the project exhibition: featured project ShareX plus an archive with AR/3D Campus Navigator, SafeRoad AI, Matrix Operating System, Bank Management System and Personal Finance Insights. Each project states an honest status (Completed, In Development, Prototype or Concept) and links only to verified repositories or demos.",
  });

  projects.forEach((p) => {
    docs.push({
      id: `project-${p.slug}`,
      title: `Project — ${p.title} (${p.status})`,
      kind: "project",
      href: `/projects/${p.slug}`,
      tags: ["project", "work", "portfolio", p.status.toLowerCase(), ...p.stack.map((s) => s.toLowerCase()), ...p.title.toLowerCase().split(/\s+/)],
      text: `${p.title} — ${p.tagline} Status: ${p.status}. ${p.summary} Problem: ${p.problem} Solution: ${p.solution} Contribution: ${p.contribution} Stack: ${p.stack.join(", ")}. ${p.github ? `GitHub: ${p.github}.` : "No public repository is linked yet."} ${p.demo ? `Demo: ${p.demo}.` : ""} ${p.evidenceNote}`,
    });
  });

  docs.push({
    id: "site-features",
    title: "Portfolio modes, terminal and labs",
    kind: "site",
    href: "/labs",
    tags: ["mode", "terminal", "labs", "experience", "commands", "professional", "developer", "gallery", "immersive"],
    text: "The portfolio has four switchable modes sharing one content source: Immersive (cinematic 3D), Professional (clean and fast, at /professional), Developer (simulated terminal at /terminal with commands such as help, about, education, skills, projects, open sharex, certificates, photography, resume, contact, github, linkedin, ai, lab, theme, history, clear and exit) and Gallery (photography-focused at /perspective). Interactive Labs at /labs include Engineering, AI and Computer Graphics laboratories. A command palette opens with Ctrl+K or Cmd+K.",
  });

  docs.push({
    id: "contact",
    title: "Contact and collaboration",
    kind: "contact",
    href: "/#contact",
    tags: ["contact", "email", "message", "collaborate", "opportunity", "internship", "hire", "connect"],
    text: `To contact Uday, use the form on the home page or email ${profile.email}. Social profiles: ${socials.map((s) => `${s.label} (${s.href})`).join(", ")}. ${profile.availability}`,
  });

  return docs;
}

export const suggestedPrompts = [
  "Who is Uday?",
  "Show me his best project.",
  "Explain ShareX.",
  "What programming languages does he know?",
  "Show his photography.",
  "Explain his database project.",
  "What is he currently learning?",
  "Summarize his profile for a recruiter.",
];

export const promptLocales: Record<string, { en: string; te: string; hi: string }> = {
  "Who is Uday?": {
    en: "Who is Uday?",
    te: "ఉదయ్ ఎవరు?",
    hi: "उदय कौन है?",
  },
  "Explain ShareX.": {
    en: "Explain ShareX.",
    te: "ShareX గురించి వివరించండి.",
    hi: "ShareX के बारे में समझाइए।",
  },
  "What programming languages does he know?": {
    en: "What programming languages does he know?",
    te: "ఉదయ్‌కు ఏ ప్రోగ్రామింగ్ భాషలు తెలుసు?",
    hi: "उदय को कौन सी प्रोग्रामिंग भाषाएँ आती हैं?",
  },
  "Show his photography.": {
    en: "Show his photography.",
    te: "అతని ఫోటోగ్రఫీ చూపించండి.",
    hi: "उसकी फोटोग्राफी दिखाइए।",
  },
};
