# Megan Portfolio

A static portfolio for Megan, built with Astro and designed for deployment on Cloudflare Workers.

## Commands

Use Node 22.23.4 or newer and npm.

```sh
npm ci
npm run build
npx playwright install --with-deps chromium firefox webkit
npm test
```

`npm run dev` starts Astro for content development. To test the static assets,
build first and run `npx wrangler dev --local`, then check
`curl -i http://127.0.0.1:8787/resume`: it should return `302` and
`Location: /#resume`. Astro's preview server does not apply Cloudflare's rules.

Astro renders the site at build time. Cloudflare serves the resulting static
files without running Worker code per request; `_redirects` and `_headers`
provide the redirect and cache policy.

## Cloudflare releases

The following steps require the owner's Cloudflare account and approval. Do not
create a Worker, deploy, or connect a domain without approval. No resources are
created by this repository or its CI. **Before publishing any staging or
preview URL**, the owner must arrange and verify Cloudflare access protection
for every staging, workers.dev, and version-preview URL, or disable any URL
that cannot be protected. These files no longer send `noindex`; an unprotected
preview is publicly accessible and may be indexed.

1. **One-time bootstrap:** Choose and confirm the Worker name in
   `wrangler.jsonc`, authenticate with `npx wrangler login`, and build the
   approved commit with `npm ci && npm run build`. Before connecting the live
   domain, run `npx wrangler deploy` once. This creates **and deploys** the
   initial version; `versions upload` cannot create a new Worker. Record its
   version ID. Verify the initial deployment and rollback flow on the
   workers.dev URL before any cutover.
2. **Upload:** Merge the approved `main` commit to `production` by PR. Build
   that exact commit with `npm ci && npm run build`, then run
   `npx wrangler versions upload --message "commit <full-commit-sha>"`.
   Save the returned version ID and its commit SHA. Uploading does not promote
   the version. An owner may instead configure Cloudflare Workers Builds to
   run these commands on `production`; do not configure automatic deployment.
3. **Review and promote:** Confirm CI passed for the exact commit, review the
   uploaded version's preview URL, and record the currently deployed version
   with `npx wrangler deployments list`. Run
   `npx wrangler versions deploy <version-id>@100` and confirm the prompt.
   Check the deployed site and redirect.
4. **Roll back:** Identify the previous deployed version with
   `npx wrangler deployments list`, then run
   `npx wrangler rollback <previous-version-id>` and confirm. Verify the site
   again. Rollback does not undo changes to external data or resources.

Both `meganarseneau.com` and `www.meganarseneau.com` receive the same static
responses. Connecting both hostnames and choosing whether one redirects to
the other are separate cutover tasks; no DNS or Cloudflare configuration is
created here. Confirm the Wix URL inventory before making the provisional
`/resume` redirect permanent.

The root HTML page and `.html` and `.pdf` paths require revalidation; other
paths cache for one day. `_headers` matches URL paths rather than content
types, so add revalidation rules and tests if additional extensionless HTML
routes or differently named PDF paths are introduced.

## Project structure

- `src/content/site.ts`: shared site identity and description data.
- `src/layouts/BaseLayout.astro`: page metadata, structured data, and shared document markup.
- `src/pages/index.astro`: the single-page portfolio route.
- `public/_redirects` and `public/_headers`: redirect and cache policy.
- `wrangler.jsonc`: static asset deployment configuration.
- `tests/`: browser and static asset behavior checks.
- `src/styles/global.css`: shared CSS variables and baseline styles.
- `public/`: static files such as `robots.txt`.
