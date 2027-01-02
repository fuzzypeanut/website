import test from "node:test";
import assert from "node:assert/strict";
import { apps, articles, paths, slug, sections } from "../src/lib/site";
test("unique static routes", () => {
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.every((p) => /^[a-z0-9/-]*$/.test(p)));
});
test("seven application profiles and seven guides", () => {
  assert.equal(apps.length, 7);
  assert.equal(articles.length, 7);
  for (const a of apps) assert.ok(paths.includes("applications/" + slug(a[0])));
});
test("eight configuration stages without accounts", () => {
  assert.equal(sections.build.length, 5);
  assert.equal(paths.filter((p) => p.startsWith("build/")).length, 8);
  assert.ok(!paths.includes("login"));
});
