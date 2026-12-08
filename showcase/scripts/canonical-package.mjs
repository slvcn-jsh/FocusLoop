// FocusLoop profile adapted from the accepted FreshKeep producer architecture.
// Raw transport validation is distinct from explicitly declared export-time LF migration.
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, relative, parse, posix, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTranscript } from './prepare-transcript.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const REPOSITORY_URL = 'https://github.com/slvcn-jsh/FocusLoop';
export const BASELINE = 'b0990281300f868dc826fc8d8808ad52f652c64f';
export const MEDIA_REVISION = 'ac54d8db9361e83a176144e19ca886f61a88334e';
export const TESTED_REVISION = '6ce57556b8137b8bae87ece67d28b6c40c2b649f';
export const GATES = Object.freeze({ 'P5-L01': 'DEFERRED / DOCUMENTED LIMITATION', 'P7-LINUX': 'OPEN / UNVERIFIED / RELEASE-BLOCKING', 'P7-LINK': 'OPEN / UNVERIFIED / RELEASE-BLOCKING' });
export const LEGACY_FILES = ['index.html', 'demo.html', 'app.mjs', 'session.mjs', 'site.mjs', 'styles.css', 'milestone.json', 'assets/loop.svg', 'assets/native-home.webp', 'assets/native-active.webp', 'assets/native-expanded.webp', 'assets/provenance.json', 'media/walkthrough.mp4', 'media/walkthrough.vtt', 'media/walkthrough-poster.jpg', 'media/transcript.md', 'media/build-info.json'];
const roles = { 'index.html': 'page', 'demo.html': 'demo', 'app.mjs': 'demo-module', 'session.mjs': 'model-module', 'site.mjs': 'showcase-module', 'styles.css': 'stylesheet', 'milestone.json': 'compatibility', 'assets/loop.svg': 'logo', 'assets/native-home.webp': 'native-home', 'assets/native-active.webp': 'native-active', 'assets/native-expanded.webp': 'native-expanded', 'assets/provenance.json': 'capture-provenance', 'media/walkthrough.mp4': 'avp', 'media/walkthrough.vtt': 'captions', 'media/walkthrough-poster.jpg': 'poster', 'media/transcript.md': 'transcript-markdown', 'media/build-info.json': 'metadata', 'media/transcript.html': 'transcript', 'captures/focusloop-home.webp': 'screenshot-home', 'captures/focusloop-session.webp': 'screenshot-session', 'evidence/focusloop-verification.json': 'verification' };
export const SPECS = Object.entries(roles).map(([name, role]) => ({ role, sourcePath: name, portfolioPath: name.startsWith('captures/') ? `/images/projects/${basename(name)}` : name.startsWith('evidence/') ? `/evidence/${basename(name)}` : `/demos/focusloop/${name}`, encoding: /\.(mp4|jpg|webp)$/.test(name) ? 'binary' : 'utf8-lf', transform: name.endsWith('.html') ? 'focusloop-html-mount-v1' : 'none' })).sort((a, b) => a.sourcePath < b.sourcePath ? -1 : 1);
export const CARDS = Object.freeze({ 'captures/focusloop-home.webp': [81424, '4c376dc596e7b1791fc30ba6fa7bd5868e722e87f1bc9eeabf3cfbb3927296c5'], 'captures/focusloop-session.webp': [60792, '8dc95f26ca29e970644f4b02a9b7885fe25c1d4fb9be4b9727a4d045cfa31de4'] });
export const INPUTS = [...new Set([
  '.gitattributes', 'showcase/package.json', 'showcase/scripts/export.mjs', 'showcase/scripts/canonical-package.mjs', 'showcase/scripts/canonical-cli.mjs', 'showcase/scripts/canonical-browser-check.mjs', 'showcase/scripts/serve.mjs', 'showcase/scripts/phase6-approved-inputs.json', 'showcase/scripts/prepare-phase6-inputs.mjs', 'showcase/scripts/prepare-transcript.mjs', 'showcase/tests/canonical-package.test.mjs',
  'showcase/media/storyboard.json', 'docs/qa/evidence/native-ui-verification.json',
  ...SPECS.filter(s => s.role !== 'verification').map(s => `showcase/${s.sourcePath}`),
])].sort();
export const README = `# FocusLoop canonical producer package — transport v1

21 payloads plus manifest.json and this maintainer-only guide. Do not publish the
two control files, authoring scripts or tests; public source lives at
https://github.com/slvcn-jsh/FocusLoop.

Validate from the FocusLoop producer: npm --prefix showcase run package:validate -- --package <directory> --check-producer-inputs
Assemble: npm --prefix showcase run export -- --canonical --out <directory>
The retained legacy interface is npm --prefix showcase run export -- --out <new-directory>.

Verify bytes and SHA-256 exactly as stored. Do not normalize during integrity
checks. migration records narrow CRLF-to-LF export derivatives; originals remain
unchanged. Consumer applies focusloop-html-mount-v1 once to page/demo/transcript,
recording both raw and mounted identities. All other mappings are verbatim.

packageSource identifies actual producer inputs, not the historical device run.
changesSha256 hashes sorted <source-path>:<raw-sha256>\\n UTF-8 lines. The retained
media refers to ac54d8d / 0.3-native-ui; package baseline b099028 and modified
producer inputs are separate. Current local 0.7 development is not included.

Approved 86.021333-second native-screen-state AVP; independent synthetic captures
and local synthetic speech, not continuous interaction. Browser simulation is
separate and memory-only. Native Room, usage permissions, alarms, physical fold
behavior and TalkBack are not proven by this preview or package acceptance.

Source is public at https://github.com/slvcn-jsh/FocusLoop. Historical native evidence
is sanitized; no new device or production verification is asserted. Card WebPs retain
accepted portfolio bytes.
P5-L01 remains DEFERRED / DOCUMENTED LIMITATION.
P7-LINUX and P7-LINK remain OPEN / UNVERIFIED / RELEASE-BLOCKING.
This is producer delivery, not consumer intake or release certification.
`;

export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export const identity = bytes => ({ bytes: bytes.length, sha256: sha(bytes) });
export const jsonBytes = value => Buffer.from(`${JSON.stringify(value, null, 2)}\n`);
const same = (a, b, why) => assert.deepEqual(a, b, why);
export function safeRelative(name) {
  assert(typeof name === 'string' && name && !/[\\%:\x00-\x1f]/.test(name) && !name.startsWith('/') && name.split('/').every(p => p && p !== '.' && p !== '..'), `Unsafe relative path: ${name}`);
  return name;
}
export async function safePath(root, name) {
  root = resolve(root);
  const target = name === undefined ? root : resolve(root, safeRelative(name));
  assert(target === root || target.startsWith(root + sep), 'Path escapes owned root');
  let cursor = parse(target).root;
  for (const component of relative(cursor, target).split(sep).filter(Boolean)) {
    cursor = resolve(cursor, component);
    try { const info = await fs.lstat(cursor); assert(!info.isSymbolicLink(), `Symlink/junction forbidden: ${basename(cursor)}`); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  return target;
}
export async function readRegular(root, name) {
  const target = await safePath(root, name);
  assert((await fs.lstat(target)).isFile(), `Not a regular file: ${name}`);
  return fs.readFile(target);
}
export function decodeLF(bytes, name) {
  assert(!bytes.subarray(0, 3).equals(Buffer.from([239, 187, 191])), `${name}: BOM forbidden`);
  assert(!bytes.includes(13), `${name}: CR/CRLF forbidden in utf8-lf payload`);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
export function parseCanonical(bytes, name) {
  const result = JSON.parse(decodeLF(bytes, name));
  assert(bytes.equals(jsonBytes(result)), `${name}: noncanonical JSON (including duplicates/format/unknown values)`);
  return result;
}
function hygiene(text, name) {
  assert(!/github\.com[/:]slvcn-jsh\/(?:freshkeep|ResolveOps|procura)|(?:^|[\s"'=(])(?:[A-Za-z]:[\\/]|\/(?:Users|home)\/)|(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{15,}|AKIA[0-9A-Z]{16}|-----BEGIN [^-]*PRIVATE KEY|(?:postgres(?:ql)?|mongodb(?:\+srv)?):\/\//i.test(text), `${name}: private link/path or credential-like content`);
}
export async function inventory(root) {
  await safePath(root);
  const files = [];
  const expectedDirs = new Set(SPECS.flatMap(s => s.sourcePath.split('/').slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join('/'))));
  async function walk(dir, prefix = '') {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const name = prefix + entry.name;
      const target = await safePath(root, name);
      if (entry.isDirectory()) { assert(expectedDirs.has(name), `Unexpected package directory: ${name}`); await walk(target, name + '/'); }
      else { await readRegular(root, name); files.push(name); }
    }
  }
  await walk(root);
  return files.sort();
}
async function snapshot(repo) {
  const inputs = new Map();
  for (const name of INPUTS) inputs.set(name, await readRegular(repo, name));
  return inputs;
}
function sourceIdentity(repo, inputs) {
  const git = args => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const head = git(['rev-parse', 'HEAD']);
  if (head !== BASELINE) {
    try { execFileSync('git', ['merge-base', '--is-ancestor', BASELINE, head], { cwd: repo, stdio: 'ignore' }); }
    catch { assert.fail('Producer HEAD changed; baseline requires owner review before export'); }
  }
  return { baselineRevision: head, workingTree: git(['status', '--porcelain', '--untracked-files=all', '--', ...INPUTS]) ? 'modified' : 'clean', sourceInputs: INPUTS, changesSha256: sha(Buffer.from(INPUTS.map(n => `${n}:${sha(inputs.get(n))}\n`).join(''))) };
}
function legacyPayloads(inputs) {
  const anchors = JSON.parse(inputs.get('showcase/scripts/phase6-approved-inputs.json'));
  assert.equal(anchors.baselineRevision, BASELINE);
  const payloads = new Map(), migrations = [];
  for (const name of [...LEGACY_FILES, 'media/storyboard.json']) {
    const source = inputs.get(`showcase/${name}`);
    const anchor = anchors.entries[`showcase/${name}`];
    assert(anchor && source.length === anchor.bytes && sha(source) === anchor.sha256, `Approved source anchor changed: ${name}`);
    if (name === 'media/storyboard.json') continue;
    const binary = /\.(mp4|jpg|webp)$/.test(name);
    const output = binary ? source : Buffer.from(new TextDecoder('utf-8', { fatal: true }).decode(source).replaceAll('\r\n', '\n'));
    assert.equal(sha(output), anchor.lfSha256, `Unapproved derivative: ${name}`);
    payloads.set(name, output);
    if (!source.equals(output)) migrations.push({ sourcePath: name, kind: 'CRLF-to-LF-export-only', original: identity(source), output: identity(output), historicalGit: { bytes: anchor.gitBytes, sha256: anchor.gitSha256 }, crlfPairs: source.toString('utf8').split('\r\n').length - 1 });
  }
  for (const [name, [bytes, digest]] of Object.entries(CARDS)) {
    const content = inputs.get(`showcase/${name}`);
    same(identity(content), { bytes, sha256: digest }, `Approved card encoding changed: ${name}`);
    payloads.set(name, content);
  }
  return { payloads, migrations };
}
export function sanitizedEvidence(inputs, source) {
  const raw = inputs.get('docs/qa/evidence/native-ui-verification.json');
  const anchors = JSON.parse(inputs.get('showcase/scripts/phase6-approved-inputs.json'));
  const anchor = anchors.entries['docs/qa/evidence/native-ui-verification.json'];
  assert(raw.length === anchor.bytes && sha(raw) === anchor.sha256, 'Historical native evidence source changed');
  const native = JSON.parse(raw);
  same([native.date, native.versionName, native.implementationCommit, native.jvm.total, native.android.total], ['2026-11-17', '0.3-native-ui', TESTED_REVISION, 36, 26], 'Historical native identity/count mismatch');
  return {
    schemaVersion: 1, projectSlug: 'focusloop', kind: 'sanitized-historical-native-and-producer-attribution',
    historicalNative: { executedOn: native.date, version: native.versionName, testedRevision: native.implementationCommit, documentationRevision: MEDIA_REVISION, source: { path: 'docs/qa/evidence/native-ui-verification.json', ...identity(raw) }, build: native.build, jvm: { passed: 36, failures: 0, skipped: 0 }, instrumentation: { passed: 26, failures: 0, skipped: 0, interaction: 'Synthetic Compose state and semantic control actions; physical taps are not established.' }, lint: { errors: native.lint.errors, warnings: native.lint.warnings, informational: native.lint.information }, limitations: native.remaining },
    currentProducer: { inspectedOn: '2026-12-08', implementationBaseline: source.baselineRevision, workingTree: source.workingTree, includedInputsSha256: source.changesSha256, scope: 'Canonical assembly, raw-byte validation, transcript parity and package regression tests only; actual commands/results are in the producer acceptance report. No native tests rerun.' },
    deployment: { observedDeployedRevision: null, observedAt: null, note: 'No live deployment observation or consumer intake performed for Phase 6 producer work.' },
    boundaries: ['Browser simulation and native Android have separate implementations.', 'Only memory-local demo state; native usage access, Room storage, alarms, physical folding and TalkBack are not demonstrated.', 'Native counts are historical, not 0.7 development counts or new package acceptance results.', 'Independent synthetic native screenshots and synthetic narration; no personal usage data.'],
    sanitization: { policy: 'focusloop-historical-native-allowlist-v1', omitted: ['device', 'applicationId', 'apkSha256', 'upgradePreservation private-row details', 'raw logs', 'private source URLs', 'absolute machine paths'], note: 'Allowlisted dated results and revision anchors only. No assertion that omitted fields contained secrets.' },
    gates: GATES,
  };
}
function chapters(inputs) {
  const board = JSON.parse(inputs.get('showcase/media/storyboard.json'));
  const media = JSON.parse(inputs.get('showcase/media/build-info.json'));
  return board.segments.map((s, i) => ({ id: s.id, title: s.title.replaceAll('\n', ' '), narration: s.narration, startSeconds: media.segments[i].start, durationSeconds: media.segments[i].duration, source: `docs/qa/evidence/native-ui/${s.screenshot}`, sourceSha256: null, captureTime: null, note: 'Retained independent native synthetic fixture; precise capture timestamp unavailable.' }));
}
function manifestFor(inputs, payloads, source, migrations) {
  const anchors = JSON.parse(inputs.get('showcase/scripts/phase6-approved-inputs.json'));
  return {
    schemaVersion: 1, projectSlug: 'focusloop', sourcePublic: true, repositoryUrl: REPOSITORY_URL, packageSource: source,
    android: { version: '0.3-native-ui', sourceCommit: MEDIA_REVISION }, preview: { showcaseVersion: '0.1.0', updated: '2026-12-05' },
    revisions: { testedRevision: TESTED_REVISION, testedDate: '2026-11-17', mediaRevision: MEDIA_REVISION, mediaDate: '2026-12-05', observedDeployedRevision: null, observedDeployedAt: null, artifactFirstCommittedAtRevision: '9c0ac17d58225aa775cbbf96bc5269ebbd2b185c', attributionNote: 'mediaRevision names the approved native reference, not the later AVP assembly or current producer baseline. Native implementation/test record, media, packaging and current verification are distinct. No current deployment claim.' },
    developmentBaseline: { observedOn: anchors.recordedAt, remoteBranch: 'master', remoteRevision: anchors.remoteDevelopmentRevision, localDevelopmentRevision: anchors.localDevelopmentRevision, localDevelopmentVersion: anchors.localDevelopmentVersion, included: false, note: 'Read-only baseline observation. Local 0.7 changes were not synchronized or incorporated.' },
    demo: { kind: 'embedded-preview', previewType: 'browser-simulation', embedUrl: '/demos/focusloop/demo.html', fullViewUrl: '/demos/focusloop/demo.html', overviewUrl: '/demos/focusloop/index.html', embedTitle: 'FocusLoop browser simulation with sample data', persistence: 'memory-only', resetSupported: true, embedHeight: 1100, resetNote: 'Reset confirmation clears only tab-local demo state; reload also clears it. Native records are untouched.', persistenceLabel: 'Browser simulation only. Android Room, permissions, reminders and device recovery are separate.' },
    avp: { status: 'approved', src: '/demos/focusloop/media/walkthrough.mp4', poster: '/demos/focusloop/media/walkthrough-poster.jpg', durationSeconds: 86.021333, width: 1280, height: 720, provenanceKind: 'native-screen-state-sequence', narrationKind: 'synthetic-speech', generatedAt: null, assemblyDate: '2026-12-05', capturedAt: null, captions: { mode: 'webvtt', vttSrc: '/demos/focusloop/media/walkthrough.vtt', transcriptHref: '/demos/focusloop/media/transcript.html', isVerbatimTranscript: true }, chapters: chapters(inputs), caveat: 'Independent native synthetic test screens with local synthetic narration, not continuous live interaction or native-device verification. Exact assembly time is not recorded.' },
    screenshots: Object.entries(CARDS).map(([file], i) => ({ role: i ? 'session' : 'home', file, width: 945, height: 2176, captureMethod: 'synthetic-native-capture', capturedAt: null, source: `docs/qa/evidence/native-ui/${i ? 'compact-active' : 'compact-home'}.png`, sourceSha256: null, sourceBaseRevision: null, sourceWorkingTree: null, contentCompatibleAncestor: MEDIA_REVISION, origin: 'retained-portfolio-webp', reviewDate: '2026-11-18', attributionNote: 'Exact approved portfolio card WebP, distinct from the bundle native image encoding. The historical portfolio import names the PNG but does not establish its encoding-input hash, precise capture time or capture worktree; those identities remain unknown.' })),
    evidence: { src: '/evidence/focusloop-verification.json', kind: 'sanitized-historical-native-and-producer-attribution', executedOn: '2026-11-17', testedRevision: TESTED_REVISION, currentProducerBaseline: source.baselineRevision, record: 'evidence/focusloop-verification.json' },
    files: SPECS.map(spec => ({ role: spec.role, sourcePath: spec.sourcePath, portfolioPath: spec.portfolioPath, ...identity(payloads.get(spec.sourcePath)), encoding: spec.encoding, transform: spec.transform })),
    migration: { policy: 'Declared export-only CRLF-to-LF derivatives; original sources and approved binary bytes preserved. Never normalize during raw integrity checks.', textDerivatives: migrations }, gates: GATES,
  };
}
export function validateDependencies(payloads) {
  let count = 0;
  function check(name, url) {
    if (url.startsWith('#')) { assert(payloads.get(name).toString().includes(`id="${url.slice(1)}"`), `Missing fragment: ${name} ${url}`); return; }
    assert(!/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(url), `Nonportable/external reference: ${name} ${url}`);
    const [path, fragment] = url.split('#');
    const target = posix.normalize(posix.join(posix.dirname(name), path.split('?')[0]));
    assert(payloads.has(target), `Missing dependency: ${name} -> ${url}`);
    if (fragment) assert(payloads.get(target).toString().includes(`id="${fragment}"`), `Missing target fragment: ${url}`);
    count++;
  }
  for (const [name, bytes] of payloads) {
    if (name.endsWith('.html')) for (const match of bytes.toString().matchAll(/(?:href|src|poster)="([^"]+)"/g)) check(name, match[1]);
    if (name.endsWith('.mjs')) {
      for (const match of bytes.toString().matchAll(/(?:from\s*|import\s*)["']([^"']+)["']|new URL\(["']([^"']+)["']/g)) check(name, match[1] ?? match[2]);
    }
    if (name.endsWith('.css')) for (const match of bytes.toString().matchAll(/url\(["']?([^"')]+)["']?\)/g)) check(name, match[1]);
  }
  return count;
}
function verifyNarration(inputs, payloads) {
  const board = JSON.parse(inputs.get('showcase/media/storyboard.json'));
  const media = JSON.parse(inputs.get('showcase/media/build-info.json'));
  const vtt = decodeLF(payloads.get('media/walkthrough.vtt'), 'captions');
  const blocks = vtt.split(/\n\n+/).filter(b => b.includes(' --> '));
  assert.equal(blocks.length, 22, 'Retain all 22 approved caption cues');
  const clock = value => { const [h, m, s] = value.split(':').map(Number); return h * 3600 + m * 60 + s; };
  let previous = 0;
  for (const block of blocks) {
    const [line] = block.split('\n');
    const [a, b] = line.split(' --> ').map(clock);
    assert(Number.isFinite(a) && a >= previous && b > a && b <= 86.021333, 'Invalid caption cue timing');
    previous = b;
  }
  const normalize = text => text.replace(/\s+/g, ' ').trim();
  const narration = board.segments.map(s => s.narration).join(' ');
  same(normalize(blocks.map(b => b.split('\n').slice(1).join(' ')).join(' ')), normalize(narration), 'Approved caption text differs from authentic narration');
  const markdown = payloads.get('media/transcript.md').toString();
  for (const segment of board.segments) assert(markdown.includes(segment.narration), `Retained Markdown omits narration: ${segment.id}`);
  assert(payloads.get('media/transcript.html').equals(Buffer.from(renderTranscript(board, media))), 'HTML transcript is not the complete verbatim derived narration');
}
export async function assemble(repo = ROOT, sourceOverride) {
  const inputs = await snapshot(repo);
  const source = sourceOverride ?? sourceIdentity(repo, inputs);
  same(Object.keys(source).sort(), ['baselineRevision', 'changesSha256', 'sourceInputs', 'workingTree'].sort(), 'Unexpected package source fields');
  assert.match(source.baselineRevision, /^[a-f0-9]{40}$/);
  assert(['clean', 'modified'].includes(source.workingTree));
  assert.match(source.changesSha256, /^[a-f0-9]{64}$/);
  same(source.sourceInputs, INPUTS, 'Source subset must be exact and sorted');
  const { payloads, migrations } = legacyPayloads(inputs);
  const board = JSON.parse(inputs.get('showcase/media/storyboard.json'));
  const media = JSON.parse(inputs.get('showcase/media/build-info.json'));
  const transcript = inputs.get('showcase/media/transcript.html');
  assert(transcript.equals(Buffer.from(renderTranscript(board, media))), 'Transcript authoring source is stale');
  payloads.set('media/transcript.html', transcript);
  payloads.set('evidence/focusloop-verification.json', jsonBytes(sanitizedEvidence(inputs, source)));
  for (const spec of SPECS) if (spec.encoding === 'utf8-lf') hygiene(decodeLF(payloads.get(spec.sourcePath), spec.sourcePath), spec.sourcePath);
  validateDependencies(payloads);
  verifyNarration(inputs, payloads);
  const manifest = manifestFor(inputs, payloads, source, migrations);
  const contents = new Map([...payloads, ['manifest.json', jsonBytes(manifest)], ['README.md', Buffer.from(README)]]);
  return { inputs, manifest, contents };
}
export async function verifyPackage(directory, { repo = ROOT, checkProducer = false, probe = true } = {}) {
  const raw = await readRegular(directory, 'manifest.json');
  const manifest = parseCanonical(raw, 'manifest.json');
  assert.equal(manifest.schemaVersion, 1, 'Unsupported schemaVersion');
  assert.equal(manifest.projectSlug, 'focusloop', 'Wrong application profile');
  assert.equal(manifest.sourcePublic, true, 'Public source visibility required');
  assert.equal(manifest.repositoryUrl, REPOSITORY_URL, 'Unexpected public repositoryUrl');
  const expectedNames = [...SPECS.map(s => s.sourcePath), 'manifest.json', 'README.md'].sort();
  same(await inventory(directory), expectedNames, 'Package inventory must be exactly 21 payloads + 2 controls');
  assert.equal(manifest.files?.length, 21, 'Expected exactly 21 fixed file roles');
  for (const [i, spec] of SPECS.entries()) {
    const entry = manifest.files[i];
    safeRelative(entry.sourcePath);
    same([entry.role, entry.sourcePath, entry.portfolioPath, entry.encoding, entry.transform], [spec.role, spec.sourcePath, spec.portfolioPath, spec.encoding, spec.transform], 'Fixed role/path/encoding/mount mismatch');
    const bytes = await readRegular(directory, spec.sourcePath);
    assert(Number.isSafeInteger(entry.bytes) && entry.bytes > 0 && /^[a-f0-9]{64}$/.test(entry.sha256), 'Invalid byte identity');
    same(identity(bytes), { bytes: entry.bytes, sha256: entry.sha256 }, `Raw byte/hash mismatch: ${spec.sourcePath}`);
    if (spec.encoding === 'utf8-lf') hygiene(decodeLF(bytes, spec.sourcePath), spec.sourcePath);
  }
  hygiene(decodeLF(raw, 'manifest.json'), 'manifest.json');
  const expected = await assemble(repo, manifest.packageSource);
  for (const [name, bytes] of expected.contents) assert((await readRegular(directory, name)).equals(bytes), `Independent source/projection disagreement: ${name}`);
  if (checkProducer) same(manifest.packageSource, sourceIdentity(repo, expected.inputs), 'Current producer inputs differ from package identity');
  if (probe) {
    const result = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size', '-show_entries', 'stream=codec_name,width,height,pix_fmt', '-of', 'json', resolve(directory, 'media/walkthrough.mp4')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
    assert(Math.abs(Number(result.format.duration) - 86.021333) < 0.001, 'AVP duration changed');
    assert(result.streams.some(s => s.codec_name === 'h264' && s.width === 1280 && s.height === 720 && s.pix_fmt === 'yuv420p') && result.streams.some(s => s.codec_name === 'aac'), 'AVP codec/dimensions/audio mismatch');
    const movie = expected.contents.get('media/walkthrough.mp4');
    assert(movie.indexOf(Buffer.from('moov')) < movie.indexOf(Buffer.from('mdat')), 'AVP faststart atom order changed');
  }
  return { ok: true, payloads: 21, packageFiles: 23, manifest: identity(raw), producerChangesSha256: manifest.packageSource.changesSha256, captionCues: 22, narrationChapters: 8, durationSeconds: 86.021333, producerInputsChecked: checkProducer, gates: GATES };
}
export async function packageCanonical(destination, { repo = ROOT, probe = true, fault = () => {} } = {}) {
  destination = resolve(destination);
  repo = resolve(repo);
  await safePath(destination);
  // Outputs are allowed only in this producer's explicitly disposable output trees.
  assert(['tmp', 'output'].some(name => destination.startsWith(resolve(repo, name) + sep)), 'Canonical output must be below producer tmp/ or output/');
  const { contents } = await assemble(repo);
  let previous = null, exists = true;
  try { await fs.lstat(destination); }
  catch (error) { if (error.code !== 'ENOENT') throw error; exists = false; }
  if (exists) {
    await verifyPackage(destination, { repo, probe: false });
    previous = new Map(await Promise.all([...contents.keys()].map(async name => [name, await readRegular(destination, name)])));
  }
  await fs.mkdir(dirname(destination), { recursive: true });
  await safePath(dirname(destination));
  const temporary = await fs.mkdtemp(resolve(dirname(destination), '.focusloop-stage-'));
  const stage = resolve(temporary, 'package'), backup = resolve(temporary, 'previous');
  let recovery = false;
  try {
    await fs.mkdir(stage);
    for (const [name, bytes] of contents) {
      const target = resolve(stage, name);
      await fs.mkdir(dirname(target), { recursive: true });
      await fs.writeFile(target, bytes, { flag: 'wx' });
    }
    await fault('after-write', stage);
    const result = await verifyPackage(stage, { repo, checkProducer: true, probe });
    if (previous) {
      await verifyPackage(destination, { repo, probe: false });
      for (const [name, bytes] of previous) assert((await readRegular(destination, name)).equals(bytes), 'Concurrent output edit detected');
      if ([...contents].every(([name, bytes]) => previous.get(name).equals(bytes))) return { ...result, output: relative(repo, destination).replaceAll('\\', '/'), changedFiles: [] };
      await fs.rename(destination, backup);
    }
    try {
      await fault('before-publish', stage);
      await safePath(destination);
      let appeared = false;
      try { await fs.lstat(destination); appeared = true; }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      assert(!appeared, 'Concurrent destination creation detected');
      await fs.rename(stage, destination);
    }
    catch (error) {
      if (previous) {
        try { await fs.rename(backup, destination); }
        catch (rollback) { recovery = true; throw new Error(`Publish and rollback failed; prior package retained at ${backup}`, { cause: rollback }); }
      }
      throw error;
    }
    return { ...result, output: relative(repo, destination).replaceAll('\\', '/'), changedFiles: [...contents].filter(([n, b]) => !previous?.get(n)?.equals(b)).map(([n]) => n).sort() };
  } finally {
    if (!recovery) {
      assert(dirname(temporary) === dirname(destination) && basename(temporary).startsWith('.focusloop-stage-'), 'Unsafe cleanup target');
      await safePath(temporary);
      await fs.rm(temporary, { recursive: true, force: true });
    }
  }
}
