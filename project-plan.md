# Megan portfolio plan v1.1

## Scope

Build a custom single-page portfolio for Megan, a stage theater actor, replacing her Wix site on the existing domain.

- Include headshots and other photos, videos, reviews, a resume, Instagram and a `mailto:` link.
- Use no more than 20 high-quality photos. Decide section order and grouping during design.
- No contact form or backend. You manage content.
- Use section anchors. Provisionally, `/resume` will redirect with a 302 to `/#resume`; confirm this against the Wix URL inventory. A separate resume page may be considered later for SEO.

## Design

- Use Penpot's free cloud plan and its [remote MCP server](https://help.penpot.app/mcp/).
- Test the connection in a scratch file: the agent reads and creates a frame, you edit it, and the agent reads it back.
- You supply references and make design decisions. The agent proposes new frames and asks when direction is missing.
- Review mobile and desktop frames together. Place approved frames on an `Approved` page and export a backup after each approval.

## Build

- **Stack:** Astro with build-time static output on Cloudflare Workers static assets, without a per-request Worker script. Keep React available as an escape hatch; add it only if needed and approved.
- **Screens:** Design mobile first. Check widths of 360, 390, 768, 1024, 1440 and 1920 px, plus short landscape.
- **Accessibility:** Check keyboard and screen-reader navigation, contrast, image alternatives and video captions.
- **Speed:** Target LCP ≤ 2.5s, INP ≤ 200ms and CLS ≤ 0.1 at the 75th percentile of real visits, separately for mobile and desktop. Use lab tests as an early check when field data is insufficient.
- **Media:** Serve responsive image sizes and modern formats, prioritize the hero image, lazy-load below-the-fold images and load video embeds on interaction.
- **Caching:** Revalidate HTML and the resume PDF on each visit; cache other assets for one day.
- **SEO and AI search:** Provide a title, description, canonical URL, social preview image, sitemap, `robots.txt` and appropriate `ProfilePage`/`Person` structured data. Keep important facts in page text.
- **Crawlers:** Allow search, user-requested visits and, for now, AI training.
- **Measurement:** Use Search Console; consider Cloudflare Web Analytics.

## Resume: separate process

Try the existing Google Doc as is before selecting a conversion method.

The result must:

- Show readable, indexable text integrated into the site's design.
- Offer a PDF download matching the on-page content.
- Have a simple, documented update and review flow. Manual steps are acceptable.

Test these requirements with the existing resume before committing to the approach.

## Workflow and releases

1. Feature branches start from `main`, the default and staging branch, and return by PR.
2. CI builds and tests PRs and merges to `main`, including Chromium, Firefox and WebKit.
3. You merge `main` into `production` by PR when ready.
4. Cloudflare uploads the production build without publishing it. You promote the version manually after confirming that its exact commit passed CI and reviewing it.
5. Roll back by promoting the previous version.

A new Worker requires an initial deployment before `wrangler versions upload` can be used. Bootstrap it separately before connecting the live domain; confirm the release and rollback flow during the proof of concept.

Protect preview and staging URLs with Cloudflare access controls instead of
adding `noindex`. Before publishing, the owner must verify protection for all
staging, workers.dev, and version-preview URLs, or disable any URL that cannot
be protected. Until then, previews may be publicly accessible and indexable.

## Agent rules

- Ask before making design choices not covered by approved frames.
- Read the current frame before building from it. Do not change your frames or approved frames without asking.
- Keep content separate from markup, pass plain data to components and share CSS variables so React can be added cleanly.
- Never push directly to `main` or `production`.
- Every design, spike or decision issue must update this plan and any related documentation with its outcome before it is done. Include this step in the issue.

## Phases

You approve each phase. Resume work can run alongside design.

1. **Inventory:** Test Penpot; record Wix URLs, content, original media, search traffic and DNS.
2. **Design:** Collaborate on responsive Penpot frames.
3. **Proof of concept:** Validate the design approach, CI, previews and manual release flow.
4. **Real content:** Add and review content, media and metadata.
5. **Cutover:** Migrate the domain and verify the live site.
6. **Monitoring:** Watch search traffic and errors for 4–8 weeks.

## Checkpoints

**Before committing real content**

- [ ] Remove unwanted personal information, including photo location data.

**Before launch**

- [ ] Recheck all public files for personal information.
- [ ] Confirm photo permissions and credits.
- [ ] Reconfirm whether to allow AI training.

**Cutover**

- [ ] Check for domain email and copy MX and other DNS records before changing nameservers.
- [ ] Map old Wix URLs to relevant retained content; decide redirects and exceptions, including `/resume`.
- [ ] Set permanent redirects for moved URLs and keep them for at least a year.
- [ ] Connect `www` and apex so both reach the same site; choose the canonical
  host and set any `www`/apex redirect.
- [ ] Confirm Cloudflare crawler settings and submit the sitemap.

## Still open

- How many videos are there, and where are they hosted?
- Which profiles besides Instagram should be linked?
- Is Cloudflare Web Analytics acceptable?