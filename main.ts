// main.ts — membangun dossier entry dari app/ + screenshots/.
// Node 22, stdlib saja. Menyalin app/ dan screenshots/ ke direktori output,
// lalu menulis dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// Direktori output: MAKEFUN_OUTPUT_DIR bila di-set, kalau tidak /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const rootDir = resolve(import.meta.dirname);

function copyTree(name: string): void {
  const src = join(rootDir, name);
  if (!existsSync(src)) throw new Error('missing ' + name + '/ in ' + rootDir);
  cpSync(src, join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('wrote ' + join(outDir, 'dossier.json') + ' (' + dossier.length + ' bytes)');
