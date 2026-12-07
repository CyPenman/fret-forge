// Regenerates the precache list + cache version in sw.js from the files on disk.
// Run after changing any app file:  node tools/build-sw.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname;
const include = ['index.html', 'manifest.webmanifest', 'css', 'js', 'fonts', 'icons'];
const files = [];
function walk(p) {
  const st = statSync(p);
  if (st.isDirectory()) readdirSync(p).sort().forEach((f) => walk(join(p, f)));
  else if (!/\.(txt|md)$/.test(p)) files.push(relative(root, p));
}
include.forEach((i) => walk(join(root, i)));
const hash = createHash('sha256');
files.forEach((f) => hash.update(f).update(readFileSync(join(root, f))));
const version = hash.digest('hex').slice(0, 10);
const swPath = join(root, 'sw.js');
let sw = readFileSync(swPath, 'utf8');
sw = sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`);
sw = sw.replace(/\/\/ ASSETS-START[\s\S]*\/\/ ASSETS-END/, `// ASSETS-START\nconst ASSETS = [\n  './',\n${files.map((f) => `  './${f}',`).join('\n')}\n];\n// ASSETS-END`);
writeFileSync(swPath, sw);
console.log(`sw.js: ${files.length} assets, version ${version}`);
