// Reuse the existing static server and browser/axe harness patterns against the
// actual transport package. No importer, remote site or Android device is used.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { chromium, firefox, webkit } from 'playwright';
import { createShowcaseServer } from './serve.mjs';
import { ROOT, verifyPackage } from './canonical-package.mjs';

const flag = process.argv.indexOf('--package');
assert(flag >= 0 && process.argv[flag + 1], 'Pass --package <validated canonical directory>');
const directory = resolve(process.argv[flag + 1]);
const verified = await verifyPackage(directory, { checkProducer: true });
const manifest = JSON.parse(await readFile(resolve(directory, 'manifest.json')));
const require = createRequire(import.meta.url);
const axe = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const server = createShowcaseServer({ root: directory });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = { checkedAt: new Date().toISOString(), scope: 'Actual canonical producer directory only; no portfolio intake, deep caption-fault acceptance or native verification', manifest: verified.manifest, browsers: [], checks: [], limitations: [] };
let browser;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    browser = await engine.launch();
    results.browsers.push({ name, version: browser.version() });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    await context.addInitScript({ content: axe });
    const page = await context.newPage();
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('console', message => { if (message.type() === 'error') failures.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) failures.push(`HTTP ${response.status()}`); });
    page.on('request', request => { if (new URL(request.url()).origin !== base) failures.push('External request'); });
    await page.goto(`${base}/media/transcript.html`);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    assert.equal(await page.getByRole('heading', { level: 2 }).count(), 8);
    const paragraphs = await page.locator('[data-narration]').allTextContents();
    assert.deepEqual(paragraphs, manifest.avp.chapters.map(c => c.narration));
    results.checks.push({ browser: name, name: 'Complete authentic eight-chapter transcript', result: 'passed' });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} overflow at ${width}px`);
      const audit = await page.evaluate(async () => {
        const report = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
        return { violations: report.violations.map(v => v.id), incomplete: report.incomplete.map(v => v.id) };
      });
      assert.deepEqual(audit.violations, []);
      results.checks.push({ browser: name, name: `Transcript ${width}px layout and axe`, result: 'passed', incomplete: audit.incomplete });
    }
    const skip = page.getByRole('link', { name: 'Skip to transcript' });
    let keyboardScope = 'Tab traversal and Enter activation';
    if (name === 'webkit' && process.platform === 'win32') {
      // The actual Windows WebKit run leaves BODY focused for Tab and Alt+Tab
      // on native anchors. Do not label programmatic focus as Tab coverage.
      results.limitations.push('Windows WebKit link Tab traversal is unverified: direct Tab and Alt+Tab diagnostic left BODY focused. Programmatic anchor focus and Enter activation checked separately.');
      await skip.focus();
      keyboardScope = 'Programmatic link focus and Enter activation only; Tab traversal unverified';
    } else {
      await page.keyboard.press('Tab');
    }
    assert(await skip.evaluate(el => el === document.activeElement));
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#main');
    await page.getByRole('navigation', { name: 'Transcript chapters' }).getByRole('link').last().click();
    assert.equal(new URL(page.url()).hash, `#${manifest.avp.chapters.at(-1).id}`);
    assert.deepEqual(failures, [], 'Transcript console/network failure');
    results.checks.push({ browser: name, name: `${keyboardScope}; chapter links; no console/network errors`, result: 'passed' });
    await context.close();
    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
    const staticPage = await nojs.newPage();
    await staticPage.goto(`${base}/media/transcript.html`);
    assert.deepEqual(await staticPage.locator('[data-narration]').allTextContents(), manifest.avp.chapters.map(c => c.narration));
    await staticPage.getByRole('link', { name: 'Return to the walkthrough', exact: false }).click();
    assert.equal(new URL(staticPage.url()).pathname, '/index.html');
    assert.equal(new URL(staticPage.url()).hash, '#walkthrough');
    await staticPage.locator('noscript p').waitFor({ state: 'visible' });
    results.checks.push({ browser: name, name: 'No-JavaScript full transcript and return to existing walkthrough fallback', result: 'passed' });
    await nojs.close();
    await browser.close();
    browser = null;
  }
  results.result = 'passed';
} catch (error) {
  results.result = 'failed';
  results.error = error.stack;
  process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  const output = resolve(ROOT, 'tmp/phase6/canonical-browser-results.json');
  await mkdir(resolve(ROOT, 'tmp/phase6'), { recursive: true });
  await writeFile(output, `${JSON.stringify(results, null, 2)}\n`);
  console.log(JSON.stringify({ result: results.result, checks: results.checks.length, browsers: results.browsers, limitations: results.limitations, error: results.error, evidence: 'tmp/phase6/canonical-browser-results.json' }, null, 2));
}
