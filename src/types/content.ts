export type DimensionId = "identity" | "engineering" | "innovation" | "perspective" | "intelligence";
export type ProjectStatus = "Completed" | "In Development" | "Prototype" | "Concept";
export type ModeId = "immersive" | "professional" | "developer" | "gallery";
export type Locale = "en" | "te" | "hi";

export interface Dimension {
  id: DimensionId;
  number: string;
  name: string;
  route: string;
  tagline: string;
  description: string;
  sceneLabel: string;
  keywords: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  field: string;
  institution: string;
  period: string;
  status: "current" | "completed";
  summary: string;
  details: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issuedAt: string | null;
  pdf?: string | null;
  credentialId: string | null;
  verificationUrl: string | null;
  image: string | null;
  summary: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  detail: string;
  kind: "client" | "server" | "data" | "ai" | "external";
}

export interface ArchitectureFlow {
  from: string;
  to: string;
  label?: string;
}

export interface Project {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  status: ProjectStatus;
  featured: boolean;
  year: string;
  category: string;
  problem: string;
  solution: string;
  contribution: string;
  architectureNote: string;
  architecture: { nodes: ArchitectureNode[]; flow: ArchitectureFlow[] };
  stack: string[];
  database: { name: string; purpose: string }[];
  challenges: string[];
  lessons: string[];
  future: string[];
  github: string | null;
  demo: string | null;
  experience: "sharex-flow" | "campus-map" | "road-reports" | "matrix-terminal" | "bank-ledger" | "finance-dashboard";
  evidenceNote: string;
}

export interface Photo {
  id: string;
  title: string;
  category: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  isSample: boolean;
  /** Whitelisted EXIF fields only. Location/GPS is never published. */
  exif?: { camera?: string; lens?: string; focalLength?: string; aperture?: string; shutter?: string; iso?: string };
}

export interface AiFact {
  id: string;
  title: string;
  text: string;
  href: string;
  tags: string[];
}
