import { test } from "node:test";
import assert from "node:assert/strict";
import { games, escapeHTML, safeURL } from "../src/data.js";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
test("three vehicles are normalized onto the road rather than floating or sinking", async () => {
  const manifest = JSON.parse(
    await readFile("public/models/neighborhood-manifest.json", "utf8"),
  );
  assert.equal(manifest.vehicles.length, 3);
  for (const vehicle of manifest.vehicles) {
    assert.ok(Math.abs(vehicle.ground_y - vehicle.expected_ground_y) < 0.001);
    assert.ok(vehicle.target_length <= 4.8);
  }
});
test("approved 360 renderer and courier model remain byte-for-byte unchanged", async () => {
  const baseline = JSON.parse(
    await readFile("verification/city/preserved-baseline.json", "utf8"),
  );
  for (const [path, hash] of Object.entries(baseline))
    assert.equal(
      createHash("sha256")
        .update(await readFile(path))
        .digest("hex"),
      hash,
      path,
    );
});
test("HTML and dangerous URL inputs are escaped or rejected", () => {
  assert.equal(
    escapeHTML('<script>"x"</script>'),
    "&lt;script&gt;&quot;x&quot;&lt;/script&gt;",
  );
  assert.equal(safeURL("javascript:alert(1)"), "");
});
test("only released games have store links", () => {
  assert.equal(games.find((g) => g.id === "limora").platforms.length, 0);
  assert.equal(games.filter((g) => g.platforms.length === 2).length, 2);
  for (const g of games) for (const p of g.platforms) assert.ok(safeURL(p.url));
});
test("runtime has no Supabase client or API configuration", async () => {
  for (const file of ["src/main.js", "src/worlds.js", "index.html"])
    assert.doesNotMatch(
      await readFile(file, "utf8"),
      /supabase-js|VITE_SUPABASE|sb_publishable_|createClient\(/,
    );
});
test("web model is an actual self-contained GLB under 1 MB", async () => {
  const file = await readFile("public/models/hba-courier.glb");
  assert.equal(file.subarray(0, 4).toString(), "glTF");
  assert.ok(file.length < 1024 * 1024);
  const metadata = JSON.parse(
    await readFile("public/models/manifest.json", "utf8"),
  );
  assert.ok(metadata.assets.includes("CourierHeadShell.fbx"));
});
