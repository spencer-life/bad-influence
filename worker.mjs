import { createRoom, joinPlayer, joinDisplay, credentials, authenticate, applyAction, snapshot, GameError, touch, expirePhase, isAcceptedRetry } from './shared/engine.mjs';

const IDLE_TTL = 2 * 60 * 60 * 1000;
const MAX_AGE = 12 * 60 * 60 * 1000;
const HOST_GRACE = 25_000;
const MAX_BODY = 4096;
const BODY_READ_TIMEOUT_MS = 5_000;
const CODE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";

function json(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
function errorResponse(error) {
  return json({ error: error instanceof GameError ? error.message : 'Something went wrong. Try again.' }, error instanceof GameError ? error.status : 500);
}
async function readJson(request, timeoutMs = BODY_READ_TIMEOUT_MS) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new GameError('Send JSON data.', 415);
  const length = Number(request.headers.get('content-length'));
  if (Number.isFinite(length) && length > MAX_BODY) throw new GameError('That request is too large.', 413);
  if (!request.body) throw new GameError('Send a JSON object.');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  let cancelled = false;
  const deadline = Date.now() + timeoutMs;
  try {
    while (true) {
      let timer;
      let part;
      const remaining = Math.max(0, deadline - Date.now());
      try {
        part = await Promise.race([
          reader.read(),
          new Promise((_, reject) => {
            timer = setTimeout(() => {
              cancelled = true;
              reject(new GameError('That request took too long to read. Try again.', 408));
              try { Promise.resolve(reader.cancel()).catch(() => {}); } catch {}
            }, remaining);
          })
        ]);
      } finally { clearTimeout(timer); }
      const { value, done } = part;
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) {
        cancelled = true;
        try { Promise.resolve(reader.cancel()).catch(() => {}); } catch {}
        throw new GameError('That request is too large.', 413);
      }
      chunks.push(value);
    }
  } finally { if (!cancelled) reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  let raw;
  try { raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new GameError('That request could not be read.'); }
  let data;
  try { data = JSON.parse(raw); } catch { throw new GameError('That request could not be read.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new GameError('Send a JSON object.');
  return data;
}
function randomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => alphabet[crypto.getRandomValues(new Uint32Array(1))[0] % alphabet.length]).join('');
}
function headers() {
  return { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': CSP, 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
}
async function allow(binding, key) {
  if (!binding) return;
  const result = await binding.limit({ key });
  if (!result.success) throw new GameError('Too many requests. Give it a moment, then try again.', 429);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const response = url.pathname.startsWith('/api/')
      ? await handleApi(request, env, url)
      : await handleAsset(request, env, url);
    const outputHeaders = new Headers(response.headers);
    for (const [name, value] of Object.entries(headers())) outputHeaders.set(name, value);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers: outputHeaders });
  }
};

async function handleApi(request, env, url) {
  try {
    if (!['GET', 'POST', 'HEAD'].includes(request.method)) throw new GameError('That method is not supported.', 405);
    const origin = request.headers.get('origin');
    if (origin) {
      let parsed;
      try { parsed = new URL(origin); } catch { throw new GameError('Invalid origin.', 403); }
      if (parsed.origin !== url.origin) throw new GameError('Open the game directly to perform that action.', 403);
    }
    const route = url.pathname;
    await allow(env.API_LIMITER, request.headers.get('cf-connecting-ip') || 'unknown');
    if (route === '/api/rooms' && request.method === 'POST') {
      const data = await readJson(request);
      for (let attempts = 0; attempts < 5; attempts++) {
        const code = randomCode();
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        const result = await stub.fetch('https://room.internal/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, code }) });
        if (result.status !== 409) return result;
      }
      throw new GameError('Could not allocate a room. Try again.', 503);
    }
    const match = route.match(/^\/api\/rooms\/([A-Z2-9]{6})\/(join|display|state|events|actions)$/);
    if (!match) throw new GameError('That game endpoint does not exist.', 404);
    if (!CODE.test(match[1])) throw new GameError('That game endpoint does not exist.', 404);
    const [, code, op] = match;
    const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
    const forwarded = new Request(`https://room.internal/${op}`, request);
    return await stub.fetch(forwarded);
  } catch (error) { return errorResponse(error); }
}

async function handleAsset(request, env, url) {
  if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'That method is not supported.' }, 405);
  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) return asset;
  if (url.pathname.startsWith('/api')) return json({ error: 'That game endpoint does not exist.' }, 404);
  // The static asset binding owns app-shell fallback; missing files remain 404.
  return asset;
}

const validRoom = room => room && room.schema === 1 && CODE.test(room.code) && Number.isInteger(room.revision) &&
  Array.isArray(room.players) && Array.isArray(room.displays) && typeof room.createdAt === 'number' && typeof room.updatedAt === 'number' &&
  [undefined, 'classic', 'batch'].includes(room.flow) &&
  ['lobby', 'answer', 'predict', 'reveal', 'finished', ...(room.flow === 'batch' ? ['exposure'] : [])].includes(room.phase) &&
  room.players.length <= 8 && room.displays.length <= 8;

export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.clients = new Map();
    this.room = null;
    this.closed = false;
    this.serial = Promise.resolve();
    this.hostOfflineSince = null;
    this.disconnecting = new Set();
    this.init = state.blockConcurrencyWhile ? state.blockConcurrencyWhile(async () => {
      this.room = await state.storage.get('room') || null;
      this.hostOfflineSince = await state.storage.get('hostOfflineSince') || null;
      if (this.room && !validRoom(this.room)) throw new Error('Stored room data has an unsupported schema.');
    }) : (async () => {
      this.room = await state.storage.get('room') || null;
      this.hostOfflineSince = await state.storage.get('hostOfflineSince') || null;
    })();
  }

  run(task) {
    const result = this.serial.then(task);
    this.serial = result.catch(() => {});
    return result;
  }

  async save(next) {
    if (!validRoom(next)) throw new Error('Room schema validation failed.');
    await this.scheduleAlarm(next);
    try {
      await this.state.storage.put('room', next);
    } catch (error) {
      // In particular, a failed pause must not remove the current reveal's
      // deadline. Keep the last committed room and its wake-up together.
      await this.scheduleAlarm(this.room);
      throw error;
    }
    this.room = next;
  }

  async scheduleAlarm(room = this.room) {
    if (!room) return;
    const expiryAt = Math.min(room.updatedAt + IDLE_TTL, room.createdAt + MAX_AGE);
    const graceDeadline = this.hostOfflineSince ? this.hostOfflineSince + HOST_GRACE : Infinity;
    const hostGraceAt = graceDeadline > Date.now() ? graceDeadline : Infinity;
    const phaseAt = room.phaseDeadline ?? Infinity;
    await this.state.storage.setAlarm(Math.min(expiryAt, hostGraceAt, phaseAt));
  }

  active() { return new Set([...this.clients.values()].filter(client => client.identity.role === 'player').map(client => client.identity.id)); }

  async fetch(request) {
    await this.init;
    const url = new URL(request.url);
    try {
      await allow(this.env.ROOM_LIMITER, this.room?.code || url.pathname);
      if (url.pathname === '/create') {
        if (request.method !== 'POST') throw new GameError('That method is not supported.', 405);
        const data = await readJson(request, this.env.BODY_READ_TIMEOUT_MS || BODY_READ_TIMEOUT_MS);
        return await this.run(async () => {
          if (this.room) throw new GameError('That room code is already in use.', 409);
          const next = createRoom(data.code, data);
          await this.save(next);
          this.closed = false;
          return json(credentials(next, next.players[0]), 201);
        });
      }
      if (!this.room || this.closed) throw new GameError('That room is not available. Check the code or create a new room.', 404);
      const op = url.pathname.slice(1);
      const expectedMethod = op === 'state' || op === 'events' ? 'GET' : 'POST';
      if (!['join', 'display', 'state', 'events', 'actions'].includes(op)) throw new GameError('That game endpoint does not exist.', 404);
      if (request.method !== expectedMethod) throw new GameError('That method is not supported.', 405);
      const data = ['join', 'display', 'actions'].includes(op)
        ? await readJson(request, this.env.BODY_READ_TIMEOUT_MS || BODY_READ_TIMEOUT_MS)
        : null;
      return await this.run(async () => {
        if (await this.expireIfNeeded()) throw new GameError('That room is no longer available. Create a new room.', 404);
        const phaseExpired = await this.expireCurrentPhase();
        if (op === 'join' && request.method === 'POST') {
          const next = structuredClone(this.room);
          if (data.requestId !== undefined && (typeof data.requestId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{7,79}$/.test(data.requestId))) throw new GameError('That request identifier is not valid.');
          const requestId = typeof data.requestId === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{7,79}$/.test(data.requestId) ? data.requestId : null;
          next.joinRequests ||= {};
          const session = requestId && Object.hasOwn(next.joinRequests, requestId)
            ? next.joinRequests[requestId]
            : joinPlayer(next, data.name);
          if (requestId && !Object.hasOwn(next.joinRequests, requestId)) {
            next.joinRequests[requestId] = session;
            const keys = Object.keys(next.joinRequests);
            for (const key of keys.slice(0, Math.max(0, keys.length - 64))) delete next.joinRequests[key];
          }
          await this.save(next);
          try { await this.refreshHost(); } catch { /* The join is already durable. */ }
          this.broadcast(); return json(session, 201);
        }
        if (op === 'display' && request.method === 'POST') {
          const next = structuredClone(this.room);
          if (data.requestId !== undefined && (typeof data.requestId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{7,79}$/.test(data.requestId))) throw new GameError('That request identifier is not valid.');
          const requestId = typeof data.requestId === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{7,79}$/.test(data.requestId) ? data.requestId : null;
          next.displayRequests ||= {};
          const session = requestId && Object.hasOwn(next.displayRequests, requestId)
            ? next.displayRequests[requestId]
            : joinDisplay(next);
          if (requestId && !Object.hasOwn(next.displayRequests, requestId)) {
            next.displayRequests[requestId] = session;
            const keys = Object.keys(next.displayRequests);
            for (const key of keys.slice(0, Math.max(0, keys.length - 64))) delete next.displayRequests[key];
          }
          await this.save(next);
          try { await this.refreshHost(); } catch { /* The display seat is already durable. */ }
          return json(session, 201);
        }
        const token = request.headers.get('authorization')?.startsWith('Bearer ') ? request.headers.get('authorization').slice(7) : null;
        const identity = authenticate(this.room, token);
        if (op === 'state' && request.method === 'GET') return json(snapshot(this.room, identity, this.active()));
        if (op === 'events' && request.method === 'GET') return await this.openEvents(identity);
        if (op === 'actions' && request.method === 'POST') {
          if (phaseExpired) {
            if (isAcceptedRetry(this.room, identity, data)) return json({ ok: true, revision: this.room.revision });
            throw new GameError('That phase has ended. Wait for the next screen.', 409);
          }
          const next = structuredClone(this.room);
          applyAction(next, identity, data, this.active());
          await this.save(next); // Commit before reporting success or notifying streams.
          try { await this.refreshHost(); } catch { /* The accepted move is already durable. */ }
          this.broadcast();
          return json({ ok: true, revision: next.revision });
        }
        throw new GameError('That method is not supported.', 405);
      });
    } catch (error) { return errorResponse(error); }
  }

  async expireCurrentPhase() {
    const next = structuredClone(this.room);
    if (!expirePhase(next)) return false;
    // Expiry changes scoring and must reach storage before a rejected late action is reported.
    await this.save(next);
    this.broadcast();
    return true;
  }

  async expireIfNeeded() {
    const now = Date.now();
    if (now - this.room.updatedAt <= IDLE_TTL && now - this.room.createdAt <= MAX_AGE) return false;
    this.closed = true;
    for (const [id, client] of this.clients) { client.send('event: expired\ndata: {}\n\n'); client.close(false); this.clients.delete(id); }
    this.clients.clear();
    await this.state.storage.deleteAll();
    this.room = null;
    this.hostOfflineSince = null;
    return true;
  }

  openEvents(identity) {
    if (this.clients.size >= 24) throw new GameError('Too many tabs are connected to this room. Close one and retry.', 429);
    const id = crypto.randomUUID();
    let controller;
    const stream = new ReadableStream({
      start: c => { controller = c; },
      cancel: () => this.scheduleDisconnect(id)
    }, { highWaterMark: 8, size: () => 1 });
    const client = {
      identity,
      send: data => {
        if (client.done) return false;
        try {
          if (controller.desiredSize <= 0) { client.close(); return false; }
          controller.enqueue(new TextEncoder().encode(data)); return true;
        } catch { client.close(); return false; }
      },
      close: (notify = true) => {
        if (client.done) return;
        client.done = true; clearInterval(client.heartbeat); try { controller.close(); } catch {}
        if (notify) this.scheduleDisconnect(id);
      },
      done: false,
      heartbeat: null
    };
    this.clients.set(id, client);
    client.heartbeat = setInterval(() => client.send(': keepalive\n\n'), 15_000);
    this.run(async () => { await this.refreshHost(identity); this.broadcast(); }).catch(() => {});
    return new Response(stream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' } });
  }

  scheduleDisconnect(id) {
    if (this.disconnecting.has(id) || !this.clients.has(id)) return;
    this.disconnecting.add(id);
    this.run(async () => {
      this.clients.get(id)?.close(false);
      this.clients.delete(id);
      this.disconnecting.delete(id);
      await this.refreshHost();
      this.broadcast();
    }).catch(() => this.disconnecting.delete(id));
  }

  async refreshHost(connecting = null) {
    if (!this.room) return;
    const online = this.active();
    if (connecting?.role === 'player' && connecting.id === this.room.hostId) {
      this.hostOfflineSince = null;
      await this.state.storage.delete('hostOfflineSince');
      await this.scheduleAlarm();
      return;
    }
    if (!this.room.hostId || online.has(this.room.hostId)) {
      this.hostOfflineSince = null;
      await this.state.storage.delete('hostOfflineSince');
      await this.scheduleAlarm();
      return;
    }
    this.hostOfflineSince ??= Date.now();
    await this.state.storage.put('hostOfflineSince', this.hostOfflineSince);
    const graceEnds = this.hostOfflineSince + HOST_GRACE;
    await this.scheduleAlarm();
    if (Date.now() < graceEnds) return;
    const replacement = this.room.players.find(player => online.has(player.id));
    if (replacement) {
      const next = structuredClone(this.room); next.hostId = replacement.id; touch(next); await this.save(next);
      this.hostOfflineSince = null; await this.state.storage.delete('hostOfflineSince');
      await this.scheduleAlarm(next);
    }
  }

  broadcast() {
    if (!this.room) return;
    const online = this.active();
    for (const [id, client] of this.clients) {
      if (client.identity.role === 'player' && !this.room.players.some(player => player.id === client.identity.id)) {
        client.send('event: removed\ndata: {}\n\n'); client.close(); this.clients.delete(id); continue;
      }
      client.send(`data: ${JSON.stringify(snapshot(this.room, client.identity, online))}\n\n`);
    }
  }

  async alarm() {
    await this.init;
    await this.run(async () => {
      if (!this.room || this.closed || await this.expireIfNeeded()) return;
      const phaseExpired = await this.expireCurrentPhase();
      if (this.hostOfflineSince && Date.now() - this.hostOfflineSince >= HOST_GRACE) {
        await this.refreshHost(); this.broadcast();
      } else if (!phaseExpired) await this.scheduleAlarm();
    });
  }
}
