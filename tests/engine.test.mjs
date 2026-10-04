import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRoom,joinPlayer,joinDisplay,credentials,authenticate,applyAction,snapshot,STAKES,expirePhase} from '../shared/engine.mjs';
import {QUESTIONS,poolFor} from '../shared/prompts.mjs';
function fixture(count=2,settings={}) {
  const room=createRoom('ABC234',{name:'Flint',...settings});
  const sessions=[credentials(room,room.players[0])];
  for(let i=1;i<count;i++)sessions.push(joinPlayer(room,`Player ${i+1}`));
  const ids=sessions.map(s=>authenticate(room,s.token));
  const run=(i,type,more={})=>applyAction(room,ids[i],{id:crypto.randomUUID(),type,roundId:room.round?.id,...more},new Set(ids.map(x=>x.id)));
  const start=()=>{ids.forEach((_,i)=>run(i,'accept',{accepted:true}));run(0,'start');};
  return {room,sessions,ids,run,start};
}
test('content has 90 unique, well-formed questions; tone pools are bounded',()=>{
  assert.equal(QUESTIONS.length,90);assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,90);
  assert.equal(new Set(QUESTIONS.map(q=>q.text.toLowerCase().trim())).size,90);
  QUESTIONS.forEach(q=>{assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.text.length>10);assert.ok(q.category.trim());assert.ok(['mild','after-hours','couples'].includes(q.pack));assert.ok(q.options.every(x=>typeof x==='string' && x.trim()));});
  for(const pack of ['mild','after-hours','couples'])assert.equal(QUESTIONS.filter(q=>q.pack===pack).length,30);
  assert.equal(poolFor('mild').length,30);assert.equal(poolFor('after-hours').length,60);assert.equal(poolFor('couples').length,90);
});
test('original question IDs and content remain stable for persisted room decks',()=>{
  // A saved room stores question IDs and option indexes. Editing their meaning
  // requires a content-version strategy, rather than silently rewriting a round.
  const hash=createHash('sha256').update(JSON.stringify(QUESTIONS.slice(0,60))).digest('hex');
  assert.equal(hash,'fe163174e279e00ead155485b60800a6d1e0afb7b75601db6b5d3a9316c3d4fb');
  assert.deepEqual(QUESTIONS.slice(60).map(q=>q.id),Array.from({length:30},(_,i)=>`q${String(i+61).padStart(3,'0')}`));
});
test('creation and names are validated',()=>{
  for(const opts of [{name:''},{name:'A',pack:'__proto__'},{name:'A',rounds:1},{name:'A'.repeat(19)},{name:'A',phaseSeconds:15}])assert.throws(()=>createRoom('ABC234',opts));
  const f=fixture();assert.throws(()=>joinPlayer(f.room,' flint '));
});
test('optional phase deadlines refresh only when answer and prediction phases begin',()=>{
  const original=Date.now;let now=1_000_000;Date.now=()=>now;
  try {
    const f=fixture(2,{phaseSeconds:30});f.start();
    assert.equal(f.room.phaseStartedAt,now);assert.equal(f.room.phaseDeadline,now+30_000);
    assert.equal(snapshot(f.room,f.ids[0]).phaseDeadline,now+30_000);
    now+=5_000;f.run(0,'answer',{option:0});
    const answerDeadline=f.room.phaseDeadline;assert.equal(answerDeadline,1_030_000);
    now+=1_000;f.run(1,'answer',{option:1});
    assert.equal(f.room.phase,'predict');assert.equal(f.room.phaseStartedAt,now);assert.equal(f.room.phaseDeadline,now+30_000);
    now+=1_000;f.run(0,'predict',{option:1,stake:10});
    assert.equal(f.room.phaseDeadline,1_036_000);
    f.run(1,'predict',{option:1,stake:10});assert.equal(f.room.phaseDeadline,null);
  } finally { Date.now=original; }
});
test('untimed rooms stay untimed and restored schema-one rooms default to no deadline',()=>{
  const f=fixture();f.start();
  assert.equal(f.room.phaseSeconds,0);assert.ok(f.room.phaseStartedAt);assert.equal(f.room.phaseDeadline,null);
  const old=structuredClone(f.room);delete old.phaseSeconds;delete old.phaseStartedAt;delete old.phaseDeadline;
  const view=snapshot(old,f.ids[0]);assert.equal(view.phaseSeconds,0);assert.equal(view.phaseStartedAt,null);assert.equal(view.phaseDeadline,null);
});
test('deadline expiry at the boundary voids private answers once without scoring',()=>{
  const f=fixture(2,{phaseSeconds:30});f.start();f.run(0,'answer',{option:3});
  const deadline=f.room.phaseDeadline;
  assert.equal(expirePhase(f.room,deadline-1),false);
  assert.equal(expirePhase(f.room,deadline),true);
  assert.equal(f.room.phase,'reveal');assert.equal(f.room.notice,'Time is up. No points gained or lost.');
  assert.equal(f.room.round.skipped,true);assert.equal(f.room.round.results,null);
  assert.deepEqual(f.room.players.map(p=>[p.score,p.hits,p.attempts]),[[100,0,0],[100,0,0]]);
  const view=snapshot(f.room,f.ids[1]);assert.equal(view.answers,null);assert.equal(view.results,null);assert.equal(view.skipped,true);
  assert.equal(expirePhase(f.room,deadline+10_000),false);
});
test('capacity is eight and late joining is rejected',()=>{const f=fixture(8);assert.throws(()=>joinPlayer(f.room,'Nine'));f.start();assert.throws(()=>joinPlayer(f.room,'Late'));});
test('all players must consent; non-host cannot start',()=>{const f=fixture();assert.throws(()=>f.run(0,'start'));f.run(0,'accept',{accepted:true});assert.throws(()=>f.run(0,'start'));assert.throws(()=>f.run(1,'start'));f.run(1,'accept',{accepted:true});f.run(0,'start');assert.equal(f.room.phase,'answer');});
test('a one-person room cannot start',()=>{const f=fixture(1);f.run(0,'accept',{accepted:true});assert.throws(()=>f.run(0,'start'));});
test('two players answer privately, lock, predict, score, and advance',()=>{
  const f=fixture();f.start();const r=f.room.round;
  f.run(0,'answer',{option:0});assert.equal(f.room.phase,'answer');
  f.run(1,'answer',{option:2});assert.equal(f.room.phase,'predict');
  f.run(0,'predict',{option:2,stake:50});assert.equal(f.room.phase,'predict');
  f.run(1,'predict',{option:1,stake:25});assert.equal(f.room.phase,'reveal');
  assert.deepEqual(f.room.players.map(p=>p.score),[150,75]);
  assert.equal(f.room.round.results[0].actual,2);assert.equal(f.room.round.results[1].actual,0);
  f.run(0,'continue');assert.equal(f.room.phase,'reveal');f.run(1,'continue');
  assert.equal(f.room.phase,'answer');assert.notEqual(f.room.round.id,r.id);assert.equal(f.room.roundIndex,1);
});
test('privacy projections never send credentials or other private choices',()=>{
  const f=fixture();const d=joinDisplay(f.room),display=authenticate(f.room,d.token);f.start();
  f.run(0,'answer',{option:3});
  const other=snapshot(f.room,f.ids[1]),screen=snapshot(f.room,display);
  assert.equal(other.answers,null);assert.equal(other.self.ownAnswer,null);assert.equal(screen.self,null);assert.equal(screen.results,null);
  for(const identity of [...f.ids,display]){const text=JSON.stringify(snapshot(f.room,identity));f.sessions.forEach(s=>assert.ok(!text.includes(s.token)));assert.ok(!text.includes(d.token));assert.ok(!text.includes('seenActions'));assert.ok(!text.includes('deck'));}
  f.run(1,'answer',{option:0});f.run(0,'predict',{option:0,stake:50});
  assert.equal(snapshot(f.room,f.ids[1]).self.prediction,null);assert.equal(snapshot(f.room,display).results,null);
  assert.throws(()=>applyAction(f.room,display,{id:crypto.randomUUID(),type:'answer',roundId:f.room.round.id,option:1}));
});
test('future/late actions and invalid choices or stakes are rejected',()=>{
  const f=fixture();f.start();assert.throws(()=>f.run(0,'predict',{option:0,stake:10}));
  for(const option of [-1,4,1.5,'1',null])assert.throws(()=>f.run(0,'answer',{option}));
  assert.throws(()=>f.run(0,'answer',{option:1,roundId:'old-round'}));
  f.run(0,'answer',{option:0});assert.throws(()=>f.run(0,'answer',{option:2}));f.run(1,'answer',{option:1});
  for(const stake of [0,100,-10,'25',null])assert.throws(()=>f.run(0,'predict',{option:1,stake}));
  assert.equal(f.room.players[0].score,100);
});
test('replayed action IDs cannot double-score a round',()=>{
  const f=fixture();f.start();f.run(0,'answer',{option:0});f.run(1,'answer',{option:1});f.run(0,'predict',{option:1,stake:10});
  const action={id:crypto.randomUUID(),type:'predict',roundId:f.room.round.id,option:0,stake:50};
  applyAction(f.room,f.ids[1],action);const scores=f.room.players.map(p=>p.score);
  assert.equal(applyAction(f.room,f.ids[1],action),false);assert.deepEqual(f.room.players.map(p=>p.score),scores);
});
test('an accepted action can be retried after its phase expires without scoring twice',()=>{
  const f=fixture(2,{phaseSeconds:30});f.start();
  const action={id:crypto.randomUUID(),type:'answer',roundId:f.room.round.id,option:2};
  assert.equal(applyAction(f.room,f.ids[0],action),true);
  const deadline=f.room.phaseDeadline;assert.equal(expirePhase(f.room,deadline),true);
  const revision=f.room.revision;
  assert.equal(applyAction(f.room,f.ids[0],action),false);
  assert.equal(f.room.revision,revision);assert.equal(f.room.phase,'reveal');
  assert.deepEqual(f.room.players.map(p=>p.score),[100,100]);
});
test('skip voids the round without revealing answers or who skipped',()=>{
  const f=fixture();f.start();f.run(0,'answer',{option:3});f.run(1,'skip');
  assert.equal(f.room.phase,'reveal');assert.deepEqual(f.room.players.map(p=>p.score),[100,100]);
  const s=snapshot(f.room,f.ids[0]);assert.equal(s.results,null);assert.equal(s.answers,null);assert.equal(s.skipped,true);assert.ok(!JSON.stringify(s).includes('skippedBy'));
});
test('party targets rotate fairly; no one predicts themselves',()=>{
  const f=fixture(8,{rounds:8});f.start();const targets=new Set();
  for(let r=0;r<7;r++) {
    assert.equal(new Set(Object.values(f.room.round.targets)).size,8);
    f.ids.forEach(x=>assert.notEqual(f.room.round.targets[x.id],x.id));
    targets.add(f.room.round.targets[f.ids[0].id]);f.run(0,'skip');f.ids.forEach((_,i)=>f.run(i,'continue'));
  }
  assert.equal(targets.size,7);
});
test('match completes at the selected length, with no repeated prompts',()=>{
  const f=fixture(2,{rounds:12});f.start();const seen=new Set();
  for(let i=0;i<12;i++){seen.add(f.room.round.questionId);f.run(0,'skip');f.run(0,'continue');f.run(1,'continue');}
  assert.equal(seen.size,12);assert.equal(f.room.phase,'finished');
  f.run(0,'rematch');assert.equal(f.room.phase,'lobby');assert.ok(f.room.players.every(p=>!p.accepted));
});
test('negative scores are permitted without elimination',()=>{
  const f=fixture(2,{rounds:4});f.start();
  for(let i=0;i<3;i++){f.run(0,'answer',{option:0});f.run(1,'answer',{option:0});f.run(0,'predict',{option:1,stake:50});f.run(1,'predict',{option:1,stake:50});f.run(0,'continue');f.run(1,'continue');}
  assert.deepEqual(f.room.players.map(p=>p.score),[-50,-50]);assert.equal(f.room.phase,'answer');assert.equal(f.room.players.length,2);
});
test('removing a disconnected player voids an incomplete round; an online player cannot be kicked',()=>{
  const f=fixture(3);f.start();f.run(1,'answer',{option:3});
  assert.throws(()=>f.run(0,'remove',{playerId:f.ids[1].id}));
  applyAction(f.room,f.ids[0],{id:crypto.randomUUID(),type:'remove',playerId:f.ids[1].id},new Set([f.ids[0].id,f.ids[2].id]));
  assert.equal(f.room.phase,'reveal');assert.equal(f.room.round.skipped,true);assert.equal(f.room.players.length,2);
  assert.throws(()=>authenticate(f.room,f.sessions[1].token));
});
test('leaving a two-player match returns the remaining player to the lobby',()=>{const f=fixture();f.start();f.run(0,'leave');assert.equal(f.room.phase,'lobby');assert.equal(f.room.hostId,f.ids[1].id);assert.equal(f.room.players.length,1);});
test('forged session tokens cannot read a room',()=>{const f=fixture();assert.throws(()=>authenticate(f.room,'x'.repeat(72)));assert.throws(()=>authenticate(f.room,null));});
