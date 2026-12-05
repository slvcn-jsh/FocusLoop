import { readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { nativeVersionAt } from "./milestone-status.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let checked = 0;
for (const file of ["index.html", "demo.html"]) {
  const html = await readFile(resolve(root, file), "utf8");
  for (const match of html.matchAll(
    /(?:src|href|poster)="([^"#]+)(?:#[^"]*)?"/g,
  )) {
    const link = match[1];
    assert(
      !/^(https?:)?\/\//.test(link),
      `Unexpected external resource: ${link}`,
    );
    assert(
      (await stat(resolve(root, link))).isFile(),
      `Missing asset: ${link}`,
    );
    checked++;
  }
}
const provenance = JSON.parse(
  await readFile(resolve(root, "assets/provenance.json"), "utf8"),
);
for (const capture of provenance.captures) {
  const bytes = await readFile(resolve(root, capture.output));
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    capture.outputSha256,
    capture.output,
  );
}
const milestone = JSON.parse(
  await readFile(resolve(root, "milestone.json"), "utf8"),
);
assert.match(milestone.sourceCommit, /^[a-f0-9]{40}$/);
assert.match(milestone.updated, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(
  nativeVersionAt(resolve(root, ".."), milestone.sourceCommit),
  milestone.nativeVersion,
  "Showcase version must match the native version at the selected Git commit.",
);
const storyboard = JSON.parse(
  await readFile(resolve(root, "media/storyboard.json"), "utf8"),
);
const media = JSON.parse(
  await readFile(resolve(root, "media/build-info.json"), "utf8"),
);
for (const [label, metadata] of Object.entries({
  provenance,
  storyboard,
  media,
})) {
  assert.equal(
    metadata.sourceCommit,
    milestone.sourceCommit,
    `${label}: source snapshot drift`,
  );
}
for (const metadata of [storyboard, media]) {
  assert.equal(
    metadata.nativeVersion,
    milestone.nativeVersion,
    "Video Android version drift",
  );
  assert.equal(
    metadata.updated,
    milestone.updated,
    "Video showcase date drift; rebuild media",
  );
}
console.log(
  `Checked ${checked} local links/assets and ${provenance.captures.length} image hashes. Milestone: ${milestone.nativeVersion} / ${milestone.sourceCommit.slice(0, 7)}.`,
);
