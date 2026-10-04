// Contract checks in a VM, not an assertion of real-device PWA installation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
const source = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
function harness() {
  const listeners = {}, keys = [], network = [], cached = new Response('app-shell');
  runInNewContext(source, {
    URL,
    self: {location:{origin:'https://game.example'}, addEventListener:(event,callback)=>listeners[event]=callback},
    caches: {open:async()=>({match:async key=>{keys.push(key);return cached;}})},
    fetch:async request=>{network.push(request);return new Response('network');},
  });
  return {listeners,keys,network,cached};
}
test('service worker does not intercept API, external, or mutation requests', () => {
  const {listeners,keys,network}=harness();
  for(const request of [
    {url:'https://game.example/api/rooms/ABC234/state',method:'GET'},
    {url:'https://game.example/api/rooms',method:'POST'},
    {url:'https://unrelated.example/app.js',method:'GET'},
  ]) listeners.fetch({request,respondWith:()=>assert.fail('This must bypass the shell cache')});
  assert.equal(keys.length,0);assert.equal(network.length,0);
});
test('cached navigation uses a generic shell key, not an invite or credential', async () => {
  const {listeners,keys,network}=harness();let response;
  listeners.fetch({request:{url:'https://game.example/?room=ABC234',method:'GET',mode:'navigate'},respondWith:p=>response=p});
  assert.equal(await (await response).text(),'app-shell');
  assert.deepEqual(keys,['/']);assert.equal(network.length,0);
});
test('active worker serves its coherent cached release instead of mixing new network scripts', async () => {
  const {listeners,keys,network}=harness();let response;
  listeners.fetch({request:{url:'https://game.example/app.js',method:'GET',mode:'cors'},respondWith:p=>response=p});
  await response;assert.deepEqual(keys,['/app.js']);assert.equal(network.length,0);
  assert.ok(!source.includes('self.skipWaiting()'));
});
test('offline shell installation includes HTML scripts and their local module dependencies', async () => {
  const listeners = {};
  let shell;
  runInNewContext(source, {
    self: { addEventListener: (event, callback) => listeners[event] = callback },
    caches: { open: async () => ({ addAll: async paths => { shell = [...paths]; } }) },
  });
  let installation;
  listeners.install({ waitUntil: promise => { installation = promise; } });
  await installation;
  const visited = new Set();
  async function verifyModule(path) {
    if (visited.has(path)) return;
    visited.add(path);
    assert.ok(shell.includes(path), `Offline shell must include ${path}`);
    const file = path.startsWith('/shared/') ? `..${path}` : `../public${path}`;
    const module = await readFile(new URL(file, import.meta.url), 'utf8');
    for (const match of module.matchAll(/^import\s+(?:.*?from\s+)?['"]([^'"]+)['"]/gm)) {
      const dependency = new URL(match[1], `https://game.example${path}`).pathname;
      await verifyModule(dependency);
    }
  }
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const match of html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)) await verifyModule(match[1]);
});
