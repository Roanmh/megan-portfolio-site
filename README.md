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

`npm run dev` starts Astro for content development. To test the actual Worker,
build first and run `npx wrangler dev --local`, then check
`curl -i http://127.0.0.1:8787/resume`: it should return `302` and
`Location: /#resume`. Astro's preview server does not run the Worker.

## Cloudflare releases

The following steps require the owner's Cloudflare account and approval. Do not
create a Worker, deploy, or connect a domain without approval. No resources are
created by this repository or its CI.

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

`PRODUCTION_HOST` in `wrangler.jsonc` is the only indexable hostname; it is
currently set to `meganarseneau.com`. Every other hostname, including staging,
workers.dev and version-preview URLs, receives `X-Robots-Tag: noindex`.
Previews are publicly accessible unless separately protected: noindex is not
access control. Keep staging on a different hostname and confirm the production
hostname before cutover. HTML and PDF responses require revalidation; other
successful assets are cached for one day.

## Project structure

- `src/content/site.ts`: shared site identity and description data.
- `src/layouts/BaseLayout.astro`: page metadata, structured data, and shared document markup.
- `src/pages/index.astro`: the single-page portfolio route.
- `src/worker.js`: handles `/resume`, indexing headers, and cache policy.
- `wrangler.jsonc`: Worker and static asset configuration.
- `tests/`: browser and Worker behavior checks.
- `src/styles/global.css`: shared CSS variables and baseline styles.
- `public/`: static files such as `robots.txt`.
