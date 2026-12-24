export type DimensionId = "identity" | "achievements" | "innovation" | "perspective" | "intelligence";
export type ProjectStatus = "Completed" | "In Development" | "Prototype" | "Concept";

export interface Profile {
  fullName: string;
  displayName: string;
  roles: string[];
  tagline: string[];
  intro: string;
  ambitions: string;
  photographyInterest: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  portraitUrl: string | null;
  currentlyLearning: string | null;
  /** an uploaded PDF, used instead of the generated one */
  resumeUrl?: string | null;
}
export interface Education {
  id: string;
  degree: string;
  field: string;
  institution: string;
  period: string;
  status: "current" | "completed";
  summary: string;
  details: string[];
  imageUrl?: string | null;
}
export interface SkillCategory { id: string; name: string; skills: string[] }
export interface ArchNode { id: string; label: string; detail: string; x: number; y: number }
export interface ArchEdge { from: string; to: string; label: string }
export interface DbTable { name: string; columns: string[]; note?: string }
export interface Project {
  slug: string;
  title: string;
  status: ProjectStatus;
  statusNote: string;
  featured: boolean;
  summary: string;
  problem: string;
  solution: string;
  contribution: string;
  stack: string[];
  architecture: { nodes: ArchNode[]; edges: ArchEdge[] };
  database: DbTable[];
  challenges: { title: string; body: string }[];
  lessons: string[];
  future: string[];
  screenshots: { url: string; alt: string }[];
  github: string | null;
  demo: string | null;
  /** key of the interactive component mounted on the case study */
  experience: "sharex" | "campus" | "saferoad" | "matrix" | "bank" | "finance" | null;
  experienceNote: string;
}
export interface ArchiveItem { title: string; summary: string; stack: string[]; github: string; demo: string | null }
export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  via?: string;
  date: string | null;
  imageUrl: string | null;
  pdfUrl: string | null;
  verifyUrl: string | null;
}
export interface Photo {
  id: string;
  title: string;
  category: string;
  url: string;
  editedFromUrl?: string | null;
  alt: string;
  width: number;
  height: number;
  /** true: an AI-generated sample plate, always labelled, never presented as Uday's photography */
  sample: boolean;
  exif?: Record<string, string> | null;
}
export interface Content {
  profile: Profile;
  education: Education[];
  skills: SkillCategory[];
  interests: string[];
  projects: Project[];
  archive: ArchiveItem[];
  certificates: Certificate[];
  photoCategories: string[];
  photos: Photo[];
}
