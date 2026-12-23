import type {
  ArchitectureFlow,
  ArchitectureNode,
  CertificationItem,
  Dimension,
  EducationItem,
  Photo,
  Project,
  SkillCategory,
} from "@/types/content";

/* ─────────────────────────────────────────────────────────────
   THE FIFTH DIMENSION — single source of truth
   Edit this file, connect Supabase + /admin, or both.
   Only verified information belongs here. Never invent awards,
   employers, dates, metrics, testimonials or skill percentages.
   ───────────────────────────────────────────────────────────── */

export const profile = {
  fullName: "Medapati Uday Sai Reddy",
  displayName: "Uday Sai Reddy",
  initials: "U",
  monogram: "MEDAPATI / UDAY SAI REDDY",
  roles: ["Computer Science Student", "Aspiring Software Developer", "Creative Developer", "AI Enthusiast", "Photographer"],
  roleLine: "Software Developer / Photographer",
  location: "Andhra Pradesh, India",
  email: "udaysaireddy181@gmail.com",
  github: "https://github.com/udaysaireddy18",
  linkedin: "https://www.linkedin.com/in/uday-sai-reddy-medapati-b09328425/",
  resume: "/resume/Uday-Sai-Reddy-Resume.pdf",
  intro:
    "I’m a second-year computer science student at Aditya University. I build tools for problems I run into as a student, like finding the right notes in a pile of shared PDFs. Away from my keyboard, I shoot photos and edit video in Premiere Pro.",
  shortBio:
    "Computer Science student at Aditya University, aspiring software developer and photographer — building practical software and exploring how AI can make it more useful.",
  tagline: ["I write code to build worlds.", "I use a camera to remember them."],
  closingHeadline: "Let's build something worth remembering.",
  availability: "Open to internships, collaborations and learning opportunities.",
} as const;

export const socials = [
  { label: "GitHub", handle: "@udaysaireddy18", href: profile.github },
  { label: "LinkedIn", handle: "Uday Sai Reddy Medapati", href: profile.linkedin },
  { label: "Email", handle: profile.email, href: `mailto:${profile.email}` },
] as const;

export const dimensions: Dimension[] = [
  {
    id: "identity",
    number: "01",
    name: "Identity",
    route: "/identity",
    tagline: "The person behind the pixels.",
    description:
      "A personal biography, education timeline and verified credentials — no inflated titles, no invented metrics, just the record so far.",
    sceneLabel: "Portrait point cloud",
    keywords: ["biography", "education", "certificates", "resume", "photography interests"],
  },
  {
    id: "engineering",
    number: "02",
    name: "Engineering",
    route: "/engineering",
    tagline: "Computer science, made visible.",
    description:
      "Interactive algorithms, data structures, operating-system scheduling, architecture and databases. Every simulation runs live in your browser.",
    sceneLabel: "Computational lattice",
    keywords: ["algorithms", "data structures", "operating systems", "DBMS", "architecture"],
  },
  {
    id: "innovation",
    number: "03",
    name: "Innovation",
    route: "/innovation",
    tagline: "Ideas taken seriously enough to build.",
    description:
      "A project exhibition led by ShareX, with honest statuses, architecture diagrams and expandable case studies for every idea in the archive.",
    sceneLabel: "Expanding network",
    keywords: ["ShareX", "projects", "case studies", "architecture", "Bank Management System"],
  },
  {
    id: "perspective",
    number: "04",
    name: "Perspective",
    route: "/perspective",
    tagline: "How light remembers a moment.",
    description:
      "A digital gallery for my photography, an interactive camera model and a camera-simulator lab for understanding exposure, light and depth.",
    sceneLabel: "Optical lens",
    keywords: ["photography", "gallery", "camera", "ISO", "aperture", "shutter"],
  },
  {
    id: "intelligence",
    number: "05",
    name: "Intelligence",
    route: "/intelligence",
    tagline: "A conversation with the work.",
    description:
      "UDAY.AI answers questions about my background using only my approved knowledge base — backed by a real retrieval pipeline and a transparent local fallback.",
    sceneLabel: "Neural network",
    keywords: ["UDAY.AI", "assistant", "RAG", "machine learning", "neural network"],
  },
];

export const dimensionById = Object.fromEntries(dimensions.map((d) => [d.id, d])) as Record<
  Dimension["id"],
  Dimension
>;

export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    description: "Languages I use for problem solving, coursework and personal builds.",
    skills: ["C", "C++", "Python", "JavaScript"],
  },
  {
    id: "frontend",
    title: "Frontend",
    description: "The layer people actually touch.",
    skills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: "data-backend",
    title: "Databases & Backend",
    description: "Where the data lives and how it stays consistent.",
    skills: ["MySQL", "Supabase", "Firebase"],
  },
  {
    id: "tools",
    title: "Development Tools",
    description: "Day-to-day workflow and deployment tooling.",
    skills: ["Git", "GitHub", "VS Code", "Vercel", "Render"],
  },
  {
    id: "additional",
    title: "Additional Skills",
    description: "Creative and analytical practices outside pure programming.",
    skills: ["Data Analytics", "Photography", "Adobe Premiere Pro"],
  },
];

export const education: EducationItem[] = [
  {
    id: "diploma-cse",
    degree: "Diploma in Computer Science and Engineering",
    field: "Computer Science and Engineering",
    institution: "Aditya College of Engineering and Technology",
    period: "2023 – 2026",
    status: "completed",
    summary: "Diploma programme in Computer Science and Engineering.",
    details: [
      "Completed the Diploma in Computer Science and Engineering (2023–2026).",
      "Progression route into the B.Tech Computer Science and Engineering programme.",
      "Completed the diploma in 2026 before entering the second year of B.Tech.",
    ],
  },
  {
    id: "internship-tecninit",
    degree: "Python Full Stack & Web Development Internship",
    field: "Web Development",
    institution: "TECNINIT, Hyderabad",
    period: "6 months",
    status: "completed",
    summary: "I spent six months at TECNINIT in Hyderabad learning full-stack web development with Python.",
    details: ["Hands-on practice building web applications across the frontend and backend."],
  },
  {
    id: "btech-cse",
    degree: "B.Tech in Computer Science and Engineering",
    field: "Computer Science and Engineering",
    institution: "Aditya University",
    period: "2026 – Present",
    status: "current",
    summary: "Currently in the second year of the B.Tech CSE programme at Aditya University.",
    details: [
      "I joined through lateral entry in the second year. My coursework covers data structures, databases, operating systems and computer networks.",
      "Building practical software alongside coursework — see the Innovation dimension.",
      "Exploring artificial intelligence, databases and creative web development.",
    ],
  },
];

export const certifications: CertificationItem[] = [
  {
    "id": "google-cloud-fundamentals-core-infrastructure",
    "title": "Google Cloud Fundamentals: Core Infrastructure",
    "issuer": "Google Cloud",
    "issuedAt": null,
    "credentialId": "28633616",
    "verificationUrl": "https://www.skills.google/public_profiles/43b1df38-b483-49c2-bdc3-2469b9eed201/badges/28633616",
    "pdf": null,
    "image": null,
    "summary": "Google Cloud skill badge introducing core infrastructure concepts — compute, storage, networking, IAM and billing."
  },
  {
    "id": "advanced-prompt-engineering",
    "title": "Advanced Prompt Engineering for Everyone",
    "issuer": "Vanderbilt University",
    "issuedAt": "2026-09-28",
    "credentialId": "39M0KK4LFOJJ",
    "verificationUrl": "https://coursera.org/verify/39M0KK4LFOJJ",
    "pdf": "/certificates/advanced-prompt-engineering.pdf",
    "image": null,
    "summary": "Online course authorized by Vanderbilt University and offered through Coursera covering advanced prompt engineering techniques for large language models."
  },
  {
    "id": "agile-software-engineering",
    "title": "Agile Software Engineering",
    "issuer": "Aditya University",
    "issuedAt": "2026-09-16",
    "credentialId": "RF05O43V21HS",
    "verificationUrl": "https://coursera.org/verify/RF05O43V21HS",
    "pdf": "/certificates/agile-software-engineering.pdf",
    "image": null,
    "summary": "Online course authorized by Aditya University and offered through Coursera covering agile software engineering practices."
  },
  {
    "id": "database-management-systems",
    "title": "Database Management Systems",
    "issuer": "Aditya University",
    "issuedAt": "2026-09-07",
    "credentialId": "TOLN6UOWBDY",
    "verificationUrl": "https://coursera.org/verify/TOLN6UOWBDY",
    "pdf": "/certificates/database-management-systems.pdf",
    "image": null,
    "summary": "Online course authorized by Aditya University and offered through Coursera covering database management systems."
  }
];

export const interests = [
  "Software development",
  "Artificial intelligence",
  "Photography",
  "Data analytics",
  "Creative web experiences",
  "Video editing",
];

const node = (id: string, label: string, detail: string, kind: ArchitectureNode["kind"]): ArchitectureNode => ({
  id,
  label,
  detail,
  kind,
});
const flow = (from: string, to: string, label?: string): ArchitectureFlow => ({ from, to, label });

export const projects: Project[] = [
  {
    slug: "sharex",
    title: "ShareX",
    shortTitle: "ShareX",
    tagline: "Smart file sharing for academic files.",
    summary:
      "A file-sharing and receiving application with security features and an AI-assisted study experience designed to help students understand shared educational files.",
    status: "In Development",
    featured: true,
    year: "2026",
    category: "Full-stack · AI-assisted learning",
    problem:
      "Students pass academic files around constantly, yet sharing them safely and then actually understanding the material are usually two separate problems.",
    solution:
      "ShareX combines secure file sharing and receiving with an AI-assisted study layer, so a shared academic file can become something a student understands — not just something they downloaded.",
    contribution:
      "Creator and maintainer of the project. The public repository contains the vanilla HTML/CSS/JavaScript pages, an Express backend, a Supabase schema for files and shares, and AI integration through the OpenAI SDK with PDF text extraction.",
    architectureNote:
      "Based on the public ShareX repository structure and backend package manifest. Review the repository for the latest implementation.",
    architecture: {
      nodes: [
        node("web", "Browser UI", "HTML, CSS and JavaScript pages: login/register, upload, files, share, receive and AI study.", "client"),
        node("api", "Express API", "Node.js + Express routes. Protected routes validate the Supabase bearer token.", "server"),
        node("storage", "Supabase Storage", "Uploaded files are stored in the private sharex-files bucket via Multer.", "data"),
        node("db", "Supabase Postgres", "files and shares tables store metadata, ownership and share tokens.", "data"),
        node("auth", "Supabase Auth", "User identity for protected file, share and receive routes.", "external"),
        node("ai", "AI study layer", "pdf-parse extracts document text; the OpenAI SDK powers study assistance.", "ai"),
      ],
      flow: [
        flow("web", "api", "JSON / multipart requests"),
        flow("api", "auth", "Verify bearer token"),
        flow("api", "storage", "Upload file"),
        flow("api", "db", "File + share metadata"),
        flow("api", "ai", "Extract + study"),
      ],
    },
    stack: [
      "HTML",
      "CSS",
      "JavaScript",
      "Node.js",
      "Express",
      "Supabase Auth",
      "Supabase Storage",
      "PostgreSQL",
      "Multer",
      "OpenAI SDK",
      "pdf-parse",
    ],
    database: [
      { name: "files", purpose: "Owner, file name, bucket path, MIME type, category and size." },
      { name: "shares", purpose: "Share token, referenced file and expiration handling." },
    ],
    challenges: [
      "File operations touch both Storage and Postgres, so the backend must keep them transactional: validate the user, then upload/delete storage objects and rows together.",
      "There are no automated tests in the repository yet — validation is currently manual.",
    ],
    lessons: [
      "Working with bearer-token authentication and row-level security across a vanilla-JS frontend and Express API.",
      "Keeping frontend routes and API response shapes consistent as the feature set grows.",
    ],
    future: [
      "Add automated tests around the API and AI endpoints.",
      "Strengthen share-link expiry and per-file permissions.",
      "Document verified screenshots and the final deployment URL.",
    ],
    github: "https://github.com/udaysaireddy18/shareX",
    demo: "https://udaysaireddy18.github.io/shareX/",
    experience: "sharex-flow",
    evidenceNote: "Public repository and GitHub Pages link verified. AI features are part of the repository; treat the live demo as a work in progress.",
  },
  {
    slug: "campus-navigator",
    title: "AR/3D Campus Navigator",
    shortTitle: "Campus Navigator",
    tagline: "Finding your way across campus, in three dimensions.",
    summary:
      "A concept for an augmented-reality and 3D campus wayfinding experience that helps visitors and new students locate buildings and routes.",
    status: "Concept",
    featured: false,
    year: "Concept",
    category: "AR · 3D · Pathfinding",
    problem:
      "New students and campus visitors can struggle to find buildings and navigate between them during busy academic days.",
    solution:
      "A proposed AR/3D navigator: a schematic campus map with selectable buildings and turn-by-turn routes, optionally overlaid in AR on a phone.",
    contribution:
      "Concept and proposed architecture. No public repository or working AR build is linked yet, so this is presented as a concept rather than a shipped product.",
    architectureNote: "Proposed architecture — not yet implemented publicly.",
    architecture: {
      nodes: [
        node("client", "AR / 3D client", "Mobile camera overlay plus an interactive 3D campus map.", "client"),
        node("path", "Pathfinding service", "A* or Dijkstra over a campus graph of walkways and entrances.", "server"),
        node("data", "Campus graph", "Buildings, floors, entrances, walkways and accessibility constraints.", "data"),
      ],
      flow: [flow("client", "path", "Start / destination"), flow("path", "data", "Graph queries"), flow("path", "client", "Route polyline")],
    },
    stack: ["Proposed: AR", "3D web graphics", "Graph pathfinding"],
    database: [
      { name: "buildings", purpose: "Proposed: name, code, coordinates and description." },
      { name: "walkways", purpose: "Proposed: graph edges with distance and accessibility flags." },
    ],
    challenges: ["Accurate campus geometry and reliable AR tracking on low-end phones are open problems."],
    lessons: ["Presenting the idea as a concept keeps the portfolio honest while the design is still forming."],
    future: ["Map a real campus graph, build a 3D web prototype and test pathfinding before adding AR."],
    github: null,
    demo: null,
    experience: "campus-map",
    evidenceNote: "Concept only — no public repository linked. The interactive map in this case study is an educational simulation with synthetic data.",
  },
  {
    slug: "saferoad-ai",
    title: "SafeRoad AI",
    shortTitle: "SafeRoad AI",
    tagline: "What if road hazards could be reported and understood in real time?",
    summary:
      "A concept for an AI-assisted road-safety reporting system where citizens and authorities share reports about potholes, poor lighting and other hazards.",
    status: "Concept",
    featured: false,
    year: "Concept",
    category: "AI · Civic technology",
    problem:
      "Road hazards are often reported through scattered channels, making it hard to see patterns or prioritise repairs.",
    solution:
      "A proposed reporting app that classifies hazard reports, clusters them by location and surfaces risk hotspots on a map for review.",
    contribution:
      "Concept and proposed system design. The interactive report demo on this page uses synthetic data and is not the product itself.",
    architectureNote: "Proposed architecture — not yet implemented publicly.",
    architecture: {
      nodes: [
        node("client", "Report client", "Photo + location submission from a phone.", "client"),
        node("api", "Report API", "Validates and stores reports, queues classification.", "server"),
        node("ai", "Classification", "Proposed image / text classifier for hazard type and severity.", "ai"),
        node("data", "Hotspot store", "Postgres + geospatial clustering for risk maps.", "data"),
      ],
      flow: [flow("client", "api", "Report"), flow("api", "ai", "Classify"), flow("ai", "data", "Tagged report"), flow("data", "api", "Hotspots"), flow("api", "client", "Map data")],
    },
    stack: ["Proposed: AI classification", "Geospatial mapping", "Web dashboard"],
    database: [
      { name: "reports", purpose: "Proposed: hazard type, severity, coordinates, timestamp and status." },
      { name: "hotspots", purpose: "Proposed: clustered risk areas derived from reports." },
    ],
    challenges: ["Avoiding false reports and protecting reporter privacy."],
    lessons: ["Civic AI needs explainability and human review before automated decisions."],
    future: ["Prototype a small computer-vision classifier and a synthetic reporting workflow."],
    github: null,
    demo: null,
    experience: "road-reports",
    evidenceNote: "Concept only — no public repository linked. Road reports shown in the demo are synthetic.",
  },
  {
    slug: "matrix-operating-system",
    title: "Matrix Operating System",
    shortTitle: "Matrix OS",
    tagline: "A C++ operating-system project with a terminal-first soul.",
    summary:
      "An operating-system project written in C++, exploring process scheduling, memory management and a virtual file system.",
    status: "In Development",
    featured: false,
    year: "In progress",
    category: "C++ · Operating systems",
    problem:
      "Operating-system concepts such as scheduling, paging and file-system structure are easier to understand when you can watch them work.",
    solution:
      "A C++ project described as Matrix Operating System, with a terminal-like interface for interacting with simulated OS subsystems.",
    contribution:
      "C++ development project. No public repository is linked yet, so this page documents the concept and links to the browser-based OS lab instead.",
    architectureNote: "Based on the project description. The OS lab in the Engineering dimension is a separate educational simulation.",
    architecture: {
      nodes: [
        node("shell", "Terminal shell", "Command loop for file and process operations.", "client"),
        node("kernel", "C++ core", "Scheduler, process table and memory manager.", "server"),
        node("vfs", "Virtual file system", "In-memory files and directories.", "data"),
      ],
      flow: [flow("shell", "kernel", "Commands"), flow("kernel", "vfs", "File operations"), flow("vfs", "kernel", "Results")],
    },
    stack: ["C++"],
    database: [
      { name: "Virtual file system", purpose: "In-memory hierarchy of files and directories (proposed)." },
      { name: "Process table", purpose: "Process ID, burst time, priority and memory allocation (proposed)." },
    ],
    challenges: ["Keeping simulated subsystems cohesive while the project is still in development."],
    lessons: ["OS scheduling algorithms are much clearer once you trace each ready-queue transition by hand."],
    future: ["Publish the repository, add screenshots from the terminal and document the implemented subsystems."],
    github: null,
    demo: null,
    experience: "matrix-terminal",
    evidenceNote: "In development — repository not yet public. The terminal below is an educational simulation, not the C++ program.",
  },
  {
    slug: "bank-management-system",
    title: "Bank Management System",
    shortTitle: "SecureBank",
    tagline: "A database-backed banking project built around RLS.",
    summary:
      "A B.Tech CSE DBMS project: a bank management web app with a vanilla frontend, an Express REST API and Supabase Postgres with role-based dashboards.",
    status: "Completed",
    featured: false,
    year: "2026",
    category: "DBMS · Full-stack",
    problem: "A DBMS course project needs real relational modelling and real access control — not just CRUD screens.",
    solution:
      "SecureBank provides admin and customer dashboards for customers, accounts, deposits, withdrawals, transfers and transaction history, with Supabase Auth and Row Level Security.",
    contribution:
      "Built the full project: HTML/CSS/JS frontend, Node.js + Express backend, Supabase PostgreSQL schema, stored functions, RLS policies, sample data and deployment configuration.",
    architectureNote: "Verified from the public BankMangementSystem README and repository.",
    architecture: {
      nodes: [
        node("ui", "Static frontend", "No-framework HTML/CSS/JS pages for login, dashboard, customers, accounts, transactions, transfers and profile.", "client"),
        node("api", "Express API", "Serves the app and typed REST endpoints; injects Supabase config at runtime.", "server"),
        node("db", "Supabase Postgres", "Customers, accounts, transactions and transfers with stored functions and RLS.", "data"),
        node("auth", "Supabase Auth", "Role-based access for admin and customer users.", "external"),
      ],
      flow: [
        flow("ui", "api", "fetch()"),
        flow("api", "auth", "Sessions"),
        flow("api", "db", "SQL / RPC"),
      ],
    },
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "Supabase Auth", "Supabase Postgres", "Row Level Security"],
    database: [
      { name: "customers", purpose: "Customer records linked to auth users." },
      { name: "accounts", purpose: "Bank accounts owned by customers with balances." },
      { name: "transactions", purpose: "Deposits, withdrawals and transfers with history." },
      { name: "transfers", purpose: "Inter-account transfer records." },
    ],
    challenges: [
      "Designing RLS policies and stored functions so customers only see their own records while admins can manage the bank.",
      "Avoiding committed keys by injecting Supabase configuration from the backend at runtime.",
    ],
    lessons: [
      "Row Level Security is application logic — it deserves the same care as API routes.",
      "Stored functions keep multi-step money movement consistent.",
    ],
    future: ["Add automated API tests and audit logging for administrative actions."],
    github: "https://github.com/udaysaireddy18/BankMangementSystem",
    demo: "https://bank-mangement-system-theta.vercel.app",
    experience: "bank-ledger",
    evidenceNote: "Completed course project with a public repository and live demo (verified from GitHub).",
  },
  {
    slug: "personal-finance-insights",
    title: "Personal Finance Insights",
    shortTitle: "Finance Insights",
    tagline: "Turning spending noise into a clear monthly picture.",
    summary:
      "A concept for an analytics dashboard that categorises personal transactions and highlights spending patterns with clear, explainable visuals.",
    status: "Concept",
    featured: false,
    year: "Concept",
    category: "Data analytics · Dashboard",
    problem: "Monthly spending is hard to reason about when transactions are scattered across statements and apps.",
    solution:
      "A proposed dashboard that groups transactions into categories, tracks month-over-month trends and explains each insight in plain language.",
    contribution:
      "Concept and proposed data model. The dashboard on this page uses sample data and is clearly labelled as a demonstration.",
    architectureNote: "Proposed architecture — not yet implemented publicly.",
    architecture: {
      nodes: [
        node("client", "Dashboard", "Interactive charts and category breakdowns.", "client"),
        node("api", "Insights API", "Aggregates categories and monthly trends.", "server"),
        node("data", "Transaction store", "Normalised transactions and categories.", "data"),
      ],
      flow: [flow("client", "api", "Date range"), flow("api", "data", "Aggregate"), flow("api", "client", "Insights")],
    },
    stack: ["Proposed: data analytics", "Dashboard visualisation"],
    database: [
      { name: "transactions", purpose: "Proposed: amount, date, merchant and category." },
      { name: "categories", purpose: "Proposed: category names, budgets and colours." },
    ],
    challenges: ["Categorising messy merchant descriptions accurately."],
    lessons: ["An insight is only useful if the person reading it can see which transactions produced it."],
    future: ["Build an importer for a standard CSV statement format and validate categories on real data."],
    github: null,
    demo: null,
    experience: "finance-dashboard",
    evidenceNote: "Concept only — no public repository linked. All figures in the demo are synthetic.",
  },
];

export const featuredProject = projects.find((p) => p.featured) ?? projects[0];
export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

export const photographyCategories = [
  "Nature",
  "Portrait",
  "Street",
  "Architecture",
  "Travel",
  "Cinematic",
  "Black and White",
] as const;

/**
 * No personal photographs have been supplied yet. These procedural sample
 * plates are clearly marked "SAMPLE" in the UI and must be replaced through
 * /admin (or this array) with Uday's own photographs.
 */
export const samplePhotos: Photo[] = photographyCategories.map((category, i) => ({
  id: `sample-${category.toLowerCase().replace(/\s+/g, "-")}`,
  title: `${category} — sample plate`,
  category,
  src: `/photography/samples/sample-${i + 1}.svg`,
  width: 1200,
  height: 1500,
  alt: `Abstract procedural sample plate for the ${category} category. Not a photograph.`,
  isSample: true,
}));

/** Real photographs only. Kept empty until original work is uploaded. */
export const photos: Photo[] = [];

export const certificationsNote =
  "Open a credential to check its record with Google Cloud or Coursera.";

export const sampleDataDisclaimer = "Synthetic sample data for demonstration only.";
