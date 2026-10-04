// Refresh the committed local browser asset from the pinned, installed package.
import { cp, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const installed = JSON.parse(await readFile(new URL('node_modules/gsap/package.json', root), 'utf8'));
if (installed.version !== manifest.dependencies.gsap) throw new Error('Install the pinned GSAP version before syncing its browser asset.');
const output = new URL('public/vendor/', root);
await mkdir(output, { recursive: true });
await cp(new URL('node_modules/gsap/dist/gsap.min.js', root), new URL('gsap.min.js', output));
console.log(`Synced GSAP ${installed.version} to ${fileURLToPath(output)}; its upstream license header is retained.`);
