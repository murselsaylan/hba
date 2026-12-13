import { test, expect } from "@playwright/test";
test("static routes and all direct store links work without accounts", async ({
  page,
}) => {
  const errors = [],
    backend = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (/supabase\./.test(r.url())) backend.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "",
    "games",
    "games/hba",
    "games/holo",
    "games/limora",
    "community",
    "roadmap",
    "devlogs",
    "privacy",
    "hba",
    "admin",
    "profile",
  ]) {
    await page.goto("/#/" + path);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.goto("/#/games/hba");
  await expect(
    page.getByRole("link", { name: "Google Play", exact: true }),
  ).toHaveAttribute(
    "href",
    "https://play.google.com/store/apps/details?id=com.fitifiti.hamambocegi",
  );
  await expect(
    page.getByRole("link", { name: "App Store", exact: true }),
  ).toHaveAttribute("href", "https://apps.apple.com/app/id6834629150");
  await page.goto("/#/games/holo");
  await expect(
    page.getByRole("link", { name: "Google Play", exact: true }),
  ).toHaveAttribute(
    "href",
    "https://play.google.com/store/apps/details?id=com.hologame.holo",
  );
  await page.goto("/#/games/limora");
  await expect(
    page.getByRole("link", { name: "Google Play", exact: true }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(backend).toEqual([]);
  await expect(page.locator("input[type=email]")).toHaveCount(0);
});
test("external community and mobile links have valid targets", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/community");
  await expect(
    page.getByRole("link", { name: "Instagram’ı aç" }),
  ).toHaveAttribute("href", "https://instagram.com/notastudiotr");
  if (isMobile) {
    await page
      .locator(".bottom-nav")
      .getByRole("link", { name: "Oyunlar" })
      .click();
    await expect(page.locator(".game-card")).toHaveCount(3);
  }
  await expect(page.getByRole("button", { name: "Giriş yap" })).toHaveCount(0);
});
test("small phones and reduced motion keep content accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 360, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await expect(
      page.getByRole("button", { name: "3D deneyimi aç" }),
    ).toBeVisible();
    await expect(page.locator("#scene-host canvas")).toHaveCount(0);
  }
});
test("legacy test page remains accessible", async ({ page }) => {
  const r = await page.goto("/test.html");
  expect(r.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
});
