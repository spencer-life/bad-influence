import { cp, mkdir, rm, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = resolve(root, 'dist');
// Ship the reviewed local copy only if it matches the lockfile-installed package.
const manifest = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const installed = JSON.parse(await readFile(resolve(root, 'node_modules/gsap/package.json'), 'utf8'));
const source = await readFile(resolve(root, 'node_modules/gsap/dist/gsap.min.js'));
const vendor = await readFile(resolve(root, 'public/vendor/gsap.min.js'));
if (installed.version !== manifest.dependencies.gsap || !source.equals(vendor)) {
  throw new Error('GSAP browser asset differs from the pinned dependency. Run aube install --frozen-lockfile, then aube run vendor:gsap.');
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(resolve(root, 'public'), output, { recursive: true });
await cp(resolve(root, 'shared'), resolve(output, 'shared'), { recursive: true });
console.log(`Built static app assets in ${output}`);
