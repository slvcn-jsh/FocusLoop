// One-time, read-only bootstrap of the two accepted portfolio card encodings.
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { CARDS, ROOT, identity, readRegular, safePath } from './canonical-package.mjs';

const flag = process.argv.indexOf('--portfolio');
assert(flag >= 0 && process.argv[flag + 1], 'Pass --portfolio <existing portfolio checkout>');
const portfolio = resolve(process.argv[flag + 1]);
const targetRoot = await safePath(ROOT, 'showcase/captures');
const pending = [];
for (const [capture, [length, digest]] of Object.entries(CARDS)) {
  const name = capture.slice('captures/'.length);
  const bytes = await readRegular(portfolio, `public/images/projects/${name}`);
  assert.deepEqual(identity(bytes), { bytes: length, sha256: digest }, `Unapproved card: ${name}`);
  try { assert.deepEqual(await readRegular(targetRoot, name), bytes, `Preserve independently edited card: ${name}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; pending.push([name, bytes]); }
}
await mkdir(targetRoot, { recursive: true });
for (const [name, bytes] of pending) await writeFile(await safePath(targetRoot, name), bytes, { flag: 'wx' });
console.log(`Verified two accepted card encodings; created ${pending.length}. No portfolio writes or re-encoding.`);
