# The Fifth Dimension

Medapati Uday Sai Reddy’s portfolio, built with Next.js, React and TypeScript.

## Local development

Run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). The first build downloads Google Fonts.

The local content and portfolio search work without external services. See `.env.example` for optional configuration. Keep credentials in `.env.local`.

## Editing the portfolio

- Edit profile, education, skills, credentials and projects in `src/config/portfolio.ts`. Pages with configured Supabase content may use published records instead.
- Store résumé and credential PDFs under `public/resume` and `public/certificates`.
- The gallery uses labelled samples until original photographs are published.
- The home sculpture is drawn in `src/components/home/HeroCore.tsx`. Use the arrows to change shapes or drag horizontally to rotate.

## Checks

Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`.

## GitHub

The `fifth-dimension` branch is excluded from automatic Vercel deployments in `vercel.json`. This exclusion only covers that branch. Merging into a deployment-enabled branch can publish the site.
