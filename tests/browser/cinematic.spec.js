import { test, expect } from "@playwright/test";
test("HBA model viewer rotates with keyboard accessible controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#/games/hba");
  const supported = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  test.skip(!supported, "WebGL2 unavailable");
  await page.locator("#model-viewer").scrollIntoViewIfNeeded();
  await expect(page.locator("#model-viewer")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 20000 },
  );
  const slider = page.getByRole("slider", { name: "Kuryeyi döndür" });
  await slider.fill("80");
  await expect(page.locator("#model-viewer")).toHaveAttribute(
    "data-world",
    "0",
  );
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("79");
});
test("3D scroll changes worlds and cleans up on navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const support = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  test.skip(!support, "WebGL2 unavailable on test engine");
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page
    .locator("#experience")
    .evaluate((el) =>
      scrollTo(0, el.getBoundingClientRect().top + scrollY + 1),
    );
  await expect(page.locator("#scene-host")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 20000 },
  );
  for (const index of [0, 1, 2, 0]) {
    await page
      .locator(`[data-world="${index}"].chapter`)
      .evaluate((el) =>
        scrollTo(
          0,
          el.getBoundingClientRect().top + scrollY + innerHeight * 0.25,
        ),
      );
    await expect(page.locator("#scene-host")).toHaveAttribute(
      "data-world",
      String(index),
    );
  }
  const calls = Number(
    await page.locator("#scene-host").getAttribute("data-draw-calls"),
  );
  expect(calls).toBeLessThan(50);
  await page.goto("/#/games/hba");
  await expect(page.locator("main h1")).toHaveText("HBA");
  await expect(page.locator("#scene-host canvas")).toHaveCount(0);
  await page.goto("/");
  await page
    .locator("#experience")
    .evaluate((el) =>
      scrollTo(0, el.getBoundingClientRect().top + scrollY + 1),
    );
  await expect(page.locator("#scene-host")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 20000 },
  );
  expect(errors).toEqual([]);
});
test("blocked 3D model gracefully falls back to actual game image", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/models/hba-courier.glb", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator("#scene-host")).toHaveAttribute(
    "data-fallback",
    "true",
    { timeout: 20000 },
  );
  await expect(page.locator(".scene-poster")).toBeVisible();
  await expect(page.locator("body")).toHaveClass(/reduced-motion/);
  await page.goto("/#/games/hba");
  await expect(
    page.getByRole("link", { name: "Google Play", exact: true }),
  ).toBeVisible();
});
test("motion toggle overrides system setting and restores an accessible mode", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#scene-host canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "3D deneyimi aç" }).click();
  await expect(page.locator("#motion-toggle")).toHaveText("Hareketi azalt");
  await page.locator("#motion-toggle").click();
  await expect(page.locator("body")).toHaveClass(/reduced-motion/);
  await expect(page.locator("#scene-host canvas")).toHaveCount(0);
});
