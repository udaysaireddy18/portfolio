# Testing

| Suite | Covers |
| --- | --- |
| `tests/unit` | Algorithms against known results, neural network gradients against numerical ones, the transformer against PyTorch, exposure optics, search, offline answers in three languages, terminal, content rules |
| `tests/integration` | Migrations and security policies on real Postgres; AI providers with simulated responses |
| `tests/e2e` | Every page on desktop and mobile: status, console errors, sideways overflow, WCAG 2.2 AA rules by axe. Also intro, no WebGL, no JavaScript, offline, camera, contact, assistant and the whole admin |

The browser tests start a production build on port 3100 with the embedded database. That needs about 900 MB while it is first created.

Set `E2E_URL` to test a deployed site. Leave out the admin file then: `E2E_URL=https://… npx playwright test pages flows`.

## Not covered by automation

- Real graphics cards and phones. Tests use software rendering, so frame rates have to be checked by hand.
- Real AI answers. The providers are simulated until a key is supplied.
- Supabase itself: Auth, Storage and Realtime. The policies are tested; the hosted services are not.
- Screen readers. Axe finds only some problems.
