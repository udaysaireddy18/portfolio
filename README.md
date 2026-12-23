# THE FIFTH DIMENSION

The interactive portfolio of Medapati Uday Sai Reddy. One reflective ring, five dimensions, thirty laboratories.

## Run it

Needs Node 20.9 or later. Node 22 is recommended, because Supabase's client is dropping Node 20.

```bash
npm install
npx playwright install chromium   # only for the browser tests
npm run dev                       # http://localhost:3000
```

No keys are needed. Without them the site uses the content in `src/config/content.ts`, the assistant searches the site instead of calling a model, and the contact form says that messages cannot be delivered yet.

To try the admin on your own computer, put this in `.env.local`, run `npm run db:local`, then open `/admin`:

```
LOCAL_DB=1
LOCAL_ADMIN_PASSWORD=choose-one
```

That runs real Postgres inside Node with the same migrations and security policies as production.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm test` | Unit and integration tests |
| `npm run test:e2e` | Browser tests against a production build. Run `npm run build` first |
| `npm run typecheck` | TypeScript |
| `npm run seed:generate` | Rewrite the SQL seed from the content file |
| `npm run perf -- http://localhost:3000` | Measure a running build |

## Where things are

| Path | Contents |
| --- | --- |
| `src/config/content.ts` | Every word about Uday. Edit this, or use `/admin` once a database is connected |
| `src/app` | Pages and API routes |
| `src/components/three`, `src/shaders` | The 3D scene |
| `src/components/laboratory` | Laboratory interfaces |
| `src/lib/algorithms`, `src/lib/graphics/demos` | The logic behind them, without interface code |
| `src/lib/ai` | Knowledge base, search, offline answers, recruiter report |
| `src/services` | Server only: database, sign-in, AI providers, uploads |
| `supabase` | Migrations, security policies, seed |

## More

[Architecture](docs/architecture.md) · [Deploying](docs/deploy.md) · [Supabase](docs/supabase.md) · [Replacing assets](docs/assets.md) · [Testing](docs/testing.md) · [Performance](docs/performance.md) · [Tasks and what is left](TASKS.md)
