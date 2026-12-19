import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import {
  makeSpace,
  publicConfig,
  languages,
  templates,
} from "../src/halo/model.ts";
import { findAnswer } from "../src/halo/widget.js";
import { makeEmbed } from "../src/halo/export.ts";

const load = (kind = "shop", language = "en") =>
  publicConfig(
    { ...makeSpace("Example", kind).project, language },
    "test-image",
  );

test("All starter questions retrieve the stored answer in every template and language", () => {
  for (const kind of Object.keys(templates)) {
    for (const lang of Object.keys(languages)) {
      const config = load(kind, lang);
      assert.equal(config.starters.length, kind === "blank" ? 0 : 3);
      for (const entry of config.entries) {
        assert.equal(findAnswer(config, entry.question), entry);
        assert.ok(entry.answer.trim());
      }
    }
  }
});

test("Alternative phrases handle different punctuation, cases and accents", () => {
  for (const [language, q, id] of [
    ["en", "How can I track my order?", 0],
    ["en", "When will my parcel arrive?", 1],
    ["en", "How long does delivery take?", 1],
    ["en", "I would like to return my order", 2],
    ["el", "ΠΟΥ ΕΙΝΑΙ Η ΠΑΡΑΓΓΕΛΙΑ ΜΟΥ;", 0],
    ["el", "μεταφορικα", 1],
    ["es", "¿Donde esta mi pedido?", 0],
  ])
    assert.equal(findAnswer(load("shop", language), q)?.id, language + id, q);
});

test("Unsupported actions, incomplete and ambiguous requests use the fallback", () => {
  const config = load();
  for (const query of [
    "",
    "...",
    "Can I cancel my order?",
    "Can I change my order?",
    "shipping returns",
    "what is the weather?",
  ])
    assert.equal(findAnswer(config, query), null, query);
  config.entries[0].aliases = "shared phrase";
  config.entries[1].aliases = "shared phrase";
  assert.equal(findAnswer(config, "shared phrase"), null);
  config.entries[1].aliases = config.entries[2].question;
  assert.equal(
    findAnswer(config, config.entries[2].question),
    config.entries[2],
  );
});

test("Custom replies start empty and stay independent across workspaces and languages", () => {
  const a = makeSpace("A", "blank", "a"),
    b = makeSpace("B", "blank", "b");
  const question = "Is the studio open?";
  const custom = {
    id: "custom",
    question,
    answer: "Open daily",
    aliases: "opening times, studio hours",
    icon: "clock",
  };
  assert.equal(findAnswer(publicConfig(a.project, ""), question), null);
  a.project.profiles.en.entries.push(custom);
  assert.equal(findAnswer(publicConfig(a.project, ""), "studio hours"), custom);
  a.project.language = "el";
  assert.equal(findAnswer(publicConfig(a.project, ""), question), null);
  assert.equal(findAnswer(publicConfig(b.project, ""), question), null);
});

test("The standalone embed is valid JS and contains only the chosen public profile", () => {
  const ws = makeSpace("internal-business", "services", "internal-id");
  ws.project.profiles.es.greeting = "other-language";
  ws.threads.push({ id: "local-thread", language: "en", turns: [] });
  ws.project.profiles.en.greeting = "Hello </script> & welcome";
  const config = publicConfig(ws.project, "avatar-bytes");
  const snippet = makeEmbed(
    config,
    readFileSync("src/halo/widget.js", "utf8"),
    readFileSync("src/halo/widget.css", "utf8"),
  );
  assert.match(snippet, /avatar-bytes/);
  assert.match(snippet, /Book a consultation/);
  assert.doesNotMatch(
    snippet,
    /internal-business|internal-id|local-thread|saveHistory|other-language|localStorage|export function/,
  );
  assert.equal(snippet.match(/<\/script>/gi).length, 1);
  const js = snippet.split("<script>")[1].split("</script>")[0];
  assert.doesNotThrow(() => new Script(js));
});
