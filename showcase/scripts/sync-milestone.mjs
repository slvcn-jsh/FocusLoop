import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const milestone = JSON.parse(
  await readFile(resolve(root, "milestone.json"), "utf8"),
);
assert.match(milestone.sourceCommit, /^[a-f0-9]{40}$/);
assert.match(milestone.updated, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(
  new Date(`${milestone.updated}T00:00:00Z`).toISOString().slice(0, 10),
  milestone.updated,
);
assert.match(milestone.nativeVersion, /^[a-zA-Z0-9._-]+$/);
assert.equal(typeof milestone.currentWork, "string");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
const date = new Date(`${milestone.updated}T00:00:00Z`).toLocaleDateString(
  "en-GB",
  { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
);
let html = await readFile(resolve(root, "index.html"), "utf8");
for (const [key, value] of Object.entries({
  "native-version": milestone.nativeVersion,
  updated: date,
  "source-commit": milestone.sourceCommit.slice(0, 7),
  "current-work": milestone.currentWork,
})) {
  html = html.replace(
    new RegExp(`(data-${key}[^>]*>)[^<]*(<)`, "g"),
    (_, start, end) => `${start}${escape(value)}${end}`,
  );
}
const storyboardPath = resolve(root, "media/storyboard.json");
const storyboard = JSON.parse(await readFile(storyboardPath, "utf8"));
for (const key of ["updated", "sourceCommit", "nativeVersion"])
  storyboard[key] = milestone[key];
await writeFile(resolve(root, "index.html"), html);
await writeFile(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`);
console.log(
  "Milestone labels and storyboard synchronized. Reimport reviewed captures, rebuild media, and run checks before publishing.",
);
