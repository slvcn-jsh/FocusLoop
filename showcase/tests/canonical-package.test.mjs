import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as fs from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, REPOSITORY_URL, INPUTS, LEGACY_FILES, GATES, assemble, packageCanonical, verifyPackage, readRegular, inventory, jsonBytes, identity, sha } from '../scripts/canonical-package.mjs';

// Every write is confined to this disposable producer-owned fixture tree.
test('canonical FocusLoop delivery regressions', async t => {
  const parent = resolve(ROOT, 'tmp/phase6');
  await fs.mkdir(parent, { recursive: true });
  const scratch = await fs.mkdtemp(resolve(parent, 'producer-tests-'));
  t.after(async () => {
    assert(dirname(scratch) === parent && scratch.startsWith(resolve(parent, 'producer-tests-')));
    await fs.rm(scratch, { recursive: true, force: true });
  });
  const source = await assemble();
  let serial = 0;
  async function fixture(contents = source.contents) {
    const dir = resolve(scratch, `package-${serial++}`);
    for (const [name, bytes] of contents) {
      const target = resolve(dir, name);
      await fs.mkdir(dirname(target), { recursive: true });
      await fs.writeFile(target, bytes);
    }
    return dir;
  }
  async function mutateManifest(dir, mutate) {
    const value = JSON.parse(await readRegular(dir, 'manifest.json'));
    mutate(value);
    await fs.writeFile(resolve(dir, 'manifest.json'), jsonBytes(value));
  }
  async function tamper(name, bytes, rehash) {
    const dir = await fixture();
    await fs.writeFile(resolve(dir, name), bytes);
    if (rehash) await mutateManifest(dir, m => Object.assign(m.files.find(f => f.sourcePath === name), identity(bytes)));
    await assert.rejects(verifyPackage(dir, { probe: false }));
  }
  async function link(t, target, path, type) {
    try { await fs.symlink(target, path, type); return true; }
    catch (error) {
      if (!['EPERM', 'EACCES', 'ENOTSUP'].includes(error.code)) throw error;
      t.skip(`Actual ${type} link creation unsupported: ${error.code}; remains unverified`);
      return false;
    }
  }

  await t.test('valid exact inventory, public repository metadata, historical/current attribution', async () => {
    const dir = await fixture();
    const result = await verifyPackage(dir, { probe: false, checkProducer: true });
    assert.equal(result.packageFiles, 23);
    assert.equal(result.payloads, 21);
    assert.equal(result.captionCues, 22);
    assert.equal(result.narrationChapters, 8);
    assert.deepEqual(result.gates, GATES);
    const m = source.manifest;
    assert.equal(m.sourcePublic, true);
    assert.equal(m.repositoryUrl, REPOSITORY_URL);
    assert.notEqual(m.packageSource.baselineRevision, m.revisions.mediaRevision);
    assert.notEqual(m.revisions.testedRevision, m.revisions.mediaRevision);
    assert.equal(m.developmentBaseline.included, false);
    const evidence = JSON.parse(source.contents.get('evidence/focusloop-verification.json'));
    assert.equal(evidence.historicalNative.jvm.passed, 36);
    assert.equal(evidence.historicalNative.instrumentation.passed, 26);
    assert.equal(evidence.deployment.observedDeployedRevision, null);
    assert(!('device' in evidence.historicalNative));
  });

  for (const [label, change] of [
    ['schema', m => m.schemaVersion++],
    ['project', m => m.projectSlug = 'other'],
    ['visibility', m => m.sourcePublic = false],
    ['repositoryUrl', m => m.repositoryUrl = 'https://github.com/other/repo'],
    ['missing role', m => m.files.pop()],
    ['duplicate role', m => m.files[1] = m.files[0]],
    ['traversal', m => m.files[0].sourcePath = '../sentinel'],
    ['backslash', m => m.files[0].sourcePath = 'assets\\loop.svg'],
    ['absolute path', m => m.files[0].sourcePath = '/sentinel'],
    ['wrong destination', m => m.files[0].portfolioPath = '/unowned/other'],
    ['wrong mount', m => m.files.find(f => f.role === 'page').transform = 'none'],
    ['incorrect size', m => m.files[0].bytes++],
    ['unknown field', m => m.surprise = true],
    ['false native counts', m => m.evidence.testedRevision = m.packageSource.baselineRevision],
    ['false duration', m => m.avp.durationSeconds = 80],
    ['closed release gate', m => m.gates['P7-LINUX'] = 'PASSED'],
    ['altered source subset', m => m.packageSource.sourceInputs.pop()],
  ]) await t.test(`reject manifest ${label}`, async () => {
    const dir = await fixture();
    await mutateManifest(dir, change);
    await assert.rejects(verifyPackage(dir, { probe: false }));
  });

  for (const [label, content] of [
    ['BOM', Buffer.concat([Buffer.from([239, 187, 191]), source.contents.get('manifest.json')])],
    ['CRLF', Buffer.from(source.contents.get('manifest.json').toString().replaceAll('\n', '\r\n'))],
    ['duplicate JSON key', Buffer.from(source.contents.get('manifest.json').toString().replace('"schemaVersion": 1,', '"schemaVersion": 9, "schemaVersion": 1,'))],
  ]) await t.test(`reject raw manifest ${label}`, async () => {
    await tamper('manifest.json', content, false);
  });

  await t.test('reject missing payload and protect incomplete prior output', async () => {
    const dir = await fixture();
    await fs.unlink(resolve(dir, 'app.mjs'));
    const manifest = await readRegular(dir, 'manifest.json');
    await assert.rejects(packageCanonical(dir, { probe: false }));
    assert((await readRegular(dir, 'manifest.json')).equals(manifest));
    await assert.rejects(fs.lstat(resolve(dir, 'app.mjs')), { code: 'ENOENT' });
  });
  for (const extra of ['unlisted.txt', 'private/raw-log.txt', 'empty-directory/']) await t.test(`reject extra inventory ${extra}`, async () => {
    const dir = await fixture();
    if (extra.endsWith('/')) await fs.mkdir(resolve(dir, extra));
    else { await fs.mkdir(dirname(resolve(dir, extra)), { recursive: true }); await fs.writeFile(resolve(dir, extra), 'private'); }
    await assert.rejects(verifyPackage(dir, { probe: false }));
  });
  await t.test('raw bytes checked before newline interpretation', async () => {
    const raw = source.contents.get('index.html');
    const crlf = Buffer.from(raw.toString().replaceAll('\n', '\r\n'));
    await tamper('index.html', crlf, false);
    await tamper('index.html', crlf, true);
  });
  for (const [label, name, content] of [
    ['self-rehashed HTML edit', 'index.html', Buffer.from('<!doctype html><title>Different app</title>')],
    ['self-rehashed binary edit', 'media/walkthrough.mp4', Buffer.from('different film')],
    ['removed transcript narration', 'media/transcript.html', Buffer.from('<!doctype html><html lang="en"><title>Transcript</title><p>Incomplete</p></html>')],
    ['altered caption narration', 'media/walkthrough.vtt', Buffer.from(source.contents.get('media/walkthrough.vtt').toString().replace('FocusLoop', 'DifferentApp'))],
    ['private sister repo link', 'media/transcript.html', Buffer.from('<a href="https://github.com/slvcn-jsh/freshkeep">Private source</a>')],
    ['manufactured native evidence', 'evidence/focusloop-verification.json', jsonBytes({ nativePassed: 200 })],
    ['BOM payload even with matching receipt', 'app.mjs', Buffer.concat([Buffer.from([239, 187, 191]), source.contents.get('app.mjs')])],
    ['invalid UTF-8 even with matching receipt', 'app.mjs', Buffer.from([255, 254, 255])],
  ]) await t.test(`reject ${label}`, () => tamper(name, content, true));

  await t.test('independently edited prior control cannot authorize replacement', async () => {
    const dir = await fixture();
    const edited = Buffer.from('Independent maintainer notes: retain this edit.\n');
    await fs.writeFile(resolve(dir, 'README.md'), edited);
    await assert.rejects(packageCanonical(dir, { probe: false }), /Independent source\/projection disagreement/);
    assert((await readRegular(dir, 'README.md')).equals(edited));
  });

  await t.test('source-input freshness is explicit and independently recomputed', async () => {
    const stale = await assemble(ROOT, { ...source.manifest.packageSource, changesSha256: '0'.repeat(64) });
    const dir = await fixture(stale.contents);
    await verifyPackage(dir, { probe: false });
    await assert.rejects(verifyPackage(dir, { probe: false, checkProducer: true }), /Current producer inputs differ/);
  });
  await t.test('two directories and repeat export match all 23 raw files without rewriting', async () => {
    const a = resolve(scratch, 'repeat-a'), b = resolve(scratch, 'repeat-b');
    await packageCanonical(a, { probe: false });
    await packageCanonical(b, { probe: false });
    const before = await Promise.all([...source.contents.keys()].map(async name => [name, (await fs.stat(resolve(a, name))).mtimeMs]));
    const repeat = await packageCanonical(a, { probe: false });
    assert.deepEqual(repeat.changedFiles, []);
    assert.deepEqual(await inventory(a), await inventory(b));
    for (const [name, timestamp] of before) {
      assert((await readRegular(a, name)).equals(await readRegular(b, name)), name);
      assert.equal((await fs.stat(resolve(a, name))).mtimeMs, timestamp, `Rewrote unchanged ${name}`);
    }
  });
  await t.test('failed staged validation leaves no destination or staging remnants', async () => {
    const dir = resolve(scratch, 'invalid-stage');
    const before = (await fs.readdir(scratch)).sort();
    await assert.rejects(packageCanonical(dir, { probe: false, fault: async (at, stage) => {
      if (at === 'after-write') await fs.writeFile(resolve(stage, 'app.mjs'), 'broken');
    } }));
    assert.deepEqual((await fs.readdir(scratch)).sort(), before);
  });
  await t.test('publish fault rolls back prior valid package and cleans stage', async () => {
    const old = await assemble(ROOT, { ...source.manifest.packageSource, changesSha256: '1'.repeat(64) });
    const dir = await fixture(old.contents);
    const before = (await fs.readdir(scratch)).sort();
    await assert.rejects(packageCanonical(dir, { probe: false, fault: at => {
      if (at === 'before-publish') throw new Error('Injected publication failure');
    } }), /Injected publication failure/);
    assert.deepEqual((await fs.readdir(scratch)).sort(), before);
    for (const [name, bytes] of old.contents) assert((await readRegular(dir, name)).equals(bytes), `Rollback ${name}`);
  });
  await t.test('valid prior package advances to actual current input identity', async () => {
    const old = await assemble(ROOT, { ...source.manifest.packageSource, changesSha256: '2'.repeat(64) });
    const dir = await fixture(old.contents);
    const result = await packageCanonical(dir, { probe: false });
    assert.deepEqual(result.changedFiles, ['evidence/focusloop-verification.json', 'manifest.json']);
    await verifyPackage(dir, { probe: false, checkProducer: true });
  });
  await t.test('concurrent edit is retained rather than overwritten', async () => {
    const dir = await fixture();
    await assert.rejects(packageCanonical(dir, { probe: false, fault: async at => {
      if (at === 'after-write') await fs.writeFile(resolve(dir, 'app.mjs'), 'concurrent author edit');
    } }));
    assert.equal((await readRegular(dir, 'app.mjs')).toString(), 'concurrent author edit');
  });
  await t.test('output path cannot target source or sibling repository', async () => {
    await assert.rejects(packageCanonical(resolve(ROOT, 'showcase'), { probe: false }), /below producer/);
    await assert.rejects(packageCanonical(resolve(ROOT, '../unowned'), { probe: false }), /below producer/);
  });
  await t.test('unchanged legacy interface exports exactly 17 original raw files and refuses existing directory', async () => {
    const dir = resolve(scratch, 'legacy');
    execFileSync(process.execPath, ['scripts/export.mjs', '--out', dir], { cwd: resolve(ROOT, 'showcase'), stdio: 'pipe' });
    assert.deepEqual(await inventory(dir), [...LEGACY_FILES].sort());
    for (const name of LEGACY_FILES) assert((await readRegular(dir, name)).equals(await readRegular(ROOT, `showcase/${name}`)), name);
    assert.throws(() => execFileSync(process.execPath, ['scripts/export.mjs', '--out', dir], { cwd: resolve(ROOT, 'showcase'), stdio: 'pipe' }));
  });

  await t.test('actual regular-source file symlink rejected with sentinel preserved', async t => {
    const dir = resolve(scratch, 'source-fixture');
    for (const name of INPUTS) {
      if (name === 'showcase/index.html') continue;
      await fs.mkdir(dirname(resolve(dir, name)), { recursive: true });
      await fs.writeFile(resolve(dir, name), await readRegular(ROOT, name));
    }
    const sentinel = resolve(scratch, 'source-sentinel.html');
    await fs.writeFile(sentinel, source.contents.get('index.html'));
    if (!await link(t, sentinel, resolve(dir, 'showcase/index.html'), 'file')) return;
    await assert.rejects(assemble(dir, source.manifest.packageSource), /Symlink\/junction/);
    assert((await fs.readFile(sentinel)).equals(source.contents.get('index.html')));
  });
  for (const name of ['app.mjs', 'manifest.json']) await t.test(`actual destination ${name} symlink rejected with sentinel preserved`, async t => {
    const dir = await fixture();
    const sentinel = resolve(scratch, `sentinel-${name}`);
    await fs.rename(resolve(dir, name), sentinel);
    if (!await link(t, sentinel, resolve(dir, name), 'file')) return;
    await assert.rejects(packageCanonical(dir, { probe: false }), /Symlink\/junction/);
    assert((await fs.readFile(sentinel)).equals(source.contents.get(name)));
  });
  await t.test('actual destination directory junction rejected with full sentinel preserved', async t => {
    const sentinel = await fixture();
    const dir = resolve(scratch, 'junction-package');
    if (!await link(t, sentinel, dir, process.platform === 'win32' ? 'junction' : 'dir')) return;
    await assert.rejects(packageCanonical(dir, { probe: false }), /Symlink\/junction/);
    for (const [name, bytes] of source.contents) assert((await readRegular(sentinel, name)).equals(bytes));
  });
  await t.test('actual source ancestor junction rejected with sentinel preserved', async t => {
    const dir = resolve(scratch, 'linked-source-fixture');
    await fs.mkdir(dir);
    if (!await link(t, resolve(ROOT, 'showcase'), resolve(dir, 'showcase'), process.platform === 'win32' ? 'junction' : 'dir')) return;
    await assert.rejects(readRegular(dir, 'showcase/index.html'), /Symlink\/junction/);
    assert((await readRegular(ROOT, 'showcase/index.html')).equals(source.inputs.get('showcase/index.html')));
  });

  await t.test('exact .gitattributes byte policy covers all 33 capsule inputs', () => {
    const preserved = [
      'docs/qa/evidence/native-ui-verification.json',
      'showcase/assets/provenance.json',
      'showcase/media/build-info.json',
      'showcase/media/transcript.md',
      'showcase/media/walkthrough.vtt',
    ];
    const binary = [
      'showcase/assets/native-active.webp',
      'showcase/assets/native-expanded.webp',
      'showcase/assets/native-home.webp',
      'showcase/captures/focusloop-home.webp',
      'showcase/captures/focusloop-session.webp',
      'showcase/media/walkthrough-poster.jpg',
      'showcase/media/walkthrough.mp4',
    ];
    const lfText = INPUTS.filter(p => !preserved.includes(p) && !binary.includes(p));
    assert.equal(lfText.length, 21);
    assert.deepEqual([...lfText, ...preserved, ...binary].sort(), INPUTS);

    const out = execFileSync('git', ['check-attr', 'text', 'eol', 'binary', '--', ...INPUTS], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const attrs = new Map();
    for (const line of out.trim().split(/\r?\n/)) {
      const match = line.match(/^(.*): (text|eol|binary): (.*)$/);
      assert(match, `Unexpected check-attr line: ${line}`);
      const [, file, key, val] = match;
      if (!attrs.has(file)) attrs.set(file, {});
      attrs.get(file)[key] = val;
    }
    assert.equal(attrs.size, 33);
    for (const p of lfText) {
      assert.equal(attrs.get(p).text, 'set', `${p} must set text`);
      assert.equal(attrs.get(p).eol, 'lf', `${p} must enforce eol=lf`);
    }
    for (const p of preserved) {
      assert.equal(attrs.get(p).text, 'unset', `${p} must preserve raw bytes via -text`);
    }
    for (const p of binary) {
      assert.equal(attrs.get(p).binary, 'set', `${p} must set binary`);
      assert.equal(attrs.get(p).text, 'unset', `${p} binary implies text unset`);
    }
  });

  await t.test('declared text-migration preserved and LF-normalized historical/original inputs rejected', async () => {
    const derivatives = source.manifest.migration.textDerivatives;
    assert.deepEqual(
      derivatives.map(d => d.sourcePath),
      ['assets/provenance.json', 'media/walkthrough.vtt', 'media/transcript.md', 'media/build-info.json'],
    );
    for (const d of derivatives) {
      assert(d.crlfPairs > 0, `${d.sourcePath} must record positive crlfPairs`);
      assert.notEqual(d.original.sha256, d.output.sha256, `${d.sourcePath} original vs LF output must remain distinct`);
    }
    async function copyInputs(targetDir) {
      for (const name of INPUTS) {
        await fs.mkdir(dirname(resolve(targetDir, name)), { recursive: true });
        await fs.writeFile(resolve(targetDir, name), source.inputs.get(name));
      }
    }
    const dirHist = resolve(scratch, 'lf-historical-input');
    await copyInputs(dirHist);
    const histRaw = source.inputs.get('docs/qa/evidence/native-ui-verification.json');
    const histLf = Buffer.from(histRaw.toString('utf8').replaceAll('\r\n', '\n'));
    assert.equal(histLf.length, 4825);
    await fs.writeFile(resolve(dirHist, 'docs/qa/evidence/native-ui-verification.json'), histLf);
    await assert.rejects(assemble(dirHist, source.manifest.packageSource), /Historical native evidence source changed/);

    const dirOrig = resolve(scratch, 'lf-original-input');
    await copyInputs(dirOrig);
    const provRaw = source.inputs.get('showcase/assets/provenance.json');
    const provLf = Buffer.from(provRaw.toString('utf8').replaceAll('\r\n', '\n'));
    assert.equal(provLf.length, 1470);
    await fs.writeFile(resolve(dirOrig, 'showcase/assets/provenance.json'), provLf);
    await assert.rejects(assemble(dirOrig, source.manifest.packageSource), /Approved source anchor changed/);
  });

  await t.test('disposable Git storage and autocrlf true vs false checkouts preserve all 33 input bytes', async () => {
    const origin = resolve(scratch, 'git-origin');
    for (const name of INPUTS) {
      await fs.mkdir(dirname(resolve(origin, name)), { recursive: true });
      await fs.writeFile(resolve(origin, name), source.inputs.get(name));
    }
    const git = (cwd, args, raw = false) => execFileSync('git', args, { cwd, encoding: raw ? undefined : 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    git(origin, ['init', '-q']);
    git(origin, ['-c', 'core.autocrlf=true', 'add', '--', '.']);
    git(origin, ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'capsule']);

    for (const preserved of [
      'docs/qa/evidence/native-ui-verification.json',
      'showcase/assets/provenance.json',
      'showcase/media/build-info.json',
      'showcase/media/transcript.md',
      'showcase/media/walkthrough.vtt',
    ]) {
      const blob = git(origin, ['cat-file', 'blob', `HEAD:${preserved}`], true);
      assert(blob.equals(source.inputs.get(preserved)), `Stored Git blob mismatch for ${preserved}`);
    }

    const cloneWin = resolve(scratch, 'clone-win');
    const cloneLinux = resolve(scratch, 'clone-linux');
    git(scratch, ['clone', '--no-hardlinks', '-q', '-c', 'core.autocrlf=true', origin, cloneWin]);
    git(scratch, ['clone', '--no-hardlinks', '-q', '-c', 'core.autocrlf=false', origin, cloneLinux]);

    const digestFor = async dir => {
      const lines = [];
      for (const name of INPUTS) {
        const bytes = await readRegular(dir, name);
        assert(bytes.equals(source.inputs.get(name)), `Checkout byte mismatch in ${dir}: ${name}`);
        lines.push(`${name}:${sha(bytes)}\n`);
      }
      return sha(Buffer.from(lines.join('')));
    };
    const winDigest = await digestFor(cloneWin);
    const linuxDigest = await digestFor(cloneLinux);
    assert.equal(winDigest, source.manifest.packageSource.changesSha256);
    assert.equal(linuxDigest, source.manifest.packageSource.changesSha256);
  });
});
