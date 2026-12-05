import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium, firefox, webkit } from "playwright";
import { createShowcaseServer } from "./serve.mjs";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const output = resolve(root, "tmp/showcase-qa");
await mkdir(output, { recursive: true });
const axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const server = createShowcaseServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = {
  date: new Date().toISOString(),
  scope:
    "Local browser showcase only; no Android tests or physical-device checks",
  browsers: [],
  checks: [],
};
const requested = process.argv.includes("--chromium-only")
  ? { chromium }
  : { chromium, firefox, webkit };
let browser;

function record(browserName, name, details) {
  results.checks.push({
    browser: browserName,
    name,
    result: "passed",
    ...details,
  });
  console.log(`PASS ${browserName}: ${name}`);
}
async function accessibility(page, name) {
  const result = await page.evaluate(async () => {
    const audit = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return {
      violations: audit.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
      incompleteRules: audit.incomplete.map((item) => item.id),
    };
  });
  assert.deepEqual(
    result.violations,
    [],
    `${name}: ${JSON.stringify(result.violations)}`,
  );
  return result.incompleteRules;
}

try {
  for (const [name, engine] of Object.entries(requested)) {
    browser = await engine.launch();
    results.browsers.push({ name, version: browser.version() });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
    });
    await context.addInitScript({ content: axe });
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [],
      failedRequests = [],
      remoteRequests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400)
        failedRequests.push({
          status: response.status(),
          url: new URL(response.url()).pathname,
        });
    });
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== base)
        remoteRequests.push(request.url());
    });
    await page.goto(base);
    const demo = page.locator("#demo-app");
    await demo.getByRole("heading", { name: "Today, at a glance." }).waitFor();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${name}: overflow at ${width}`,
      );
      const incomplete = await accessibility(page, `home ${width}`);
      record(name, `responsive page + WCAG automated scan at ${width}px`, {
        incompleteRules: incomplete,
      });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (name === "chromium")
      await page.screenshot({
        path: resolve(output, "showcase-desktop.png"),
        fullPage: true,
      });

    await demo
      .getByRole("button", { name: "Create an intention →", exact: true })
      .click();
    await demo.getByLabel("I want to…").fill("   ");
    await demo
      .getByRole("button", { name: "Start session →", exact: true })
      .click();
    assert.match(await demo.locator("#form-error").innerText(), /1–120/);
    assert.equal(
      await demo
        .getByLabel("I want to…")
        .evaluate((element) => element === document.activeElement),
      true,
    );
    await demo
      .getByLabel("I want to…")
      .fill("Read <img src=x onerror=alert(1)>");
    await demo.getByLabel("Planned duration", { exact: false }).fill("1.5");
    await demo
      .getByRole("button", { name: "Start session →", exact: true })
      .click();
    assert.match(await demo.locator("#form-error").innerText(), /whole number/);
    await demo.getByLabel("Planned duration", { exact: false }).fill("25");
    await demo
      .getByRole("button", { name: "Start session →", exact: true })
      .click();
    await demo
      .getByRole("heading", {
        name: "Read <img src=x onerror=alert(1)>",
        exact: true,
      })
      .waitFor();
    assert.equal(await demo.locator('img[src="x"]').count(), 0);
    record(
      name,
      "form errors, focus recovery and untrusted title rendered as text",
    );

    await demo.getByRole("button", { name: "Pause", exact: true }).click();
    assert.equal(
      await demo
        .getByRole("button", { name: "Skip ahead to checkpoint", exact: true })
        .isDisabled(),
      true,
    );
    const paused = await demo.locator("#remaining-time").innerText();
    await page.waitForTimeout(1100);
    assert.equal(await demo.locator("#remaining-time").innerText(), paused);
    await demo.getByRole("button", { name: "+5 minutes", exact: true }).click();
    assert.equal(await demo.locator("#target-time").innerText(), "30 min");
    assert.equal(await demo.locator("#session-status").innerText(), "paused");
    await demo.getByRole("button", { name: "Resume", exact: true }).click();
    await demo.getByRole("button", { name: "Home", exact: true }).click();
    await demo
      .getByRole("button", { name: "Return to session →", exact: true })
      .click();
    await demo
      .getByRole("button", { name: "Skip ahead to checkpoint", exact: true })
      .click();
    assert.equal(await demo.locator("#remaining-time").innerText(), "00:00");
    assert.equal(await demo.locator("#checkpoint-note").isVisible(), true);
    assert.equal(await demo.locator("#session-status").innerText(), "running");
    await accessibility(page, "active session");
    if (name === "chromium")
      await demo.screenshot({ path: resolve(output, "demo-session.png") });
    await demo
      .getByRole("button", { name: "Finish session", exact: true })
      .click();
    assert.equal(await demo.locator('input[type="radio"]:checked').count(), 0);
    await demo
      .getByRole("button", { name: "Save reflection", exact: true })
      .click();
    assert.match(
      await demo.locator("#reflection-error").innerText(),
      /Choose an outcome/,
    );
    await demo
      .getByRole("button", { name: "Skip reflection", exact: true })
      .click();
    assert.match(
      await demo.locator(".outcome-result").innerText(),
      /Skipped — no outcome inferred/,
    );
    assert.match(
      await demo.locator(".app-screen").innerText(),
      /simulated time/,
    );
    await demo
      .getByRole("button", { name: "View demo history →", exact: true })
      .click();
    assert.equal(await demo.locator(".history-item").count(), 1);
    record(
      name,
      "full session flow, pause stability, extension, return navigation, checkpoint, skip and history",
    );

    await demo
      .getByRole("button", { name: "Create an intention →", exact: true })
      .click();
    await demo.getByLabel("I want to…").fill("Second intention");
    await demo
      .getByRole("button", { name: "Start session →", exact: true })
      .click();
    await demo
      .getByRole("button", { name: "Finish session", exact: true })
      .click();
    await demo.getByLabel("Partially completed", { exact: true }).check();
    await demo
      .getByRole("button", { name: "Save reflection", exact: true })
      .click();
    assert.match(
      await demo.locator(".outcome-result").innerText(),
      /Partially completed/,
    );
    await demo
      .getByRole("button", { name: "View demo history →", exact: true })
      .click();
    assert.equal(await demo.locator(".history-item").count(), 2);
    record(
      name,
      "explicit self-report saved independently from session completion",
    );

    await demo.getByRole("button", { name: "Usage", exact: true }).click();
    await demo
      .getByRole("button", { name: "Preview unavailable data", exact: true })
      .click();
    assert.match(
      await demo.locator(".app-screen").innerText(),
      /does not mean zero/,
    );
    await demo
      .getByRole("button", { name: "Go to manual focus →", exact: true })
      .click();
    assert.equal(
      await demo
        .getByRole("button", { name: "Create an intention →", exact: true })
        .isVisible(),
      true,
    );
    await demo.getByRole("button", { name: "Reset demo", exact: true }).click();
    assert.equal(await demo.getByRole("dialog").isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await demo.getByRole("dialog").isVisible(), false);
    assert.equal(
      await demo
        .getByRole("button", { name: "Reset demo", exact: true })
        .evaluate((element) => element === document.activeElement),
      true,
    );
    assert.equal(await demo.locator(".history-item").count(), 2);
    await demo.getByRole("button", { name: "Reset demo", exact: true }).click();
    await demo
      .getByRole("button", { name: "Reset demo", exact: true })
      .last()
      .waitFor();
    await demo
      .getByRole("dialog")
      .getByRole("button", { name: "Reset demo", exact: true })
      .click();
    await demo.getByRole("button", { name: "Focus", exact: true }).click();
    assert.equal(await demo.locator(".history-item").count(), 0);
    record(
      name,
      "missing usage permits manual focus; reset Escape preserves records; confirmed reset clears records",
    );

    await page.evaluate(async () => {
      const video = document.querySelector("video");
      video.muted = true;
      video.preload = "auto";
      video.load();
      // Enable CC as a viewer would; the browser may override the default track.
      video.textTracks[0].mode = "showing";
      await video.play();
    });
    await page.waitForFunction(
      () => document.querySelector("video").currentTime > 0,
    );
    await page.waitForFunction(
      () => document.querySelector("video").textTracks[0]?.cues?.length > 0,
    );
    const media = await page.evaluate(() => {
      const video = document.querySelector("video");
      video.pause();
      return {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        tracks: video.textTracks.length,
        cues: video.textTracks[0]?.cues?.length ?? 0,
      };
    });
    assert(media.duration > 60 && media.duration < 90, JSON.stringify(media));
    // FFprobe validates the encoded 1280×720 asset separately. WebKit on Windows
    // can expose the downscaled presentation dimensions through videoWidth/Height.
    assert(media.width >= 640 && media.height >= 360, JSON.stringify(media));
    assert(
      Math.abs(media.width / media.height - 16 / 9) < 0.01,
      JSON.stringify(media),
    );
    assert.equal(media.tracks, 1);
    record(name, "native walkthrough plays and captions load", media);

    assert.deepEqual(errors, [], "Browser JavaScript errors");
    assert.deepEqual(failedRequests, [], "Failed resource responses");
    assert.deepEqual(remoteRequests, [], "Unexpected external requests");
    assert.equal(
      await page.evaluate(() => localStorage.length + sessionStorage.length),
      0,
    );
    record(
      name,
      "no runtime errors, broken resources, external requests or browser storage",
    );

    await page.goto(`${base}/demo.html`);
    await demo.getByRole("heading", { name: "Today, at a glance." }).waitFor();
    await page.setViewportSize({ width: 320, height: 800 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const incomplete = await accessibility(page, "standalone 320px");
    if (name === "chromium")
      await page.screenshot({
        path: resolve(output, "demo-mobile.png"),
        fullPage: true,
      });
    record(name, "standalone demo works at 320px with reduced motion", {
      incompleteRules: incomplete,
    });
    await context.close();

    const nojs = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const staticPage = await nojs.newPage();
    await staticPage.goto(base);
    assert.equal(
      await staticPage.getByRole("heading", { level: 1 }).count(),
      1,
    );
    // Playwright text selectors exclude noscript; inspect its actual rendered paragraph.
    await staticPage.locator("noscript p").waitFor({ state: "visible" });
    assert.match(
      await staticPage.locator("noscript p").innerText(),
      /interactive demo needs JavaScript/,
    );
    await staticPage.getByText("Read the walkthrough", { exact: true }).click();
    assert.equal(
      await staticPage
        .getByText("The video presents existing native test captures.", {
          exact: false,
        })
        .isVisible(),
      true,
    );
    record(
      name,
      "without JavaScript: project, captions/video markup and written walkthrough remain available",
    );
    await nojs.close();
    await browser.close();
    browser = null;
  }
  results.result = "passed";
} catch (error) {
  results.result = "failed";
  results.error = error.stack;
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
  await writeFile(
    resolve(output, "browser-results.json"),
    `${JSON.stringify(results, null, 2)}\n`,
  );
  console.log(
    `Evidence: tmp/showcase-qa/browser-results.json (${results.checks.length} passed checks)`,
  );
}
