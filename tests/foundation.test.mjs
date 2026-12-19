import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { markdownify } from "../src/lib/utils/textConverter.ts";
import { buildPricingTable } from "../src/lib/utils/pricingTable.ts";

test("Markdown preserves basic headings, emphasis, links and hero highlighting", () => {
  const { __html } = markdownify("**Hello** <mark>world</mark><br/> [Link](https://example.com)");
  assert.match(__html, /<strong>Hello<\/strong>/);
  assert.match(__html, /<mark>world<\/mark>/);
  assert.match(__html, /<br\s*\/?\s*>/);
  assert.match(__html, /href="https:\/\/example.com"/);
});

test("Markdown removes scripts, inline event handlers and unsafe links", () => {
  const { __html } = markdownify('<script>alert(1)</script><mark onclick="alert(1)">ok</mark> [bad](javascript:alert(1))');
  assert.doesNotMatch(__html, /<script|onclick|javascript:/i);
  assert.match(__html, /<mark>ok<\/mark>/);
});

test("comparison table derives prices and feature availability from plans", () => {
  const plans = [
    { name:"Standard", price:{monthly:{number:19,prefix:"$",suffix:"/month"},yearly:{number:190}}, features:[{value:"Dashboard",include:true}] },
    { name:"Pro", price:{monthly:{number:49,prefix:"$",suffix:"/month"},yearly:{number:490}}, features:[{value:"Dashboard",include:false},{value:"Reports",include:true}] },
  ];
  const table = buildPricingTable(plans);
  assert.deepEqual(table.features.map(f=>f.name), ["Monthly Price","Dashboard","Reports"]);
  assert.deepEqual(table.plans[0].features.map(f=>f.value), ["$19/month","check","minus"]);
  assert.deepEqual(table.plans[1].features.map(f=>f.value), ["$49/month","minus","check"]);
});

test("login and signup do not collect credentials before authentication exists", () => {
  for (const route of ["login", "sign-up"]) {
    const source = readFileSync(`src/pages/${route}.astro`, "utf8");
    assert.doesNotMatch(source, /<form\b|<input\b|type="password"/i);
    assert.match(source, /No credentials are collected/);
  }
});
