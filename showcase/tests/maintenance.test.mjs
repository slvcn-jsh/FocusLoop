import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve, dirname, basename } from "node:path";
import {
  inspectPortfolio,
  requireCleanPortfolio,
} from "../scripts/sync-portfolio.mjs";
import {
  nativeVersionAt,
  changedNativeFiles,
} from "../scripts/milestone-status.mjs";

const sha = (text) => createHash("sha256").update(text).digest("hex");
const json = async (path, data) => writeFile(path, JSON.stringify(data) + "\n");

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "focusloop-maintenance-"));
  t.after(async () => {
    assert.equal(dirname(resolve(directory)), resolve(tmpdir()));
    assert(basename(directory).startsWith("focusloop-maintenance-"));
    await rm(directory, { recursive: true, force: true });
  });
  const source = join(directory, "showcase");
  const portfolio = join(directory, "portfolio");
  for (const path of [
    source,
    join(portfolio, "docs"),
    join(portfolio, "scripts"),
    join(portfolio, "public/demos/focusloop"),
    join(portfolio, "src/content"),
  ])
    await mkdir(path, { recursive: true });
  const milestone = {
    nativeVersion: "0.3",
    sourceCommit: "a".repeat(40),
    updated: "2026-12-06",
  };
  await json(join(source, "milestone.json"), milestone);
  await json(join(portfolio, "package.json"), { name: "joshua-portfolio" });
  await json(
    join(portfolio, "src/content/focusloop-milestone.json"),
    milestone,
  );
  await writeFile(
    join(portfolio, "scripts/mount-focusloop.mjs"),
    `export function mountFocusLoopHtml(html) { return html.replace('src="app.mjs"', 'src="/demos/focusloop/app.mjs"'); }\n`,
  );
  await writeFile(
    join(source, "index.html"),
    '<script src="app.mjs"></script>\r\n',
  );
  await writeFile(join(source, "app.mjs"), "export const sample = true;\r\n");
  const outputs = {
    "index.html": '<script src="/demos/focusloop/app.mjs"></script>\n',
    "app.mjs": "export const sample = true;\n",
  };
  const assets = [];
  for (const [file, data] of Object.entries(outputs)) {
    await writeFile(join(portfolio, "public/demos/focusloop", file), data);
    assets.push({
      path: `/demos/focusloop/${file}`,
      sha256: sha(data),
      bytes: Buffer.byteLength(data),
    });
  }
  const manifest = { milestone, assets, imported: "unchanged timestamp" };
  const manifestPath = join(portfolio, "docs/focusloop-showcase-manifest.json");
  await json(manifestPath, manifest);
  return { directory, source, portfolio, manifest, manifestPath };
}

function git(repo, ...args) {
  return execFileSync("git", args, {
    cwd: repo,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}
function commit(repo) {
  git(repo, "add", ".");
  git(
    repo,
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=fixture@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "fixture",
  );
  return git(repo, "rev-parse", "HEAD");
}

test("read-only comparison recognizes mounted URLs and normalized line endings without changing provenance", async (t) => {
  const f = await fixture(t);
  const before = await readFile(f.manifestPath);
  assert.deepEqual(await inspectPortfolio(f.source, f.portfolio), []);
  assert.deepEqual(await readFile(f.manifestPath), before);
});

test("source changes are reported without modifying the installed portfolio bundle", async (t) => {
  const f = await fixture(t);
  const target = join(f.portfolio, "public/demos/focusloop/app.mjs");
  const before = await readFile(target);
  await writeFile(join(f.source, "app.mjs"), "export const sample = false;\n");
  assert.deepEqual(await inspectPortfolio(f.source, f.portfolio), ["app.mjs"]);
  assert.deepEqual(await readFile(target), before);
});

test("edited managed files and wrong repositories are rejected before a sync", async (t) => {
  const f = await fixture(t);
  await writeFile(
    join(f.portfolio, "public/demos/focusloop/app.mjs"),
    "Independent user edit",
  );
  await assert.rejects(
    inspectPortfolio(f.source, f.portfolio),
    /edited locally/,
  );
  await json(join(f.portfolio, "package.json"), { name: "another-project" });
  await assert.rejects(
    inspectPortfolio(f.source, f.portfolio),
    /actual joshua-portfolio/,
  );
});

test("manifest traversal outside the owned demo bundle is rejected", async (t) => {
  const f = await fixture(t);
  f.manifest.assets[0].path = "/demos/focusloop/../../unrelated.txt";
  await json(f.manifestPath, f.manifest);
  await assert.rejects(
    inspectPortfolio(f.source, f.portfolio),
    /Unsafe asset path/,
  );
});

test("dirty or behind portfolio checkouts cannot be used for writes", async (t) => {
  const f = await fixture(t);
  git(f.portfolio, "init", "-q");
  const base = commit(f.portfolio);
  requireCleanPortfolio(f.portfolio);
  await writeFile(join(f.portfolio, "unrelated.txt"), "Concurrent work");
  assert.throws(() => requireCleanPortfolio(f.portfolio), /local changes/);
  assert.equal(
    await readFile(join(f.portfolio, "unrelated.txt"), "utf8"),
    "Concurrent work",
  );
  const latest = commit(f.portfolio);
  git(f.portfolio, "update-ref", "refs/remotes/origin/main", latest);
  git(f.portfolio, "checkout", "--detach", "-q", base);
  assert.throws(() => requireCleanPortfolio(f.portfolio), /behind\/diverged/);
});

test("native version is read from the selected commit and status includes untracked native work", async (t) => {
  const f = await fixture(t);
  const repo = join(f.directory, "native");
  await mkdir(join(repo, "android/app"), { recursive: true });
  await writeFile(
    join(repo, "android/app/build.gradle.kts"),
    'versionName = "0.3-native-ui"\n',
  );
  git(repo, "init", "-q");
  const pinned = commit(repo);
  await writeFile(
    join(repo, "android/app/build.gradle.kts"),
    'versionName = "0.4-next"\n',
  );
  await writeFile(
    join(repo, "android/app/NewScreen.kt"),
    "// new untracked native work\n",
  );
  assert.equal(nativeVersionAt(repo, pinned), "0.3-native-ui");
  assert.deepEqual(
    changedNativeFiles(repo, pinned).sort(),
    ["android/app/NewScreen.kt", "android/app/build.gradle.kts"].sort(),
  );
  assert.throws(
    () => nativeVersionAt(repo, "--invalid"),
    /full, existing native source commit/,
  );
});
