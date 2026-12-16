import assert from "node:assert/strict";
import { parseBuild, sortBuilds, FORBIDDEN } from "./builds-core.ts";

const raw = `---
title: Demo
status: live
kind: App
started: 2025-01-01
tagline: A demo.
url: https://x.test
---

# Demo

It does a thing.

## Features
- One
- Two

## Log
### 2026-01-02 · Older
Old text.

### 2026-03-04 · Newer
New text.
`;
const b = parseBuild("demo", raw);
assert.equal(b.about, "It does a thing.");
assert.deepEqual(b.features, ["One", "Two"]);
assert.equal(b.log[0].title, "Newer");
assert.equal(b.log[1].body, "Old text.");
assert.throws(() => parseBuild("x", raw.replace("status: live", "status: nope")));
const paused = parseBuild("p", raw.replace("status: live", "status: paused"));
assert.equal(sortBuilds([paused, b])[0].slug, "demo");
assert.ok(FORBIDDEN.test("our Portraits shop") && !FORBIDDEN.test("an invoicing helper"));
console.log("builds-core ok");

// The real files: every one parses, and none carries a word the public site must not show.
import fs from "node:fs";
const dir = new URL("../content/builds/", import.meta.url);
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const raw = fs.readFileSync(new URL(f, dir), "utf8");
  parseBuild(f.slice(0, -3), raw);
  const hit = raw.replace(/^(repos|repo):.*$/gm, "").match(FORBIDDEN);
  assert.ok(!hit, `${f}: "${hit?.[0]}" must not be public`);
}
console.log("builds content ok");
