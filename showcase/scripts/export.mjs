// Export only reviewed public-facing files. Never copy the Android repository or node_modules.
import { mkdir, copyFile, readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

if (process.argv.includes("--canonical")) {
  const { main } = await import("./canonical-cli.mjs");
  await main(process.argv.slice(2));
} else {
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const flag = process.argv.indexOf("--out");
if (flag < 0 || !process.argv[flag + 1])
  throw new Error(
    "Usage: node scripts/export.mjs --out <new destination directory>",
  );
const destination = resolve(process.argv[flag + 1]);
// Nonrecursive mkdir refuses an existing target, preserving previously exported/user files.
await mkdir(destination);
const files = [
  "index.html",
  "demo.html",
  "app.mjs",
  "session.mjs",
  "site.mjs",
  "styles.css",
  "milestone.json",
  "assets/loop.svg",
  "assets/native-home.webp",
  "assets/native-active.webp",
  "assets/native-expanded.webp",
  "assets/provenance.json",
  "media/walkthrough.mp4",
  "media/walkthrough.vtt",
  "media/walkthrough-poster.jpg",
  "media/transcript.md",
  "media/build-info.json",
];
for (const file of files) {
  const target = resolve(destination, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(resolve(root, file), target);
}
const milestone = JSON.parse(
  await readFile(resolve(destination, "milestone.json"), "utf8"),
);
console.log(
  `Exported ${files.length} runtime files for ${milestone.nativeVersion} to ${destination}. No deployment performed.`,
);
}
