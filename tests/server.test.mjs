import test from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from '../server.mjs';
async function fixture(t, options = {}) {
  const app=await startServer({port:0, ...options});t.after(()=>app.close());
  const base=`http://127.0.0.1:${app.port}`;
  const request=async(path,data,token,extra={})=>{
    const res=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:`Bearer ${token}`}:{ }),...extra},body:data===undefined?undefined:JSON.stringify(data)});
    return {status:res.status,data:await res.json()};
  };
  return {app,base,request};
}
test('HTTP multiplayer room supports independent sessions and a full round',async t=>{
  const {request}=await fixture(t);
  const c=await request('/api/rooms',{name:'Flint',rounds:4});assert.equal(c.status,201);const a=c.data;
  const b=(await request(`/api/rooms/${a.code}/join`,{name:'Jules'})).data;
  const path=`/api/rooms/${a.code}`;
  const action=(s,type,extra={})=>request(path+'/actions',{id:crypto.randomUUID(),type,...extra},s.token);
  await action(a,'accept',{accepted:true});await action(b,'accept',{accepted:true});await action(a,'start');
  const before=(await request(path+'/state',undefined,a.token)).data;assert.equal(before.phase,'answer');
  for(const [s,option] of [[a,0],[b,2]])assert.equal((await action(s,'answer',{option,roundId:before.roundId})).status,200);
  await action(a,'predict',{option:2,stake:50,roundId:before.roundId});
  const hidden=(await request(path+'/state',undefined,b.token)).data;assert.equal(hidden.results,null);assert.equal(hidden.self.prediction,null);
  await action(b,'predict',{option:0,stake:10,roundId:before.roundId});
  const final=(await request(path+'/state',undefined,b.token)).data;assert.equal(final.phase,'reveal');assert.deepEqual(final.players.map(p=>p.score),[150,110]);
});
test('Node transport enforces timed phases after the request body is read and reschedules the next phase',async t=>{
  const {request,app}=await fixture(t);
  const a=(await request('/api/rooms',{name:'Avery',rounds:4,phaseSeconds:30})).data;
  const path=`/api/rooms/${a.code}`;
  const b=(await request(path+'/join',{name:'Jordan'})).data;
  const action=(s,type,extra={})=>request(path+'/actions',{id:crypto.randomUUID(),type,...extra},s.token);
  await action(a,'accept',{accepted:true});await action(b,'accept',{accepted:true});await action(a,'start');
  const entry=app.rooms.get(a.code), answerTimer=entry.phaseTimer, roundId=entry.room.round.id;
  assert.ok(entry.room.phaseDeadline>Date.now());assert.ok(answerTimer);
  await action(a,'answer',{option:0,roundId});await action(b,'answer',{option:1,roundId});
  assert.equal(entry.room.phase,'predict');assert.ok(entry.room.phaseDeadline>Date.now());assert.notEqual(entry.phaseTimer,answerTimer);
  const accepted={id:crypto.randomUUID(),type:'predict',option:1,stake:50,roundId};
  assert.equal((await request(path+'/actions',accepted,a.token)).status,200);
  entry.room.phaseDeadline=Date.now()-1;
  const retry=await request(path+'/actions',accepted,a.token);assert.equal(retry.status,200);
  const late=await action(b,'predict',{option:1,stake:25,roundId});assert.equal(late.status,409);
  assert.equal(entry.room.phase,'reveal');assert.equal(entry.room.round.skipped,true);assert.equal(entry.room.players[0].score,100);
  assert.equal(entry.phaseTimer,null);
  const state=(await request(path+'/state',undefined,b.token)).data;
  assert.equal(state.notice,'Time is up. No points gained or lost.');assert.equal(state.answers,null);assert.equal(state.results,null);
});
test('API rejects missing tokens, cross-origin mutations, oversized input, and forged scores',async t=>{
  const {request}=await fixture(t);const a=(await request('/api/rooms',{name:'Flint'})).data;const path=`/api/rooms/${a.code}`;
  assert.equal((await request(path+'/state')).status,401);
  assert.equal((await request('/api/rooms',{name:'X'},null,{Origin:'https://untrusted.example'})).status,403);
  assert.equal((await request('/api/rooms',{name:'X',padding:'x'.repeat(5000)})).status,413);
  assert.equal((await request(path+'/actions',{id:crypto.randomUUID(),type:'setScore',score:99999},a.token)).status,400);
});
test('display credentials are read-only, including over the event stream',async t=>{
  const {base,request}=await fixture(t);const a=(await request('/api/rooms',{name:'Flint'})).data;const path=`/api/rooms/${a.code}`;
  const d=(await request(path+'/display',{})).data;
  const result=await request(path+'/actions',{id:crypto.randomUUID(),type:'start'},d.token);assert.equal(result.status,403);
  const controller=new AbortController();
  const res=await fetch(base+path+'/events',{headers:{Authorization:`Bearer ${d.token}`},signal:controller.signal});
  assert.equal(res.headers.get('content-type'),'text/event-stream; charset=utf-8');
  const reader=res.body.getReader();const chunk=await reader.read();const text=new TextDecoder().decode(chunk.value);
  assert.ok(text.includes('"role":"display"'));assert.ok(!text.includes(a.token));assert.ok(text.includes('"self":null'));
  controller.abort();await reader.cancel().catch(()=>{});
});
test('static app and PWA are served with no room data in the cache',async t=>{
  const {base}=await fixture(t);
  for(const path of ['/','/styles.css','/app.js','/manifest.webmanifest','/shared/engine.mjs']){
    const res=await fetch(base+path);assert.equal(res.status,200);assert.ok(res.headers.get('content-security-policy').includes("script-src 'self'"));
  }
  assert.equal((await fetch(base+'/server.mjs')).status,404);
  const sw=await (await fetch(base+'/sw.js')).text();assert.ok(sw.includes("url.pathname.startsWith('/api/')"));assert.ok(!sw.includes('self.skipWaiting()'));
});

async function connection(base, session) {
  const controller = new AbortController();
  const res = await fetch(`${base}/api/rooms/${session.code}/events`, {
    headers: { Authorization: `Bearer ${session.token}` }, signal: controller.signal,
  });
  assert.equal(res.status, 200);
  const reader = res.body.getReader();
  await reader.read(); // Wait until the server registers this player as online.
  return async () => { controller.abort(); await reader.cancel().catch(() => {}); };
}
async function eventually(check, timeout = 1500) {
  const end = Date.now() + timeout;
  while (!(await check())) {
    if (Date.now() > end) assert.fail('Timed out waiting for room state');
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}
test('JSON primitives and arrays are rejected as client errors', async t => {
  const { request } = await fixture(t);
  for (const invalid of [null, [], 'hello', 7, true]) {
    assert.equal((await request('/api/rooms', invalid)).status, 400);
  }
});
test('credentials cannot cross between independent rooms', async t => {
  const { request } = await fixture(t);
  const a = (await request('/api/rooms', {name:'A'})).data;
  const b = (await request('/api/rooms', {name:'B'})).data;
  assert.notEqual(a.code, b.code);
  assert.equal((await request(`/api/rooms/${b.code}/state`, undefined, a.token)).status, 401);
});
test('concurrent final predictions score exactly once and duplicate retries are harmless', async t => {
  const { request } = await fixture(t);
  const a = (await request('/api/rooms', {name:'A'})).data;
  const path = `/api/rooms/${a.code}`;
  const b = (await request(path+'/join', {name:'B'})).data;
  const action = (s, type, extra={}) => request(path+'/actions', {id:crypto.randomUUID(), type, ...extra}, s.token);
  await action(a,'accept',{accepted:true}); await action(b,'accept',{accepted:true}); await action(a,'start');
  const {roundId} = (await request(path+'/state', undefined, a.token)).data;
  await Promise.all([action(a,'answer',{option:0,roundId}), action(b,'answer',{option:1,roundId})]);
  const x={id:crypto.randomUUID(), type:'predict', option:1, stake:50, roundId};
  const y={id:crypto.randomUUID(), type:'predict', option:0, stake:25, roundId};
  const requests = [[a,x],[b,y],[a,x],[b,y]].map(([s,data]) => request(path+'/actions',data,s.token));
  assert.ok((await Promise.all(requests)).every(result => result.status === 200));
  const final = (await request(path+'/state', undefined, a.token)).data;
  assert.deepEqual(final.players.map(player => [player.score,player.attempts]), [[150,1],[125,1]]);
});
test('a disconnected host transfers controls after the grace period, not before', async t => {
  const {base,request} = await fixture(t, {hostGraceMs:100});
  const a=(await request('/api/rooms',{name:'A'})).data;
  const path=`/api/rooms/${a.code}`;
  const b=(await request(path+'/join',{name:'B'})).data;
  const closeA=await connection(base,a), closeB=await connection(base,b);
  t.after(closeA); t.after(closeB);
  await closeA();
  assert.equal((await request(path+'/state',undefined,b.token)).data.hostId,a.playerId);
  await eventually(async () => (await request(path+'/state',undefined,b.token)).data.hostId === b.playerId);
  const state=(await request(path+'/state',undefined,b.token)).data;
  assert.equal(state.players.length,2); // The old host's seat is kept for a reconnect.
  assert.equal(state.isHost,true);
});
test('host reconnect within grace keeps control and does not create a duplicate seat', async t => {
  const {base,request} = await fixture(t,{hostGraceMs:250});
  const a=(await request('/api/rooms',{name:'A'})).data;
  const path=`/api/rooms/${a.code}`;
  const b=(await request(path+'/join',{name:'B'})).data;
  const closeA=await connection(base,a), closeB=await connection(base,b);
  t.after(closeB);
  await closeA();
  const closeAgain=await connection(base,a); t.after(closeAgain);
  await new Promise(resolve => setTimeout(resolve,300));
  const state=(await request(path+'/state',undefined,a.token)).data;
  assert.equal(state.isHost,true);
  assert.equal(state.players.length,2);
});
test('returning player gets host controls even when every browser was disconnected', async t => {
  const {base,request} = await fixture(t,{hostGraceMs:35});
  const a=(await request('/api/rooms',{name:'A'})).data;
  const path=`/api/rooms/${a.code}`;
  const b=(await request(path+'/join',{name:'B'})).data;
  const closeA=await connection(base,a), closeB=await connection(base,b);
  await closeA(); await closeB();
  await new Promise(resolve => setTimeout(resolve,80));
  const closeAgain=await connection(base,b);t.after(closeAgain);
  await eventually(async () => (await request(path+'/state',undefined,b.token)).data.isHost);
});
