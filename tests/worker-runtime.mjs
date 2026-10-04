// Exercise the real workerd/SQLite runtime across process loss, without publishing.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const storage = await mkdtemp(join(tmpdir(), 'bad-influence-runtime-'));
const base = 'http://127.0.0.1:8792';
let processHandle;
let output = '';
async function start() {
  output = '';
  processHandle = spawn('wrangler', ['dev', '--ip', '127.0.0.1', '--port', '8792', '--persist-to', storage], {
    detached: true,
    env: { ...process.env, WRANGLER_LOG_PATH: join(storage, 'wrangler.log'), WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  for (const pipe of [processHandle.stdout, processHandle.stderr]) pipe.on('data', data => { output = (output + data).slice(-8000); });
  for (let tries = 0; tries < 150; tries++) {
    if (processHandle.exitCode !== null) throw new Error(`Wrangler exited: ${output}`);
    try { if ((await fetch(base, { signal: AbortSignal.timeout(1000) })).ok) return; } catch {}
    await delay(200);
  }
  throw new Error(`Wrangler did not become ready: ${output}`);
}
async function stop() {
  if (!processHandle) return;
  const child = processHandle;
  processHandle = null;
  const exited = new Promise(resolve => child.once('exit', resolve));
  // Kill only this test's process group. No shutdown hook can write missing data.
  try { process.kill(-child.pid, 'SIGKILL'); } catch {}
  await Promise.race([exited, delay(3000)]);
}
async function api(path, data, session) {
  const response = await fetch(base + path, {
    method: data === undefined ? 'GET' : 'POST',
    headers: { ...(data === undefined ? {} : { 'Content-Type': 'application/json' }), ...(session ? { Authorization: `Bearer ${session.token}` } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(10_000),
  });
  const result = await response.json();
  assert.ok(response.ok, `${response.status}: ${result.error || 'Unexpected response'}`);
  return result;
}
const state = session => api(`/api/rooms/${session.code}/state`, undefined, session);
const action = (session, payload) => api(`/api/rooms/${session.code}/actions`, payload, session);
const command = (type, extra = {}) => ({ id: crypto.randomUUID(), type, ...extra });

try {
  await start();
  const a = await api('/api/rooms', { name: 'Runtime A', pack: 'mild', rounds: 4 });
  const b = await api(`/api/rooms/${a.code}/join`, { name: 'Runtime B', requestId: crypto.randomUUID() });
  const display = await api(`/api/rooms/${a.code}/display`, { requestId: crypto.randomUUID() });
  await Promise.all([action(a, command('accept', { accepted: true })), action(b, command('accept', { accepted: true }))]);
  await action(a, command('start'));
  for (let round = 0; round < 4; round++) {
    const initial = await state(a);
    assert.equal(initial.phase, 'answer');
    const roundId = initial.roundId;
    const locked = command('answer', { roundId, option: 0 });
    await action(a, locked);
    if (round === 0) {
      await stop();
      await start();
      const restored = await state(a);
      assert.equal(restored.roundId, roundId);
      assert.equal(restored.self.ownAnswer, 0);
      assert.equal(restored.players.length, 2);
      assert.equal((await state(b)).self.ownAnswer, null);
      assert.equal((await state(display)).answers, null);
      await action(a, locked);
      assert.equal((await state(a)).revision, restored.revision);
      console.log('PASS abrupt runtime restart preserves the private locked answer, seats and action deduplication');
    }
    await action(b, command('answer', { roundId, option: 2 }));
    const guessA = command('predict', { roundId, option: 2, stake: 50 });
    const guessB = command('predict', { roundId, option: 1, stake: 25 });
    await Promise.all([action(a, guessA), action(b, guessB), action(a, guessA)]);
    const revealed = await state(a);
    assert.equal(revealed.phase, 'reveal');
    assert.equal(revealed.players[0].score, 100 + (round + 1) * 50);
    assert.equal(revealed.players[1].score, 100 - (round + 1) * 25);
    if (round === 0) {
      await stop();
      await start();
      const restored = await state(b);
      assert.deepEqual(restored.players.map(p => p.score), revealed.players.map(p => p.score));
      await Promise.all([action(a, guessA), action(b, guessB)]);
      assert.deepEqual((await state(a)).players.map(p => p.score), [150, 75]);
      console.log('PASS concurrent final predictions persist exactly one scoring result through a second abrupt restart');
    }
    await Promise.all([action(a, command('continue', { roundId })), action(b, command('continue', { roundId }))]);
  }
  assert.equal((await state(a)).phase, 'finished');
  assert.deepEqual((await state(b)).players.map(p => p.score), [300, 0]);
  console.log('PASS real SQLite-backed runtime completes all four rounds with identical final scores');

  const timedA = await api('/api/rooms', { name: 'Timed A', pack: 'mild', rounds: 4, phaseSeconds: 30 });
  const timedB = await api(`/api/rooms/${timedA.code}/join`, { name: 'Timed B', requestId: crypto.randomUUID() });
  await Promise.all([action(timedA, command('accept', { accepted: true })), action(timedB, command('accept', { accepted: true }))]);
  await action(timedA, command('start'));
  const timedInitial = await state(timedA);
  await action(timedA, command('answer', { roundId: timedInitial.roundId, option: 1 }));
  await stop();
  await start();
  const restoredTimer = await state(timedA);
  assert.equal(restoredTimer.phaseDeadline, timedInitial.phaseDeadline);
  assert.equal(restoredTimer.self.ownAnswer, 1);
  assert.ok(restoredTimer.serverNow < restoredTimer.phaseDeadline);
  // Observe the alarm's push directly: no polling request may trigger expiry.
  const controller = new AbortController();
  const events = await fetch(`${base}/api/rooms/${timedA.code}/events`, {
    headers: { Authorization: `Bearer ${timedA.token}` }, signal: controller.signal,
  });
  assert.ok(events.ok);
  const reader = events.body.getReader();
  const decoder = new TextDecoder();
  let eventBuffer = '', expired;
  const expiryTimeout = setTimeout(() => controller.abort(), 35_000);
  try {
    while (!expired) {
      const { value, done } = await reader.read();
      assert.ok(!done, 'Timer stream must remain open until the alarm broadcasts');
      eventBuffer += decoder.decode(value, { stream: true });
      let end;
      while ((end = eventBuffer.indexOf('\n\n')) !== -1) {
        const block = eventBuffer.slice(0, end);
        eventBuffer = eventBuffer.slice(end + 2);
        const data = block.split('\n').find(line => line.startsWith('data: '));
        if (data) {
          const update = JSON.parse(data.slice(6));
          if (update.phase === 'reveal') expired = update;
        }
      }
    }
  } finally {
    clearTimeout(expiryTimeout);
    controller.abort();
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  assert.equal(expired.skipped, true);
  assert.equal(expired.answers, null);
  assert.equal(expired.results, null);
  assert.equal(expired.phaseDeadline, null);
  assert.deepEqual(expired.players.map(p => [p.score, p.hits, p.attempts]), [[100, 0, 0], [100, 0, 0]]);
  console.log('PASS persisted countdown survives abrupt runtime restart; the real alarm pushes a private no-penalty timeout without polling');
} finally {
  await stop();
  await rm(storage, { recursive: true, force: true });
}
