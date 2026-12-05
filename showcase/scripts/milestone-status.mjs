import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function nativeVersionAt(repo, commit) {
  assert.match(
    commit,
    /^[a-f0-9]{40}$/,
    "Choose a full, existing native source commit.",
  );
  const gradle = execFileSync(
    "git",
    ["show", `${commit}:android/app/build.gradle.kts`],
    { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  const version = gradle.match(/\bversionName\s*=\s*"([^"]+)"/)?.[1];
  assert(version, "No native versionName found at the selected commit.");
  return version;
}

export function changedNativeFiles(repo, commit) {
  const scope = ["android/", "docs/product/", "docs/research/TRACEABILITY.md"];
  const options = {
    cwd: repo,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  };
  const tracked = execFileSync(
    "git",
    ["diff", "--name-only", commit, "--", ...scope],
    options,
  );
  const untracked = execFileSync(
    "git",
    ["ls-files", "--others", "--exclude-standard", "--", ...scope],
    options,
  );
  return [
    ...new Set(`${tracked}\n${untracked}`.split(/\r?\n/).filter(Boolean)),
  ];
}

async function main() {
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const milestone = JSON.parse(
    await readFile(resolve(repo, "showcase/milestone.json"), "utf8"),
  );
  assert.equal(
    nativeVersionAt(repo, milestone.sourceCommit),
    milestone.nativeVersion,
    "Milestone version does not match the selected native commit.",
  );
  const published = JSON.parse(
    await readFile(
      resolve(repo, "docs/showcase/production-verification.json"),
      "utf8",
    ),
  );
  console.log(
    `Selected showcase: ${milestone.nativeVersion} / ${milestone.sourceCommit.slice(0, 7)} (updated ${milestone.updated}).`,
  );
  console.log(
    `Last recorded publication: ${published.assets.nativeReference} / ${published.assets.sourceCommit.slice(0, 7)} on ${published.released}.`,
  );
  console.log(
    "Publication information is the saved verification record, not a live website check.",
  );
  const files = changedNativeFiles(repo, milestone.sourceCommit);
  if (!files.length)
    console.log(
      "No tracked or untracked native/product changes beyond the selected snapshot.",
    );
  else {
    console.log(
      `${files.length} native/product files differ from the selected snapshot. This is a review signal, not an automatic refresh request:`,
    );
    for (const file of files) console.log(`  ${file}`);
  }
  if (
    published.assets.sourceCommit !== milestone.sourceCommit ||
    published.assets.nativeReference !== milestone.nativeVersion
  ) {
    console.log(
      "The selected candidate differs from the last recorded published milestone. Keep the live snapshot until the refresh is verified.",
    );
  }
  console.log(
    "Next milestone: read SHOWCASE.md. Ordinary Android development does not require a demo rebuild.",
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
