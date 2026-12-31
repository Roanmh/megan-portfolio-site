import { expect, test } from "@playwright/test";
import { writeFile, unlink } from "node:fs/promises";

test("resume redirects to the on-page section", async ({ page, request }) => {
  const response = await request.get("/resume", { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toBe("/#resume");
  expect(response.headers()["cache-control"]).toBe("no-cache");

  await page.goto("/resume");
  await expect(page).toHaveURL(/\/#resume$/);
  await expect(page.locator("#resume")).toBeVisible();
});

test("HTML revalidates and static assets are cached on both production hosts", async ({ request }) => {
  const page = await request.get("/");
  expect(page.headers()["cache-control"]).toBe("no-cache");

  const asset = await request.get("/robots.txt");
  expect(asset.headers()["cache-control"]).toBe("public, max-age=86400");
  for (const host of ["meganarseneau.com", "www.meganarseneau.com"]) {
    const response = await request.get("/", { headers: { Host: host } });
    expect(response.headers()["cache-control"]).toBe("no-cache");
    expect(response.headers()["x-robots-tag"]).toBeUndefined();
  }
});

test("PDF assets revalidate", async ({ request }, testInfo) => {
  const filename = `cache-test-${testInfo.project.name}.pdf`;
  const path = new URL(`../dist/${filename}`, import.meta.url);
  await writeFile(path, "test PDF");
  try {
    await expect.poll(async () => (await request.get(`/${filename}`)).status()).toBe(200);
    const response = await request.get(`/${filename}`);
    expect(response.headers()["cache-control"]).toBe("no-cache");
  } finally {
    await unlink(path);
  }
});
