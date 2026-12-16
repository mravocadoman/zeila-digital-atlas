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

## Next
- [x] Ship the first version
- [ ] Add a coach view
- [X] Packaged for phones
Not a checklist line.

## Log
### 2026-01-02 · Older
Old text.

![The first screen](/builds/demo/first.jpg)

More old text.

### 2026-03-04 · Newer
New text.
`;
const b = parseBuild("demo", raw);
assert.equal(b.about, "It does a thing.");
assert.deepEqual(b.features, ["One", "Two"]);
assert.equal(b.log[0].title, "Newer");
assert.equal(b.log[1].body, "Old text.\n\nMore old text.");
assert.deepEqual(b.log[1].image, { src: "/builds/demo/first.jpg", alt: "The first screen" });
assert.equal(b.log[0].image, undefined);
assert.deepEqual(b.next, [
  { text: "Ship the first version", done: true },
  { text: "Add a coach view", done: false },
  { text: "Packaged for phones", done: true },
]);
assert.deepEqual(parseBuild("demo", raw.replace(/## Next[\s\S]*?(?=## Log)/, "")).next, []);
assert.throws(() => parseBuild("demo", raw.replace("/builds/demo/first.jpg", "https://evil.test/x.jpg")), /image must live/);
assert.throws(() => parseBuild("x", raw.replace("status: live", "status: nope")));
const paused = parseBuild("p", raw.replace("status: live", "status: paused").replace("/builds/demo/", "/builds/p/"));
assert.equal(sortBuilds([paused, b])[0].slug, "demo");
// The portrait stores are public; the franchise-themed ones only by alias.
for (const ok of ["an invoicing helper", "Motor Portraits on canvas", "a Rockstar Portraits poster", "Freedom Factory",
  "my sci-fi crew portrait store", "my space-saga portrait store", "my wizard-school portrait store", "The wizard-school store"])
  assert.ok(!FORBIDDEN.test(ok), `should pass: ${ok}`);
for (const bad of ["Starfleet Portraits", "Galactic Portraits", "Wizard Portraits", "a wizarding school", "Star Trek", "Star Wars",
  "Hogwarts", "starfleetportraits.com", "galacticportraits.com", "wizardportraits.art", "the Garage Store", "a Jedi", "Star Maps", "a — dash"])
  assert.ok(FORBIDDEN.test(bad), `should block: ${bad}`);
console.log("builds-core ok");

// The real files: every one parses, and none carries a word the public site must not show.
import fs from "node:fs";
const dir = new URL("../content/builds/", import.meta.url);
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const raw = fs.readFileSync(new URL(f, dir), "utf8");
  parseBuild(f.slice(0, -3), raw);
  // The sync drops repo/repos (local folder names) from the copies: the raw file ships in the bundle.
  assert.ok(!/^repos?:/m.test(raw), `${f}: repo lines must not be copied`);
  const hit = raw.match(FORBIDDEN);
  assert.ok(!hit, `${f}: "${hit?.[0]}" must not be public`);
}
console.log("builds content ok");

// This site's own log always sorts last.
assert.equal(sortBuilds([{ ...b, slug: "rihardszeila" }, paused]).at(-1)!.slug, "rihardszeila");
