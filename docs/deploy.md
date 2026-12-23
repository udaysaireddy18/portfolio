# Deploying

## Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New, Project**, and import it. The framework is detected; keep the build settings.
3. Add the environment variables from `.env.example` that you need. `NEXT_PUBLIC_SITE_URL` and `HASH_SALT` are worth setting from the start.
4. Deploy.

`npm run build` downloads two MediaPipe models from Google. If that fails, the build still finishes and the computer vision laboratory reports that its model is missing.

Never set `LOCAL_DB` or `ALLOW_LOCAL_DB_IN_PRODUCTION` on Vercel.

## The domain udaysaireddy.dev

That address already serves your current portfolio. Check the new site on its `.vercel.app` address before moving it.

1. In the new Vercel project, open **Settings, Domains** and add `udaysaireddy.dev`. If the old project is in the same account, Vercel offers to move it.
2. Set the DNS records Vercel shows, if they differ from what you have.
3. Leave the subdomains (`rakshacall`, `arena11`, `youknow`, `coloursflux`) alone. They are separate projects.
4. Set `NEXT_PUBLIC_SITE_URL` to `https://udaysaireddy.dev` and redeploy, so links, the sitemap and sharing images use it.

## Other hosts

Any Node 20.9+ server works: `npm ci && npm run build && npm start`. Put it behind a proxy that sets `X-Forwarded-For` itself, because rate limits trust that header.

## Undoing a release

In Vercel, open **Deployments**, choose the previous one, and select **Promote to Production**.
