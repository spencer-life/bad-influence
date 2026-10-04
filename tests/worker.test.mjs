import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { Room } from '../worker.mjs';

class FakeStorage {
  values = new Map();
  alarm = null;
  failPut = false;
  async get(key) { return structuredClone(this.values.get(key)); }
  async put(key, value) {
    if (this.failPut) { this.failPut = false; throw new Error('injected storage failure'); }
    this.values.set(key, structuredClone(value));
  }
  async delete(key) { this.values.delete(key); }
  async deleteAll() { this.values.clear(); this.alarm = null; }
  async setAlarm(time) { this.alarm = time; }
}
class FakeState {
  storage = new FakeStorage();
  blockConcurrencyWhile(callback) { return callback(); }
}
const env = { ROOM_LIMITER: { limit: async () => ({ success: true }) } };
const req = (path, method = 'GET', data, token) => new Request(`https://room.test${path}`, {
  method,
  headers: { ...(data === undefined ? {} : { 'content-type': 'application/json' }), ...(token ? { authorization: `Bearer ${token}` } : {}) },
  body: data === undefined ? undefined : JSON.stringify(data)
});
async function makeRoom(options = {}) {
  const state = new FakeState(), room = new Room(state, env);
  const response = await room.fetch(req('/create', 'POST', { code: 'ABC234', name: 'Avery', rounds: 4, ...options }));
  assert.equal(response.status, 201);
  return { state, room, host: await response.json() };
}
async function startTimedRoom(room, host, seconds = 30) {
  const guest = await (await room.fetch(req('/join', 'POST', { name: 'Jordan' }))).json();
  await room.fetch(req('/actions', 'POST', { id: 'timer-accept-a', type: 'accept', accepted: true }, host.token));
  await room.fetch(req('/actions', 'POST', { id: 'timer-accept-b', type: 'accept', accepted: true }, guest.token));
  // Change only the fixture's stored option before start to exercise each allowed timer.
  const next = structuredClone(room.room); next.phaseSeconds = seconds; await room.save(next);
  await room.fetch(req('/actions', 'POST', { id: 'timer-start-a', type: 'start' }, host.token));
  return guest;
}

test('room credentials and accepted actions survive a Durable Object restart', async () => {
  const { state, room, host } = await makeRoom();
  const joinedResponse = await room.fetch(req('/join', 'POST', { name: 'Jordan', requestId: 'join-request-001' }));
  const joined = await joinedResponse.json();
  const again = await (await room.fetch(req('/join', 'POST', { name: 'Jordan', requestId: 'join-request-001' }))).json();
  assert.deepEqual(again, joined);
  assert.equal(room.room.players.length, 2);
  await room.fetch(req('/actions', 'POST', { id: 'accept-host-001', type: 'accept', accepted: true }, host.token));

  const restarted = new Room(state, env);
  const stateResponse = await restarted.fetch(req('/state', 'GET', undefined, joined.token));
  assert.equal(stateResponse.status, 200);
  const view = await stateResponse.json();
  assert.equal(view.players.length, 2);
  assert.equal(view.players.find(player => player.id === host.playerId).accepted, true);
  assert.ok(state.storage.alarm > Date.now());
});

test('a restored timed room schedules its deadline and a late action durably expires before rejection', async () => {
  const { state, room, host } = await makeRoom();
  const guest = await startTimedRoom(room, host);
  const deadline = room.room.phaseDeadline;
  assert.equal(state.storage.alarm, Math.min(deadline, room.hostOfflineSince + 25_000));
  const restarted = new Room(state, env);
  await restarted.init;
  const roundId = restarted.room.round.id;
  const accepted = { id: 'accepted-answer-01', type: 'answer', roundId, option: 2 };
  assert.equal((await restarted.fetch(req('/actions', 'POST', accepted, host.token))).status, 200);
  const overdue = structuredClone(restarted.room); overdue.phaseDeadline = Date.now() - 1;
  await state.storage.put('room', overdue);
  restarted.room = overdue;
  const retry = await restarted.fetch(req('/actions', 'POST', accepted, host.token));
  assert.equal(retry.status, 200);
  const response = await restarted.fetch(req('/actions', 'POST', { id: 'late-answer-0001', type: 'answer', roundId, option: 1 }, guest.token));
  assert.equal(response.status, 409);
  assert.equal(restarted.room.phase, 'reveal');
  assert.equal(restarted.room.round.skipped, true);
  assert.equal(restarted.room.round.results, null);
  assert.equal(restarted.room.players[0].score, 100);
  assert.equal(state.storage.values.get('room').phase, 'reveal');
  const view = await (await restarted.fetch(req('/state', 'GET', undefined, guest.token))).json();
  assert.equal(view.notice, 'Time is up. No points gained or lost.');
  assert.equal(view.answers, null);
  assert.notEqual(state.storage.alarm, deadline);
});

test('an elapsed host grace without online players does not create an alarm loop and a later guest takes over', async () => {
  const { state, room, host } = await makeRoom();
  const guest = await startTimedRoom(room, host);
  room.hostOfflineSince = Date.now() - 26_000;
  await state.storage.put('hostOfflineSince', room.hostOfflineSince);
  await room.alarm();
  assert.equal(room.room.hostId, host.playerId);
  assert.ok(state.storage.alarm > Date.now());
  assert.notEqual(state.storage.alarm, room.hostOfflineSince + 25_000);
  const stream = await room.fetch(req('/events', 'GET', undefined, guest.token));
  await room.serial;
  assert.equal(room.room.hostId, guest.playerId);
  await stream.body.cancel(); await room.serial;
});

test('phase deadline and host grace share the earliest alarm and expiry keeps host handover scheduled', async () => {
  const { state, room, host } = await makeRoom();
  const guest = await startTimedRoom(room, host);
  const guestStream = await room.fetch(req('/events', 'GET', undefined, guest.token));
  await room.serial;
  const guestReader = guestStream.body.getReader();
  await guestReader.read();
  const deadline = room.room.phaseDeadline;
  room.hostOfflineSince = Date.now();
  await state.storage.put('hostOfflineSince', room.hostOfflineSince);
  await room.scheduleAlarm();
  assert.equal(state.storage.alarm, room.hostOfflineSince + 25_000);
  room.hostOfflineSince = Date.now() - 26_000;
  await state.storage.put('hostOfflineSince', room.hostOfflineSince);
  const overdue = structuredClone(room.room); overdue.phaseDeadline = Date.now() - 1;
  await state.storage.put('room', overdue); room.room = overdue;
  await room.alarm();
  assert.equal(room.room.phase, 'reveal');
  assert.equal(room.room.hostId, guest.playerId);
  assert.equal(room.hostOfflineSince, null);
  assert.ok(state.storage.alarm > Date.now());
  assert.notEqual(state.storage.alarm, deadline);
  await guestReader.cancel(); await room.serial;
});

test('failed durable writes leave the cached and stored game unchanged', async () => {
  const { state, room, host } = await makeRoom();
  const revision = room.room.revision;
  state.storage.failPut = true;
  const response = await room.fetch(req('/actions', 'POST', { id: 'accept-host-fail', type: 'accept', accepted: true }, host.token));
  assert.equal(response.status, 500);
  assert.equal(room.room.revision, revision);
  assert.equal(state.storage.values.get('room').revision, revision);
  assert.equal(room.room.players[0].accepted, false);
});

test('concurrent repeated join requests serialize to one credential and one player', async () => {
  const { room } = await makeRoom();
  const payload = { name: 'Jordan', requestId: 'join-request-002' };
  const [a, b] = await Promise.all([room.fetch(req('/join', 'POST', payload)), room.fetch(req('/join', 'POST', payload))]);
  const [first, second] = await Promise.all([a.json(), b.json()]);
  assert.deepEqual(first, second);
  assert.equal(room.room.players.length, 2);
});

test('a new player becomes host when the prior host left the lobby', async () => {
  const { room, host } = await makeRoom();
  const guest = await (await room.fetch(req('/join', 'POST', { name: 'Jordan' }))).json();
  await room.fetch(req('/actions', 'POST', { id: 'host-leaves-001', type: 'leave' }, host.token));
  assert.equal(room.room.hostId, guest.playerId);
  await room.fetch(req('/actions', 'POST', { id: 'guest-leaves-001', type: 'leave' }, guest.token));
  assert.equal(room.room.hostId, null);
  const newcomer = await (await room.fetch(req('/join', 'POST', { name: 'Riley' }))).json();
  assert.equal(room.room.hostId, newcomer.playerId);
  assert.equal(room.room.players.some(player => player.id === newcomer.playerId), true);
});

test('expired rooms are deleted on request after a restart', async () => {
  const { state, room, host } = await makeRoom();
  const stale = structuredClone(room.room);
  stale.updatedAt = Date.now() - 2 * 60 * 60 * 1000 - 1;
  await state.storage.put('room', stale);
  const restarted = new Room(state, env);
  const response = await restarted.fetch(req('/state', 'GET', undefined, host.token));
  assert.equal(response.status, 404);
  assert.equal(state.storage.values.has('room'), false);
});

test('invalid schema, origin, methods, and oversized payloads are rejected', async () => {
  const { room, host } = await makeRoom();
  const wrongMethod = await room.fetch(req('/join', 'GET'));
  assert.equal(wrongMethod.status, 405);
  const invalidId = await room.fetch(req('/join', 'POST', { name: 'Jordan', requestId: 'short' }));
  assert.equal(invalidId.status, 400);
  const prototypeId = await room.fetch(req('/join', 'POST', { name: 'Jordan', requestId: '__proto__' }));
  assert.equal(prototypeId.status, 400);
  assert.equal(room.room.players.length, 1);

  const huge = new Request('https://room.test/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'J', extra: 'x'.repeat(5000) }) });
  assert.equal((await room.fetch(huge)).status, 413);
  assert.equal((await room.fetch(req('/state', 'GET', undefined, host.token))).status, 200);
});

test('API rejects cross-origin writes and returns uncached JSON 404 without app fallback', async () => {
  const rooms = new Map();
  const limiter = { limit: async () => ({ success: true }) };
  const namespace = {
    idFromName: name => name,
    get: name => {
      if (!rooms.has(name)) rooms.set(name, new Room(new FakeState(), { ROOM_LIMITER: limiter }));
      return { fetch: request => rooms.get(name).fetch(request) };
    }
  };
  const env = { ROOMS: namespace, API_LIMITER: limiter, ROOM_LIMITER: limiter, ASSETS: { fetch: async () => new Response('asset missing', { status: 404 }) } };
  const badOrigin = await worker.fetch(new Request('https://bad-influence.example/api/rooms', {
    method: 'POST', headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Avery', rounds: 4 })
  }), env);
  assert.equal(badOrigin.status, 403);

  const missing = await worker.fetch(new Request('https://bad-influence.example/api/unknown'), env);
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get('content-type'), /application\/json/);
  assert.equal(missing.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await missing.json(), { error: 'That game endpoint does not exist.' });
});

test('host grace survives joins and a backpressured stream closes through host handover', async () => {
  const { state, room, host } = await makeRoom();
  const guest = await (await room.fetch(req('/join', 'POST', { name: 'Jordan' }))).json();
  const hostStream = await room.fetch(req('/events', 'GET', undefined, host.token));
  await room.serial;
  const guestStream = await room.fetch(req('/events', 'GET', undefined, guest.token));
  await room.serial;
  const guestReader = guestStream.body.getReader();
  await guestReader.read();

  const hostClient = [...room.clients.entries()].find(([, client]) => client.identity.id === host.playerId);
  for (let count = 0; count < 7; count++) {
    room.broadcast();
    await guestReader.read();
  }
  await room.serial;
  assert.equal(room.clients.has(hostClient[0]), false);
  assert.ok(room.hostOfflineSince);
  assert.ok(state.storage.alarm <= room.hostOfflineSince + 25_000);
  assert.ok(state.storage.alarm < Date.now() + 60_000);

  room.hostOfflineSince = Date.now() - 26_000;
  await state.storage.put('hostOfflineSince', room.hostOfflineSince);
  await room.alarm();
  assert.equal(room.room.hostId, guest.playerId);
  assert.equal(room.hostOfflineSince, null);
  assert.ok(state.storage.alarm > Date.now());
  await guestReader.cancel();
  await room.serial;
  await hostStream.body.cancel();
});

test('display creation after host disconnect preserves the grace alarm', async () => {
  const { state, room, host } = await makeRoom();
  const guest = await (await room.fetch(req('/join', 'POST', { name: 'Jordan' }))).json();
  const guestStream = await room.fetch(req('/events', 'GET', undefined, guest.token));
  await room.serial;
  const guestReader = guestStream.body.getReader();
  await guestReader.read();

  const hostStream = await room.fetch(req('/events', 'GET', undefined, host.token));
  await room.serial;
  const hostReader = hostStream.body.getReader();
  await hostReader.read();
  await hostReader.cancel();
  await room.serial;
  const graceAlarm = state.storage.alarm;
  assert.ok(room.hostOfflineSince);

  await room.fetch(req('/display', 'POST', {}));
  assert.equal(state.storage.alarm, graceAlarm);
  assert.ok(state.storage.alarm < Date.now() + 60_000);
  await guestReader.cancel();
  await room.serial;
});

test('a stalled join body times out without blocking state reads or the room queue', async () => {
  const state = new FakeState();
  const room = new Room(state, { ...env, BODY_READ_TIMEOUT_MS: 30 });
  const created = await room.fetch(req('/create', 'POST', { code: 'ABC234', name: 'Avery', rounds: 4 }));
  const host = await created.json();
  const stalled = new Request('https://room.test/join', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: new ReadableStream({ start() {} }),
    duplex: 'half'
  });
  const pendingJoin = room.fetch(stalled);
  const stateResponse = await room.fetch(req('/state', 'GET', undefined, host.token));
  assert.equal(stateResponse.status, 200);
  assert.equal((await stateResponse.json()).players.length, 1);
  const joinResponse = await pendingJoin;
  assert.equal(joinResponse.status, 408);
  assert.equal(room.room.players.length, 1);
});

async function batchFixture() {
  const fixture = await makeRoom({ flow: 'batch', rounds: 5 });
  const { room, host } = fixture;
  const guest = await (await room.fetch(req('/join', 'POST', { name: 'Blair' }))).json();
  const display = await (await room.fetch(req('/display', 'POST', {}))).json();
  const send = async (session, type, extra = {}) => {
    const action = { id: crypto.randomUUID(), type, ...extra };
    const response = await room.fetch(req('/actions', 'POST', action, session.token));
    assert.equal(response.status, 200, await response.text());
    return action;
  };
  const view = async session => (await room.fetch(req('/state', 'GET', undefined, session.token))).json();
  await send(host, 'accept', { accepted: true });
  await send(guest, 'accept', { accepted: true });
  await send(host, 'start');
  return { ...fixture, guest, display, send, view };
}
async function sealBatch(fixture) {
  const { host, guest, send, view } = fixture;
  for (const session of [host, guest]) {
    for (let i = 0; i < 5; i++) {
      const current = await view(session);
      await send(session, 'answer', { roundId: current.roundId, option: session === host ? 0 : 2 });
    }
  }
  let last;
  for (const session of [host, guest]) {
    for (let i = 0; i < 5; i++) {
      const current = await view(session);
      last = await send(session, 'predict', { roundId: current.roundId, option: session === host ? 2 : 1, stake: 25 });
    }
  }
  return last;
}
async function forceAlarm(room, storage) {
  const overdue = structuredClone(room.room);
  overdue.phaseDeadline = Date.now() - 1;
  await storage.put('room', overdue);
  room.room = overdue;
  await room.alarm();
}

test('batch exposure and each reveal are durable; automatic alarms score one prediction at a time', async () => {
  const fixture = await batchFixture();
  const { state, room, host, guest, display } = fixture;
  const last = await sealBatch(fixture);
  assert.equal(room.room.phase, 'exposure');
  assert.ok(state.storage.alarm <= room.room.phaseDeadline);
  assert.deepEqual(room.room.players.map(p => p.score), [100, 100]);
  let restored = new Room(state, env);
  await restored.init;
  assert.equal(restored.room.phase, 'exposure');
  assert.equal(restored.room.phaseDeadline, room.room.phaseDeadline);
  assert.equal((await restored.fetch(req('/actions', 'POST', last, guest.token))).status, 200);
  const privateView = await (await restored.fetch(req('/state', 'GET', undefined, display.token))).json();
  assert.equal(privateView.answers, null);
  assert.equal(privateView.results, null);
  await forceAlarm(restored, state.storage);
  assert.equal(restored.room.phase, 'reveal');
  assert.deepEqual(restored.room.players.map(p => p.score), [125, 100]);
  assert.equal(state.storage.values.get('room').players[0].score, 125);
  const first = await (await restored.fetch(req('/state', 'GET', undefined, display.token))).json();
  assert.equal(first.results.length, 1);
  assert.deepEqual(Object.keys(first.answers), [guest.playerId]);
  const firstDeadline = restored.room.phaseDeadline;
  restored = new Room(state, env);
  await restored.init;
  assert.equal(restored.room.phaseDeadline, firstDeadline);
  const resumed = await (await restored.fetch(req('/state', 'GET', undefined, host.token))).json();
  assert.equal(resumed.revealStepId, first.revealStepId);
  assert.deepEqual(resumed.players.map(p => p.score), [125, 100]);
  for (let step = 1; step < 10; step++) {
    await forceAlarm(restored, state.storage);
    assert.ok(state.storage.alarm > Date.now(), 'Each automatic result must schedule its next wake-up');
  }
  assert.deepEqual(restored.room.players.map(p => p.score), [225, -25]);
  await forceAlarm(restored, state.storage);
  assert.equal(restored.room.phase, 'finished');
  assert.deepEqual(restored.room.players.map(p => [p.hits, p.attempts]), [[5, 5], [0, 5]]);
});

test('a failed reveal pause preserves committed state and its alarm; pause survives recreation', async () => {
  const fixture = await batchFixture();
  const { state, room, host, guest } = fixture;
  await sealBatch(fixture);
  await forceAlarm(room, state.storage);
  const current = await fixture.view(host);
  const deadline = room.room.phaseDeadline;
  const pause = { id: crypto.randomUUID(), type: 'pause', batchId: current.batchId, revealStepId: current.revealStepId };
  state.storage.failPut = true;
  assert.equal((await room.fetch(req('/actions', 'POST', pause, host.token))).status, 500);
  assert.equal(room.room.phaseDeadline, deadline);
  assert.equal(state.storage.values.get('room').phaseDeadline, deadline);
  assert.ok(state.storage.alarm <= deadline);
  assert.equal((await room.fetch(req('/actions', 'POST', pause, host.token))).status, 200);
  const paused = new Room(state, env);
  await paused.init;
  const visible = await (await paused.fetch(req('/state', 'GET', undefined, guest.token))).json();
  assert.equal(visible.paused, true);
  assert.equal(visible.phaseDeadline, null);
  const scores = visible.players.map(p => p.score);
  await paused.alarm();
  assert.deepEqual(paused.room.players.map(p => p.score), scores);
  assert.equal((await paused.fetch(req('/actions', 'POST', {
    id: crypto.randomUUID(), type: 'resume', batchId: visible.batchId, revealStepId: visible.revealStepId,
  }, guest.token))).status, 200);
  assert.ok(paused.room.phaseDeadline > Date.now());
  assert.ok(state.storage.alarm <= paused.room.phaseDeadline);
  assert.deepEqual(paused.room.players.map(p => p.score), scores);
});
