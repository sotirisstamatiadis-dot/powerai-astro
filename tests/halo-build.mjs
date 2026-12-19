import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("Studio builds with its interactive controls and local assets", () => {
  const html = readFileSync("dist/index.html", "utf8");
  assert.match(html, /<title>Halo — Assistant builder<\/title>/);
  assert.match(html, /Get embed code/);
  assert.match(html, /Knowledge base/);
  assert.match(html, /client="load"/);
  assert.match(html, /data:image\/webp;base64/);
  for (const asset of ["sky.webp", "milo.webp", "mark.svg"])
    assert.ok(readFileSync("dist/halo/" + asset).length > 100);
});
test("The standalone studio output excludes sample marketing, QA pages and sitemaps", () => {
  const pages = readdirSync("dist", { recursive: true }).filter((path) =>
    /\.html$|sitemap.*\.xml$/.test(path),
  );
  assert.deepEqual(pages, ["index.html"]);
  assert.match(readFileSync("dist/robots.txt", "utf8"), /Disallow: \//);
  assert.match(readFileSync("dist/index.html", "utf8"), /noindex,nofollow/);
});
