import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { changedKeys, wave1Hashes, wave2Hashes } from '../tests/helpers/geometry-hash.js';

const waves = [
  { name: 'wave 1', file: new URL('../tests/golden/wave1-geometry-hashes.json', import.meta.url), hashes: wave1Hashes },
  { name: 'wave 2', file: new URL('../tests/golden/wave2-geometry-hashes.json', import.meta.url), hashes: wave2Hashes },
];
const serialise = (hashes) => {
  const types = Object.entries(hashes).map(([type, entries]) => {
    const lines = Object.entries(entries).map(([key, digest]) => `  ${JSON.stringify(key)}: ${JSON.stringify(digest)}`);
    return ` ${JSON.stringify(type)}: {\n${lines.join(',\n')}\n }`;
  });
  return `{\n${types.join(',\n')}\n}\n`;
};
const check = process.argv.includes('--check');
const only = process.argv.find((a) => a.startsWith('--wave='))?.slice(7);
const selected = waves.filter((w) => !only || w.name === `wave ${only}`);

let changed = 0;
for (const wave of selected) {
  const next = wave.hashes();
  if (check) {
    const previous = existsSync(wave.file) ? JSON.parse(readFileSync(wave.file, 'utf8')) : {};
    for (const [type, entries] of Object.entries(next)) {
      const diff = changedKeys(previous[type], entries);
      changed += diff.length;
      console.log(`${wave.name} ${type}: ${diff.length} of ${Object.keys(entries).length} items differ${diff.length ? ` (${diff.slice(0, 8).join(', ')})` : ''}`);
    }
  } else {
    writeFileSync(wave.file, serialise(next));
    for (const [type, entries] of Object.entries(next)) console.log(`${wave.name} ${type}: ${Object.keys(entries).length} hashes written`);
  }
}
if (check) process.exit(changed ? 1 : 0);
