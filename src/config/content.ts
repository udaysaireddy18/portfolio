import { avatarUrl } from "./avatar";
import type { Content } from "@/types/content";

/**
 * Central content. The public site renders from here until a database is
 * configured; `npm run seed:generate` turns this same file into the SQL seed.
 * Every statement is either supplied by Uday or visible in his public repos.
 */
export const content: Content = {
  profile: {
    fullName: "Medapati Uday Sai Reddy",
    displayName: "Uday Sai Reddy",
    roles: ["Software Developer", "Photographer"],
    tagline: ["I write code to build worlds.", "I use a camera to remember them."],
    intro:
      "I am Medapati Uday Sai Reddy, a Computer Science student at Aditya University with a passion for software development, intelligent applications and photography. I enjoy exploring how technology and creativity can come together to solve meaningful problems.",
    ambitions:
      "I want to become a software developer who can take an idea from data model to finished interface, and who treats how a thing feels as part of whether it works.",
    photographyInterest:
      "Photography is where I practise attention: light, timing and what to leave out of the frame. I edit video in Adobe Premiere Pro.",
    location: "Andhra Pradesh, India",
    email: "udaysaireddy181@gmail.com",
    github: "https://github.com/udaysaireddy18",
    linkedin: "https://www.linkedin.com/in/uday-sai-reddy-medapati-b09328425/",
    portraitUrl: avatarUrl,
    currentlyLearning: "Speech recognition, large language models and desktop automation",
  },
  education: [
    {
      id: "diploma",
      degree: "Diploma",
      field: "Computer Science and Engineering",
      institution: "Aditya College of Engineering and Technology",
      period: "2023–2026",
      status: "completed",
      summary: "Three years of diploma study in Computer Science and Engineering.",
      details: [
        "The first formal step into programming, databases and systems.",
        "Led directly into the second year of the B.Tech programme.",
      ],
    },
    {
      id: "tecninit",
      degree: "Internship",
      field: "Python Full Stack and Web Development",
      institution: "TECNINIT, Hyderabad",
      period: "6 months",
      status: "completed",
      summary: "I spent six months at TECNINIT learning full-stack web development with Python.",
      details: ["I gained hands-on experience with both the browser and server sides of web applications."],
    },
    {
      id: "btech",
      degree: "B.Tech",
      field: "Computer Science and Engineering",
      institution: "Aditya University",
      period: "2026–present · Second year",
      status: "current",
      summary: "I joined the second year through lateral entry after completing my diploma.",
      details: [
        "My coursework includes data structures, database management systems, operating systems and computer networks.",
        "Completed Coursera courses authorised by Aditya University in Database Management Systems and Agile Software Engineering.",
      ],
    },
  ],
  skills: [
    { id: "programming", name: "Programming", skills: ["C", "C++", "Python", "JavaScript"] },
    { id: "frontend", name: "Frontend", skills: ["HTML", "CSS", "JavaScript"] },
    { id: "data", name: "Databases and backend", skills: ["MySQL", "Supabase", "Firebase"] },
    { id: "tools", name: "Development tools", skills: ["Git", "GitHub", "VS Code", "Vercel", "Render"] },
    { id: "additional", name: "Also", skills: ["Data Analytics", "Photography", "Adobe Premiere Pro"] },
  ],
  interests: ["Software development", "Intelligent applications", "Photography", "Video editing", "Data analytics"],
  projects: [
    {
      slug: "sharex",
      title: "ShareX",
      status: "In Development",
      statusNote: "The app is deployed. The share-link flow is still being finished.",
      featured: true,
      summary:
        "Students share files through private links and receive them in an inbox. The AI study tools summarise PDFs, answer questions and find related notes.",
      problem:
        "Study material moves between students through chat apps, where it is hard to control, hard to find again, and arrives with no help in understanding it.",
      solution:
        "ShareX keeps files in a private library, hands them over through a link that can expire, and adds study tools that read a document: summaries, tags, questions and semantic search.",
      contribution:
        "Design and development by Uday. Every commit in the public repository history is his, covering the browser client, the Express API, the SQL migrations and the AI routes.",
      stack: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "Multer", "Supabase", "PostgreSQL", "pgvector", "Groq", "Gemini embeddings", "pdf-parse"],
      architecture: {
        nodes: [
          { id: "client", label: "Browser client", detail: "Plain HTML, CSS and JavaScript pages for sign-in, upload, files, receive and the AI hub.", x: 8, y: 50 },
          { id: "api", label: "Express API", detail: "Validates the bearer token on every protected route and returns predictable JSON.", x: 36, y: 50 },
          { id: "auth", label: "Supabase Auth", detail: "Issues and verifies the session token.", x: 36, y: 12 },
          { id: "storage", label: "Storage bucket", detail: "File contents, uploaded through Multer with a 10 MB limit.", x: 68, y: 14 },
          { id: "db", label: "PostgreSQL", detail: "File records, share tokens, analyses and vector embeddings.", x: 92, y: 50 },
          { id: "ai", label: "AI layer", detail: "pdf-parse extracts text, Groq runs the language model, Gemini produces 768-dimension embeddings.", x: 68, y: 88 },
        ],
        edges: [
          { from: "client", to: "auth", label: "sign in" },
          { from: "client", to: "api", label: "JSON + bearer token" },
          { from: "api", to: "auth", label: "verify user" },
          { from: "api", to: "storage", label: "store file" },
          { from: "api", to: "db", label: "rows, share tokens" },
          { from: "api", to: "ai", label: "extracted text" },
          { from: "ai", to: "db", label: "embeddings" },
        ],
      },
      database: [
        { name: "files", columns: ["id", "user_id", "file_name", "category", "file_type", "file_size", "download_count"] },
        { name: "shares", columns: ["id", "file_id → files", "share_token", "expired_at"], note: "expired_at is null for links that never expire" },
        { name: "file_analyses", columns: ["id", "file_id → files", "summary", "tags[]", "classification", "key_points[]"], note: "Caches AI results per file" },
        { name: "file_embeddings", columns: ["id", "file_id → files", "content_chunk", "embedding vector(768)", "chunk_index"], note: "HNSW cosine index" },
        { name: "ai_chats", columns: ["id", "file_id → files", "user_id", "role", "message"] },
      ],
      challenges: [
        {
          title: "Changing embedding providers",
          body: "The first schema stored 1,536-dimension vectors for OpenAI. Moving to free-tier providers meant 768 dimensions, so a second migration drops the index and search function, resizes the column and rebuilds both.",
        },
        {
          title: "Search that still works without vectors",
          body: "Semantic search returns nothing for files that were never indexed. The API now falls back to filename search and offers a re-index action.",
        },
        {
          title: "Two sources of truth",
          body: "A file is an object in storage and a row in a table. Upload and delete have to treat them as one operation, or one of them is orphaned.",
        },
      ],
      lessons: [
        "An embedding model is a schema decision. Its dimension ends up in column types, indexes and functions.",
        "Row Level Security keeps ownership rules in the database, where a forgotten check in one route cannot bypass them.",
      ],
      future: ["Finish the public download route for shared links", "Automated tests for the share and expiry rules", "Per-file permissions"],
      screenshots: [
        { url: "/projects/sharex-cover.webp", alt: "ShareX home page with the headline Share Files. Share Knowledge." },
      ],
      github: "https://github.com/udaysaireddy18/shareX",
      demo: "https://udaysaireddy18.github.io/shareX/",
      experience: "sharex",
      experienceNote: "A model of the ShareX workflow that runs in your browser. No file leaves this page.",
    },
    {
      slug: "coloursflux",
      title: "ColoursFlux",
      status: "Prototype",
      statusNote:
        "Live in demo mode with illustrative sample content. The public PWA works offline; the organiser dashboard needs a Supabase project and confirmed festival data before launch.",
      featured: true,
      summary:
        "An offline-first festival companion for Colours 2K27 at Aditya University. Visitors keep the schedule, campus map, stalls and announcements after signal drops, while organisers manage content from a separate dashboard.",
      problem:
        "A festival schedule, campus map, stalls and notices are only useful if they still work while people move around a crowded campus with weak mobile signal.",
      solution:
        "ColoursFlux is a static, installable web app with a service-worker app shell and an IndexedDB data cache. A separate network-only dashboard talks straight to Supabase, with row-level security guarding every role and content type.",
      contribution:
        "Design and development by Uday, covering the public PWA, offline storage and sync states, the organiser dashboard, and the Supabase schema, policies and storage rules.",
      stack: ["HTML", "CSS", "JavaScript", "ES modules", "Service Worker", "IndexedDB", "Supabase", "PostgreSQL", "Row Level Security"],
      architecture: {
        nodes: [
          { id: "visitor", label: "Visitor browser", detail: "Static HTML, CSS and ES modules read cached data first, then refresh it in the background.", x: 10, y: 50 },
          { id: "worker", label: "Service worker", detail: "Precaches the app shell and serves navigations network-first, then cache, then offline.html.", x: 34, y: 14 },
          { id: "cache", label: "IndexedDB cache", detail: "Keeps the public festival dataset for instant renders and offline use.", x: 34, y: 84 },
          { id: "supabase", label: "Supabase", detail: "Auth, PostgreSQL and Storage protected by row-level security using only the public anon key.", x: 62, y: 50 },
          { id: "admin", label: "Admin dashboard", detail: "A network-only organiser dashboard for events, locations, vendors, offers, notices, sponsors and team roles. Never cached offline.", x: 86, y: 14 },
          { id: "storage", label: "Storage bucket", detail: "Public festival images limited to 2 MB and cached by the service worker in a bounded list.", x: 86, y: 84 },
        ],
        edges: [
          { from: "visitor", to: "worker", label: "navigate" },
          { from: "visitor", to: "cache", label: "read cached data" },
          { from: "visitor", to: "supabase", label: "REST refresh + sign in" },
          { from: "worker", to: "cache", label: "precache shell" },
          { from: "admin", to: "supabase", label: "authenticated CRUD + RLS" },
          { from: "supabase", to: "storage", label: "media URLs" },
        ],
      },
      database: [
        { name: "app_config", columns: ["id", "festival_name", "tagline", "festival_start", "festival_end", "timezone", "contact_email", "data_version"], note: "Singleton row that drives the countdown, footer and contacts" },
        { name: "events", columns: ["id", "title", "slug", "category", "event_date", "start_time", "end_time", "location_id", "status"], note: "Public sees published and cancelled events; drafts stay dashboard-only" },
        { name: "locations", columns: ["id", "name", "location_type", "map_x", "map_y", "is_published"], note: "Pins on the stylised campus map" },
        { name: "vendors", columns: ["id", "name", "category", "location_id", "approval_status", "is_sample"], note: "Only approved vendors appear publicly" },
        { name: "offers", columns: ["id", "vendor_id", "title", "valid_from", "valid_until", "status"], note: "Active, unexpired offers for approved vendors" },
        { name: "announcements", columns: ["id", "title", "message", "priority", "status", "published_at", "expires_at"], note: "Published, unexpired notices; publish time is set by a trigger" },
        { name: "sponsorships", columns: ["id", "sponsor_name", "placement", "status", "is_paid"], note: "Manual payment verification; no payment processing" },
        { name: "profiles", columns: ["id", "email", "full_name", "role"], note: "Roles: admin, editor, viewer. The last admin is protected by a trigger" },
        { name: "activity_log", columns: ["id", "table_name", "action", "summary", "actor_email", "created_at"], note: "Written by database triggers, never by the browser" },
      ],
      challenges: [
        {
          title: "Offline data that stays honest",
          body: "Cached data renders immediately and then refreshes in the background. When that sync fails, the page says it is showing saved data instead of quietly passing stale content off as live.",
        },
        {
          title: "Keeping the dashboard out of the cache",
          body: "The service worker precaches the public shell, but /admin/, Supabase REST and Auth traffic are never cached. An organiser editing stale data offline would be worse than waiting for signal.",
        },
        {
          title: "Permissions enforced below the interface",
          body: "The dashboard writes straight to Supabase PostgREST. Row-level security policies decide what an admin, editor or viewer may read and write, and a failed write keeps its dialog open with the field highlighted.",
        },
      ],
      lessons: [
        "Offline-first is a caching policy, not just an installable manifest: some traffic must explicitly never be cached.",
        "Row Level Security keeps role rules in the database, so a hidden button is never the security boundary.",
      ],
      future: [
        "Connect a Supabase project and replace the illustrative sample data",
        "Confirm official festival dates, campus map pins, vendors, contacts and pricing with the organisers",
        "Run the documented RLS and offline test matrix before sharing the QR code",
      ],
      screenshots: [
        { url: "/projects/coloursflux-cover.webp", alt: "ColoursFlux home page showing the headline Feel the Flow. Live the Colours. and the festival countdown." },
      ],
      github: "https://github.com/udaysaireddy18/coloursflux",
      demo: "https://www.coloursflux.udaysaireddy.dev/",
      experience: null,
      experienceNote: "",
    },
  ],
  archive: [],
  certificates: [
    { id: "gcp-core-infrastructure", title: "Google Cloud Fundamentals: Core Infrastructure", issuer: "Google Cloud", date: null, imageUrl: null, pdfUrl: null, verifyUrl: "https://www.skills.google/public_profiles/43b1df38-b483-49c2-bdc3-2469b9eed201/badges/28633616" },
    { id: "prompt-engineering", title: "Advanced Prompt Engineering for Everyone", issuer: "Vanderbilt University", via: "Coursera", date: "2026-09-28", imageUrl: "/certificates/advanced-prompt-engineering.webp", pdfUrl: "/certificates/advanced-prompt-engineering.pdf", verifyUrl: "https://coursera.org/verify/39M0KK4LFOJJ" },
    { id: "agile", title: "Agile Software Engineering", issuer: "Aditya University", via: "Coursera", date: "2026-09-16", imageUrl: "/certificates/agile-software-engineering.webp", pdfUrl: "/certificates/agile-software-engineering.pdf", verifyUrl: "https://coursera.org/verify/RF05O43V21HS" },
    { id: "dbms", title: "Database Management Systems", issuer: "Aditya University", via: "Coursera", date: "2026-09-07", imageUrl: "/certificates/database-management-systems.webp", pdfUrl: "/certificates/database-management-systems.pdf", verifyUrl: "https://coursera.org/verify/TOLN6UOWBDYA" },
  ],
  photoCategories: ["Nature", "Portrait", "Street", "Architecture", "Travel", "Cinematic", "Black and White"],
  photos: [],
};
