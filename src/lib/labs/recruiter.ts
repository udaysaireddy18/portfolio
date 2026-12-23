/**
 * Recruiter assistant brief: deterministic, template-composed from verified
 * configuration facts only. No model call and no invented experience levels.
 */

import { certifications, education, featureSafeProjects, profile, skillCategories } from "@/lib/labs/facts";

export type RecruiterFocus = "internship" | "software" | "ai" | "database" | "creative";

export const RECRUITER_FOCUSES: { id: RecruiterFocus; label: string; description: string }[] = [
  { id: "internship", label: "General internship", description: "A balanced overview for an internship or learning opportunity." },
  { id: "software", label: "Software development", description: "Programming languages, project work and engineering habits." },
  { id: "ai", label: "AI & intelligent apps", description: "AI-related coursework, projects and experiments." },
  { id: "database", label: "Databases & backend", description: "SQL, Supabase, Express and data modelling evidence." },
  { id: "creative", label: "Creative & photography", description: "Design, photography, video editing and data analytics." },
];

export interface RecruiterBrief {
  headline: string;
  summary: string;
  evidence: { label: string; text: string; href: string }[];
  gaps: string[];
}

const SKILLS_BY_CATEGORY = Object.fromEntries(skillCategories.map((c) => [c.id, c.skills])) as Record<string, string[]>;

export function composeRecruiterBrief(focus: RecruiterFocus): RecruiterBrief {
  const sharedGaps = [
    "Experience includes a six-month Python full-stack internship at TECNINIT in Hyderabad.",
    "Skill levels are listed as plain skills, without percentage scores.",
  ];

  if (focus === "software") {
    return {
      headline: "Aspiring software developer — Computer Science student building full-stack projects.",
      summary: `${profile.displayName} is a Computer Science student at Aditya University (currently second year, B.Tech CSE) who builds practical web applications. Verified languages listed: ${SKILLS_BY_CATEGORY.programming?.join(", ")}. The featured project, ShareX, is a public full-stack JavaScript/Express application with a Supabase backend.`,
      evidence: [
        { label: "Programming & frontend skills", text: `Programming: ${SKILLS_BY_CATEGORY.programming?.join(", ")}. Frontend: ${SKILLS_BY_CATEGORY.frontend?.join(", ")}.`, href: "/identity#skills" },
        { label: "ShareX (In Development)", text: "Secure file sharing with an Express API, Supabase Storage/Postgres and an AI-assisted study layer.", href: "/projects/sharex" },
        { label: "Bank Management System (Completed)", text: "Database management course project with role-based dashboards and Row Level Security.", href: "/projects/bank-management-system" },
      ],
      gaps: sharedGaps,
    };
  }

  if (focus === "ai") {
    return {
      headline: "AI enthusiast exploring intelligent applications and how machines learn.",
      summary: `${profile.displayName} lists artificial intelligence among his interests and explores it in practice: an AI-assisted study layer in ShareX (PDF text extraction + OpenAI SDK) and a browser-based AI Lab covering neural networks, classical ML, transformers and semantic search. Any AI features are clearly described; no claimed model research or benchmark results exist yet.`,
      evidence: [
        { label: "ShareX — AI study layer", text: "README/package manifest shows pdf-parse and the OpenAI SDK integrated with an Express endpoint.", href: "/projects/sharex" },
        { label: "AI teaching lab", text: "Train a tiny neural network on XOR, watch k-means converge and inspect attention weights — all labelled educational simulations.", href: "/labs?tab=ai" },
        { label: "UDAY.AI assistant", text: "A grounded RAG assistant that answers only from the approved knowledge base and admits when it does not know.", href: "/intelligence" },
      ],
      gaps: [...sharedGaps, "No research publications are listed."],
    };
  }

  if (focus === "database") {
    return {
      headline: "Backend-curious student who models data properly — keys, joins and Row Level Security.",
      summary: `${profile.displayName} works with ${SKILLS_BY_CATEGORY["data-backend"]?.join(", ")}. The completed Bank Management System uses Supabase Postgres with stored functions and RLS; ShareX stores metadata in Postgres files/shares tables and uploaded files in Supabase Storage.`,
      evidence: [
        { label: "Bank Management System (Completed, verified repo + demo)", text: "Relational schema for customers, accounts, transactions and transfers with role-based RLS.", href: "/projects/bank-management-system" },
        { label: "ShareX storage design", text: "Supabase Storage bucket sharex-files plus Postgres files and shares tables.", href: "/projects/sharex" },
        { label: "Database lab", text: "Run joins, GROUP BY and HAVING on a synthetic teaching dataset and see the relational algebra.", href: "/labs?tab=engineering" },
      ],
      gaps: sharedGaps,
    };
  }

  if (focus === "creative") {
    return {
      headline: "Creative technologist — photography, video editing, data analytics and code.",
      summary: `${profile.displayName} pairs technical study with visual work. Additional skills listed: ${SKILLS_BY_CATEGORY.additional?.join(", ")}. The Perspective dimension includes an interactive camera model and exposure simulator; the photography gallery is awaiting his original photographs and currently shows clearly labelled procedural sample plates.`,
      evidence: [
        { label: "Perspective dimension", text: "Gallery, 3D camera model and an exposure simulator using real EV maths.", href: "/perspective" },
        { label: "Creative skills", text: `Listed additional skills: ${SKILLS_BY_CATEGORY.additional?.join(", ")}.`, href: "/identity#skills" },
        { label: "Interests", text: profile.tagline.join(" "), href: "/identity" },
      ],
      gaps: [...sharedGaps, "Original photographs and video reel are not published yet."],
    };
  }

  return {
    headline: "Computer Science student seeking internships and learning opportunities.",
    summary: `${profile.fullName} is a second-year B.Tech Computer Science and Engineering student at Aditya University, having completed a Diploma in Computer Science and Engineering at Aditya College of Engineering and Technology (2023–2026). He is an aspiring software developer and photographer, ${profile.availability.toLowerCase()}`,
    evidence: [
      { label: "Education", text: education.map((e) => `${e.degree}, ${e.institution} (${e.period})`).join("; "), href: "/identity#education" },
      { label: "Certifications", text: certifications.map((c) => `${c.title} — ${c.issuer}`).join("; "), href: "/identity#certifications" },
      { label: "Selected projects", text: featureSafeProjects.map((p) => `${p.title} (${p.status})`).join(", "), href: "/innovation" },
      { label: "Resume", text: `One-page PDF resume: ${profile.resume}`, href: "/identity#resume" },
    ],
    gaps: sharedGaps,
  };
}
