import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

const hash = (data) => createHash("sha256").update(data).digest("hex");
const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));

/** Read-only comparison using the portfolio's own URL adapter and reviewed registry. */
export async function inspectPortfolio(source, portfolio) {
  source = resolve(source);
  portfolio = resolve(portfolio);
  assert.equal(
    (await readJson(resolve(portfolio, "package.json"))).name,
    "joshua-portfolio",
    "Choose the actual joshua-portfolio repository checkout.",
  );
  const manifest = await readJson(
    resolve(portfolio, "docs/focusloop-showcase-manifest.json"),
  );
  const milestone = await readJson(resolve(source, "milestone.json"));
  const { mountFocusLoopHtml } = await import(
    pathToFileURL(resolve(portfolio, "scripts/mount-focusloop.mjs")).href
  );
  assert.equal(
    typeof mountFocusLoopHtml,
    "function",
    "Update the portfolio checkout to include its existing FocusLoop adapter.",
  );
  const changed = [];
  for (const asset of manifest.assets) {
    const prefix = "/demos/focusloop/";
    assert(
      asset.path.startsWith(prefix),
      "Unexpected public asset outside the FocusLoop bundle.",
    );
    const relative = asset.path.slice(prefix.length);
    assert(
      relative &&
        !relative
          .split("/")
          .some((part) => part === ".." || part.startsWith(".")),
      "Unsafe asset path in the portfolio manifest.",
    );
    const originalPath = resolve(source, relative);
    const installedPath = resolve(portfolio, "public", asset.path.slice(1));
    assert(
      originalPath.startsWith(source + sep),
      "Source asset escapes showcase.",
    );
    assert(
      installedPath.startsWith(
        resolve(portfolio, "public/demos/focusloop") + sep,
      ),
      "Public asset escapes demo bundle.",
    );
    const installed = await readFile(installedPath);
    assert.equal(
      hash(installed),
      asset.sha256,
      `Portfolio copy was edited locally: ${asset.path}. Review it before syncing.`,
    );
    const original = await readFile(originalPath);
    const normalized = /\.(?:html|mjs|css|json|svg|md|vtt)$/.test(relative)
      ? Buffer.from(original.toString("utf8").replaceAll("\r\n", "\n"))
      : original;
    const prepared = relative.endsWith(".html")
      ? Buffer.from(mountFocusLoopHtml(normalized.toString("utf8")))
      : normalized;
    if (hash(prepared) !== asset.sha256) changed.push(relative);
  }
  if (!isDeepStrictEqual(milestone, manifest.milestone))
    changed.push("portfolio milestone metadata");
  if (
    !isDeepStrictEqual(
      await readJson(
        resolve(portfolio, "src/content/focusloop-milestone.json"),
      ),
      manifest.milestone,
    )
  )
    changed.push("portfolio runtime metadata");
  return [...new Set(changed)];
}

export function requireCleanPortfolio(portfolio) {
  const options = {
    cwd: portfolio,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  };
  assert.equal(
    execFileSync("git", ["status", "--porcelain"], options).trim(),
    "",
    "Portfolio has local changes. Commit/reconcile them or choose a clean checkout; unrelated work will not be overwritten.",
  );
  // No network mutation here: the guide requires fetching the latest source first.
  const remote = spawnSync(
    "git",
    ["rev-parse", "--verify", "origin/main"],
    options,
  );
  if (remote.status === 0) {
    const ancestry = spawnSync(
      "git",
      ["merge-base", "--is-ancestor", "origin/main", "HEAD"],
      options,
    );
    assert.equal(
      ancestry.status,
      0,
      "This portfolio checkout is behind/diverged from the last fetched origin/main. Reconcile it first.",
    );
  }
}

function run(args, cwd) {
  const result = spawnSync(process.execPath, args, {
    cwd,
    stdio: "inherit",
    windowsHide: true,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `Command failed: node ${args.join(" ")}`);
}

async function main() {
  const flag = process.argv.indexOf("--portfolio");
  assert(
    flag >= 0 &&
      process.argv[flag + 1] &&
      !process.argv[flag + 1].startsWith("--"),
    "Usage: npm run portfolio:sync -- --portfolio <portfolio checkout> (or portfolio:check for read-only comparison).",
  );
  const source = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const portfolio = resolve(process.argv[flag + 1]);
  run([resolve(source, "scripts/check-assets.mjs")], source);
  const changed = await inspectPortfolio(source, portfolio);
  if (!changed.length) {
    console.log(
      "Portfolio already matches this reviewed showcase. No files changed.",
    );
    return;
  }
  console.log(`Needs local sync: ${changed.join(", ")}`);
  if (process.argv.includes("--check")) {
    process.exitCode = 2;
    return;
  }
  requireCleanPortfolio(portfolio);
  run(["scripts/import-focusloop-showcase.mjs", "--source", source], portfolio);
  assert.deepEqual(
    await inspectPortfolio(source, portfolio),
    [],
    "The portfolio import does not match the source.",
  );
  console.log(
    "Local sync complete. Review the diff, then run portfolio build and browser checks from SHOWCASE.md.",
  );
  console.log(
    "No commit, push, cloud resource, production record or deployment was changed by this command.",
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
