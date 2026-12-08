import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { packageCanonical, verifyPackage } from './canonical-package.mjs';

export async function main(args) {
  const options = {};
  for (let i = 0; i < args.length; i++) {
    const name = args[i];
    assert(['--canonical', '--validate', '--out', '--package', '--check-producer-inputs'].includes(name), `Unknown option: ${name}`);
    assert(!(name in options), `Repeated option: ${name}`);
    if (['--out', '--package'].includes(name)) {
      assert(args[i + 1] && !args[i + 1].startsWith('--'), `Missing value: ${name}`);
      options[name] = args[++i];
    } else options[name] = true;
  }
  let result;
  if (options['--validate']) {
    assert(options['--package'] && !options['--out'] && !options['--canonical'], 'Validate: --validate --package <directory> [--check-producer-inputs]');
    result = await verifyPackage(resolve(options['--package']), { checkProducer: !!options['--check-producer-inputs'] });
  } else {
    assert(options['--canonical'] && options['--out'] && !options['--package'] && !options['--check-producer-inputs'], 'Export: --canonical --out <directory below producer tmp/ or output/>');
    result = await packageCanonical(resolve(options['--out']));
  }
  console.log(JSON.stringify(result, null, 2));
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main(process.argv.slice(2));
}
