import { test, expect } from "@playwright/test";
test("three branded city chapters share a single renderer while scrolling", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const supported = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  test.skip(!supported, "WebGL2 unavailable");
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const mode of ["intro", "ride", "outro", "intro"]) {
    const section = page.locator(`[data-city="${mode}"]`);
    await section.evaluate((el) =>
      scrollTo(
        0,
        el.getBoundingClientRect().top +
          scrollY +
          (el.offsetHeight - innerHeight) * 0.35,
      ),
    );
    await expect(section).toHaveAttribute("data-ready", "true", {
      timeout: 30000,
    });
    await expect(section.locator(".city-copy .eyebrow")).toContainText(
      "NOT A STUDIO",
    );
    expect(await page.locator(".site-world-backdrop canvas").count()).toBe(1);
  }
  expect(errors).toEqual([]);
  await page.goto("/#/games/hba");
  await expect(page.locator(".site-world-backdrop canvas")).toHaveCount(1);
});
test("city asset failure preserves approved 360 animation and store navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/models/hba-neighborhood.glb", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator('[data-city="intro"]')).toHaveAttribute(
    "data-fallback",
    "true",
    { timeout: 20000 },
  );
  await page
    .locator("#experience")
    .evaluate((el) =>
      scrollTo(0, el.getBoundingClientRect().top + scrollY + 2),
    );
  await expect(page.locator("#scene-host")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 20000 },
  );
  await page.goto("/#/games/hba");
  await expect(
    page.getByRole("link", { name: "Google Play", exact: true }),
  ).toBeVisible();
});
test("reduced motion keeps branded city content without loading a city renderer", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".city-journey")).toHaveCount(3);
  await expect(page.locator(".city-frame canvas")).toHaveCount(0);
  await expect(page.locator('[data-city="outro"] h2')).toHaveText(
    "not a studio.Sen de karış.",
  );
});
test("animated background covers opening and content with blended showroom boundaries", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const support = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  test.skip(!support, "WebGL2 unavailable");
  await expect(page.locator(".site-world-backdrop")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 30000 },
  );
  await expect(page.locator("body")).toHaveClass(/animated-site/);
  await page
    .locator("#experience")
    .evaluate((el) =>
      scrollTo(
        0,
        el.getBoundingClientRect().top + scrollY - innerHeight * 0.35,
      ),
    );
  await expect
    .poll(async () =>
      Number(
        await page
          .locator(".scene-sticky")
          .evaluate((el) => getComputedStyle(el).opacity),
      ),
    )
    .toBeGreaterThan(0);
  expect(
    Number(
      await page
        .locator(".scene-sticky")
        .evaluate((el) => getComputedStyle(el).opacity),
    ),
  ).toBeLessThan(1);
  await page
    .locator("#experience")
    .evaluate((el) =>
      scrollTo(0, el.getBoundingClientRect().top + scrollY + innerHeight),
    );
  await expect(page.locator(".site-world-backdrop")).toHaveAttribute(
    "data-covered",
    "true",
  );
  await page
    .locator("#games")
    .evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect(page.locator(".site-world-backdrop")).toHaveAttribute(
    "data-covered",
    "false",
  );
  expect(
    await page
      .locator(".community-section")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
  ).toBe("rgba(0, 0, 0, 0)");
});
