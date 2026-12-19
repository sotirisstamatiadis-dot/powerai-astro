import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

function html(route) {
  const candidates = route === "/" ? ["dist/index.html"] : [
    path.join("dist", route, "index.html"), `dist${route}.html`,
  ];
  const file = candidates.find(existsSync);
  assert.ok(file, `missing generated HTML for ${route}`);
  return readFileSync(file, "utf8");
}

test("major pages are rendered", () => {
  for (const route of ["/", "/about", "/features", "/pricing", "/blog", "/integrations", "/contact", "/careers"]) {
    assert.match(html(route), /<title>/i);
  }
});

test("authentication and contact pages never render data collection controls", () => {
  for (const route of ["/login", "/sign-up", "/contact"]) {
    const page = html(route);
    assert.doesNotMatch(page, /<form\b|<input\b|<textarea\b/i);
  }
  for (const route of ["/login", "/sign-up"]) {
    assert.match(html(route), /No credentials are collected/);
    assert.match(html(route), /name="robots" content="noindex,nofollow"/);
  }
});

test("pricing displays the example plans and no purchase buttons", () => {
  const page = html("/pricing");
  assert.match(page, /Example plan comparison/);
  assert.match(page, /\$19\/month/);
  assert.match(page, /\$129\/month/);
  assert.match(page, /\$339\/month/);
  assert.doesNotMatch(page, />Purchase Now</i);
});

test("preview robots configuration does not advertise an unrelated sitemap", () => {
  const robots = readFileSync("dist/robots.txt", "utf8");
  const config = JSON.parse(readFileSync("src/config/config.json", "utf8"));
  const site = process.env.SITE_URL || config.site.base_url;
  if (site) {
    assert.match(robots, /Allow: \//);
    assert.ok(robots.includes(new URL("sitemap-index.xml", site).href));
    assert.ok(existsSync("dist/sitemap-index.xml"));
    assert.ok(html("/").includes(new URL("/", site).href));
  } else {
    assert.match(robots, /Disallow: \//);
    assert.match(html("/"), /name="robots" content="noindex,nofollow"/);
    assert.ok(!readdirSync("dist").some(name => /^sitemap.*\.xml$/.test(name)));
  }
});
