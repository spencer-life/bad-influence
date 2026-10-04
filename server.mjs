/** Dependency-free private-playtest server. In-memory rooms are NOT production persistence.
 * Production handoff: retain the engine; adapt transport and shared persistence for the selected host.
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';
import { createRoom, joinPlayer, joinDisplay, credentials, authenticate, applyAction, snapshot, GameError, touch } from './shared/engine.mjs';
const ROOT = dirname(fileURLToPath(import.meta.url));
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png' };
const MAX_BODY = 4096, IDLE_TTL = 2 * 60 * 60 * 1000, MAX_AGE = 12 * 60 * 60 * 1000;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
function json(res, body, status = 200) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' });
  res.end(JSON.stringify(body));
}
async function body(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new GameError('Send JSON data.',415);
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (Buffer.byteLength(text) > MAX_BODY) throw new GameError('That request is too large.',413);
  }
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new GameError('That request could not be read.'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new GameError('Send a JSON object.');
  }
  return parsed;
}
function code() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({length:6},() => alphabet[randomInt(alphabet.length)]).join('');
}
export async function startServer({ port = 8787, host = '127.0.0.1', hostGraceMs = 25_000 } = {}) {
  const rooms = new Map(), rateLimits = new Map(), takeoverTimers = new Set();
  const active = entry => new Set([...entry.clients.values()].filter(c => c.identity.role === 'player').map(c => c.identity.id));
  const sendState = (entry, res, identity) => res.write(`data: ${JSON.stringify(snapshot(entry.room, identity, active(entry)))}\n\n`);
  function broadcast(entry) {
    for (const [res,client] of entry.clients) {
      if (res.destroyed) { entry.clients.delete(res); continue; }
      if (client.identity.role === 'player' && !entry.room.players.some(p => p.id === client.identity.id)) {
        res.write(`event: removed\ndata: {}\n\n`); res.end(); entry.clients.delete(res); continue;
      }
      sendState(entry,res,client.identity);
    }
  }
  // A room is owned by the server, not by the host's browser. If the host drops,
  // retain their seat but transfer controls after a reconnect grace period.
  function refreshHost(entry) {
    if (entry.closed) return;
    const { room } = entry;
    const online = active(entry);
    function clearTimer() {
      if (entry.hostTimer) {
        clearTimeout(entry.hostTimer);
        takeoverTimers.delete(entry.hostTimer);
        entry.hostTimer = null;
      }
    }
    if (entry.trackedHostId !== room.hostId) {
      clearTimer();
      entry.trackedHostId = room.hostId;
      entry.hostOfflineSince = null;
    }
    if (!room.hostId || online.has(room.hostId)) {
      clearTimer();
      entry.hostOfflineSince = null;
      return;
    }
    entry.hostOfflineSince ??= Date.now();
    const remaining = hostGraceMs - (Date.now() - entry.hostOfflineSince);
    if (remaining <= 0) {
      clearTimer();
      const replacement = room.players.find(player => online.has(player.id));
      if (replacement) {
        room.hostId = replacement.id;
        entry.trackedHostId = replacement.id;
        entry.hostOfflineSince = null;
        touch(room);
      }
      // With nobody online, keep the timestamp. A later reconnect promotes a
      // returning player immediately, rather than leaving the room stranded.
      return;
    }
    if (!entry.hostTimer) {
      const timer = setTimeout(() => {
        takeoverTimers.delete(timer);
        entry.hostTimer = null;
        refreshHost(entry);
        broadcast(entry);
      }, remaining);
      timer.unref();
      entry.hostTimer = timer;
      takeoverTimers.add(timer);
    }
  }
  function limited(req) {
    const key = req.socket.remoteAddress || 'unknown', now = Date.now();
    let r = rateLimits.get(key);
    if (!r || now - r.start > 60_000) { r = { start: now, count: 0 }; rateLimits.set(key,r); }
    if (++r.count > 600) throw new GameError('Too many requests. Give it a moment, then try again.',429);
  }
  const server = http.createServer(async (req,res) => {
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',CSP);
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    try {
      const url = new URL(req.url,'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        if (req.headers.origin) {
          let origin; try { origin = new URL(req.headers.origin); } catch { throw new GameError('Invalid origin.',403); }
          if (origin.host !== req.headers.host) throw new GameError('Open the game directly to perform that action.',403);
        }
        limited(req);
        if (url.pathname === '/api/rooms' && req.method === 'POST') {
          if (rooms.size >= 100) throw new GameError('This playtest server has reached its room limit.',503);
          const data = await body(req); let roomCode; do { roomCode = code(); } while (rooms.has(roomCode));
          const room = createRoom(roomCode,data), entry = { room, clients:new Map() };
          rooms.set(roomCode,entry); return json(res,credentials(room,room.players[0]),201);
        }
        const match = url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{6})\/(join|display|state|events|actions)$/);
        if (!match) throw new GameError('That game endpoint does not exist.',404);
        const [,roomCode,op] = match, entry = rooms.get(roomCode);
        if (!entry) throw new GameError('That room is not available. Check the code or create a new room.',404);
        const {room} = entry;
        if (op === 'join' && req.method === 'POST') {
          const data = await body(req), session = joinPlayer(room,data.name); broadcast(entry); return json(res,session,201);
        }
        if (op === 'display' && req.method === 'POST') {
          await body(req); return json(res,joinDisplay(room),201);
        }
        const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
        const identity = authenticate(room,token);
        if (op === 'state' && req.method === 'GET') return json(res,snapshot(room,identity,active(entry)));
        if (op === 'events' && req.method === 'GET') {
          if (entry.clients.size >= 24) throw new GameError('Too many tabs are connected to this room. Close one and retry.',429);
          res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','Connection':'keep-alive','X-Accel-Buffering':'no'});
          res.flushHeaders(); entry.clients.set(res,{identity}); refreshHost(entry); broadcast(entry);
          const heartbeat = setInterval(() => { if (!res.destroyed) res.write(': keepalive\n\n'); },15_000);
          res.on('close',() => {
            clearInterval(heartbeat); entry.clients.delete(res); refreshHost(entry); broadcast(entry);
          });
          return;
        }
        if (op === 'actions' && req.method === 'POST') {
          const action = await body(req); applyAction(room,identity,action,active(entry));
          refreshHost(entry); broadcast(entry); return json(res,{ok:true,revision:room.revision});
        }
        throw new GameError('That method is not supported.',405);
      }
      if (!['GET','HEAD'].includes(req.method)) throw new GameError('That method is not supported.',405);
      let base,relative;
      if (url.pathname.startsWith('/shared/')) { base = resolve(ROOT,'shared'); relative = url.pathname.slice(8); }
      else { base = resolve(ROOT,'public'); relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1)); }
      const target = resolve(base,relative);
      if (!target.startsWith(base+sep)) throw new GameError('Not found.',404);
      let data;
      try { if (!(await stat(target)).isFile()) throw new Error(); data = await readFile(target); }
      catch { throw new GameError('Not found.',404); }
      res.writeHead(200,{'Content-Type':MIME[extname(target)] || 'application/octet-stream','Cache-Control':'no-cache'});
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (error) {
      if (res.headersSent) { res.end(); return; }
      json(res,{error:error instanceof GameError ? error.message : 'Something went wrong. Try again.'},error instanceof GameError ? error.status : 500);
    }
  });
  server.requestTimeout = 15_000;
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key,entry] of rooms) {
      if (now-entry.room.updatedAt > IDLE_TTL || now-entry.room.createdAt > MAX_AGE) {
        entry.closed = true;
        if (entry.hostTimer) { clearTimeout(entry.hostTimer); takeoverTimers.delete(entry.hostTimer); }
        for (const res of entry.clients.keys()) { res.write('event: expired\ndata: {}\n\n'); res.end(); }
        rooms.delete(key);
      }
    }
    for (const [key,r] of rateLimits) if (now-r.start > 120_000) rateLimits.delete(key);
  },30_000); sweep.unref();
  await new Promise((resolve,reject) => { server.once('error',reject); server.listen(port,host,resolve); });
  return {
    server, rooms, port:server.address().port,
    close: async () => {
      clearInterval(sweep); for (const t of takeoverTimers) clearTimeout(t);
      for (const entry of rooms.values()) {
        entry.closed = true;
        for (const res of entry.clients.keys()) res.end();
      }
      await new Promise(resolve => server.close(resolve)); server.closeAllConnections();
    }
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8787), host = process.env.HOST || '127.0.0.1';
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT must be between 0 and 65535.');
  const running = await startServer({port,host});
  console.log(`Bad Influence private playtest: http://${host}:${running.port}`);
  console.log('Rooms are held in memory and disappear when the server stops.');
  for (const signal of ['SIGINT','SIGTERM']) process.once(signal,async () => { await running.close(); process.exit(0); });
}
