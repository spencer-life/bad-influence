import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

const base = process.env.BASE_URL || 'http://127.0.0.1:8791';
const origin = new URL(base).origin;
const maliciousName = '<b>Blair</b>';
const session = `bad-influence-nickname-${process.pid}`;
const profile = mkdtempSync(join(tmpdir(), 'bad-influence-nickname-'));
const log = [];
let localServer;
let browserOpened = false;
let authInitFile;
let host;
let guest;

async function request(path, data, token) {
  const response = await fetch(`${base}${path}`, {
    method: data === undefined ? 'GET' : 'POST',
    headers: {
      ...(data === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: 'no-store',
  });
  const result = await response.json();
  assert.ok(response.ok, `API ${path} returned ${response.status}: ${result.error || 'request failed'}`);
  return result;
}

async function waitForServer() {
  const until = Date.now() + 10_000;
  while (Date.now() < until) {
    if (localServer?.exitCode !== null && localServer?.exitCode !== undefined) {
      throw new Error(`Local server exited with ${localServer.exitCode}`);
    }
    try { if ((await fetch(base)).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error(`Local server did not become available at ${base}`);
}

function browser(...args) {
  try {
    const command = ['--session', session, '--profile', profile];
    if (args[0] === 'open' && authInitFile) command.push('--init-script', authInitFile);
    return execFileSync('agent-browser', [...command, ...args], {
      encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`agent-browser ${args.join(' ')} failed${detail ? `:\n${detail}` : ''}`, { cause: error });
  }
}

function check(condition, message) {
  assert.ok(condition, message);
  log.push(`PASS ${message}`);
}

function waitFor(expression, message, timeout = 15_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if (browser('eval', `Boolean(${expression})`) === 'true') return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
  }
  throw new Error(`Timed out waiting for ${message}`);
}

async function action(player, fields) {
  return request(`/api/rooms/${player.code}/actions`, { id: randomUUID(), ...fields }, player.token);
}

async function state(player) {
  return request(`/api/rooms/${player.code}/state`, undefined, player.token);
}

try {
  if (!process.env.BASE_URL) {
    localServer = spawn(process.execPath, ['server.mjs'], {
      env: { ...process.env, HOST: '127.0.0.1', PORT: '8791' }, stdio: 'ignore',
    });
    await waitForServer();
  }

  host = await request('/api/rooms', {
    name: maliciousName, pack: 'mild', rounds: 5, phaseSeconds: 0, flow: 'batch',
  });
  guest = await request(`/api/rooms/${host.code}/join`, { name: 'Avery', requestId: randomUUID() });
  await action(host, { type: 'accept', accepted: true });
  await action(guest, { type: 'accept', accepted: true });
  await action(host, { type: 'start' });

  for (let i = 0; i < 5; i++) {
    const [hostState, guestState] = await Promise.all([state(host), state(guest)]);
    assert.equal(hostState.phase, 'answer');
    assert.equal(guestState.phase, 'answer');
    await action(host, { type: 'answer', roundId: hostState.roundId, option: i % 4 });
    await action(guest, { type: 'answer', roundId: guestState.roundId, option: (i + 1) % 4 });
  }
  check((await state(host)).phase === 'predict', 'both players sealed all five answers before predictions');

  for (let i = 0; i < 5; i++) {
    const [hostState, guestState] = await Promise.all([state(host), state(guest)]);
    assert.equal(hostState.phase, 'predict');
    assert.equal(guestState.phase, 'predict');
    await action(host, { type: 'predict', roundId: hostState.roundId, option: (i + 1) % 4, stake: 25 });
    await action(guest, { type: 'predict', roundId: guestState.roundId, option: i % 4, stake: 25 });
  }
  const exposure = await state(host);
  check(exposure.phase === 'exposure', 'real API fixture reaches batch exposure after five answers and predictions');
  await action(host, { type: 'pause', batchId: exposure.batchId, revealStepId: exposure.revealStepId });
  const paused = await state(host);
  check(paused.paused && paused.pausedBy === host.playerId, 'API pauses exposure before browser startup');

  authInitFile = resolve(profile, 'authenticated-session.js');
  writeFileSync(authInitFile,
    `if(location.origin===${JSON.stringify(origin)})localStorage.setItem(${JSON.stringify(`bad-influence:player:${host.code}`)},${JSON.stringify(JSON.stringify(host))});`,
    { mode: 0o600 });
  browser('open', base);
  browserOpened = true;
  browser('wait', '#entry-form');
  browser('eval', `location.href=${JSON.stringify(`/?room=${host.code}`)}`);
  waitFor("document.querySelector('.exposure-curtain')&&document.querySelector('#pause-reveal')?.textContent.includes('Resume')", 'authenticated host paused exposure');
  waitFor("document.querySelector('.pause-note')?.textContent.includes('<b>Blair</b> paused')", 'host pause note with literal nickname');
  const noteValue = JSON.parse(browser('eval', `JSON.stringify({text:document.querySelector('.pause-note')?.textContent,hasInjectedBold:!!document.querySelector('.pause-note b'),paused:document.querySelector('#pause-reveal')?.textContent.includes('Resume')})`));
  const note = typeof noteValue === 'string' ? JSON.parse(noteValue) : noteValue;
  check(note.text.includes('<b>Blair</b> paused'), 'pause note preserves nickname markup as literal text');
  check(!note.hasInjectedBold, 'pause note contains no injected bold element');
  check(note.paused, 'authenticated host UI renders the API-paused exposure state');
  const errors = browser('errors');
  check(!/Uncaught|Error:|failed/i.test(errors), 'no uncaught browser errors');

  console.log([
    'Hostile nickname pause-note regression: PASS',
    ...log.map(item => `- ${item}`),
    `- Observed pause-note text: ${note.text}`,
  ].join('\n'));
} finally {
  if (browserOpened) { try { browser('close'); } catch {} }
  if (host && guest) {
    try { await action(host, { type: 'leave' }); } catch {}
    try { await action(guest, { type: 'leave' }); } catch {}
  }
  rmSync(profile, { recursive: true, force: true });
  if (localServer && localServer.exitCode === null) localServer.kill('SIGTERM');
}
