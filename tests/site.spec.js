import { expect, test } from "@playwright/test";
import worker from "../src/worker.js";

test("resume redirects to the on-page section", async ({ page, request }) => {
  const response = await request.get("/resume", { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toBe("/#resume");
  expect(response.headers()["x-robots-tag"]).toBe("noindex");

  await page.goto("/resume");
  await expect(page).toHaveURL(/\/#resume$/);
  await expect(page.locator("#resume")).toBeVisible();
});

test("preview pages are noindex and static assets are cached", async ({ request }) => {
  const page = await request.get("/");
  expect(page.headers()["x-robots-tag"]).toBe("noindex");
  expect(page.headers()["cache-control"]).toBe("no-cache");
  expect(await page.text()).not.toContain('content="index,follow"');

  const asset = await request.get("/robots.txt");
  expect(asset.headers()["cache-control"]).toBe("public, max-age=86400");
  expect(asset.headers()["x-robots-tag"]).toBe("noindex");

  const production = await request.get("/", { headers: { Host: "meganarseneau.com" } });
  expect(production.headers()["x-robots-tag"]).toBeUndefined();

  const missing = await request.get("/missing");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["x-robots-tag"]).toBe("noindex");
});

test("production remains indexable and PDF responses revalidate", async () => {
  const env = {
    PRODUCTION_HOST: "meganarseneau.com",
    ASSETS: {
      fetch: async (request) => new Response("asset", {
        headers: {
          "Content-Type": new URL(request.url).pathname.endsWith(".pdf")
            ? "application/pdf"
            : "text/html",
        },
      }),
    },
  };

  for (const host of ["meganarseneau.com", "preview.example.com"]) {
    for (const path of ["/", "/resume.pdf"]) {
      const response = await worker.fetch(new Request(`https://${host}${path}`), env);
      expect(response.headers.get("cache-control")).toBe("no-cache");
      expect(response.headers.get("x-robots-tag")).toBe(
        host === env.PRODUCTION_HOST ? null : "noindex",
      );
    }
  }
});
