# Megan Portfolio

A static portfolio for Megan, built with Astro and designed for deployment on Cloudflare Workers.

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Project structure

- `src/content/site.ts`: shared site identity and description data.
- `src/layouts/BaseLayout.astro`: page metadata, structured data, and shared document markup.
- `src/pages/index.astro`: the single-page portfolio route.
- `src/pages/resume.astro`: redirects `/resume` to `/#resume`.
- `src/styles/global.css`: shared CSS variables and baseline styles.
- `public/`: static files such as robots.txt and sitemap.xml.
