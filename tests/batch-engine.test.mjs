import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom,joinPlayer,credentials,authenticate,applyAction,snapshot,expirePhase} from '../shared/engine.mjs';

function fixture(count=3,settings={}) {
  const room=createRoom('BATCH1',{name:'Flint',flow:'batch',...settings});
  const sessions=[credentials(room,room.players[0])];
  for(let i=1;i<count;i++)sessions.push(joinPlayer(room,`Player ${i+1}`));
  const ids=sessions.map(session=>authenticate(room,session.token));
  const run=(i,type,more={},roundId=snapshot(room,ids[i]).roundId)=>applyAction(room,ids[i],{id:crypto.randomUUID(),type,roundId,...more},new Set(ids.map(identity=>identity.id)));
  const start=()=>{ids.forEach((_,i)=>run(i,'accept',{accepted:true}));run(0,'start');};
  return {room,sessions,ids,run,start};
}
function completeAnswers(f) {
  for(let player=0;player<f.ids.length;player++) for(let n=0;n<5;n++) {
    const view=snapshot(f.room,f.ids[player]);
    if(view.self.done) break;
    f.run(player,'answer',{option:(player+n)%4},view.roundId);
  }
}
function completePredictions(f) {
  for(let player=0;player<f.ids.length;player++) for(let n=0;n<5;n++) {
    const view=snapshot(f.room,f.ids[player]);
    if(view.self.done) break;
    f.run(player,'predict',{option:(player+n)%4,stake:10},view.roundId);
  }
}
function completeChoices(f) { completeAnswers(f); completePredictions(f); }

test('batch creation defaults to five questions; classic defaults and schema-one data remain compatible',()=>{
  const batch=createRoom('BATCH1',{name:'A',flow:'batch'});
  assert.equal(batch.schema,1);assert.equal(batch.flow,'batch');assert.equal(batch.totalRounds,5);
  assert.equal(createRoom('CLASS1',{name:'A'}).flow,'classic');assert.equal(createRoom('CLASS2',{name:'A'}).totalRounds,8);
  for(const rounds of [5,10,15]) assert.equal(createRoom('BATCH1',{name:'A',flow:'batch',rounds}).totalRounds,rounds);
  for(const rounds of [4,8,12]) assert.equal(createRoom('CLASS1',{name:'A',rounds}).totalRounds,rounds);
  assert.throws(()=>createRoom('BATCH1',{name:'A',flow:'batch',rounds:8}));
  const old=createRoom('OLD001',{name:'A'});delete old.flow;delete old.batch;delete old.history;
  assert.equal(snapshot(old,{role:'player',id:old.players[0].id}).flow,'classic');
});

test('players answer at independent cursors, and prediction waits for every answer on every live card',()=>{
  const f=fixture();f.start();
  const ids=f.room.batch.cards.map(card=>card.id);
  assert.equal(new Set(ids).size,5);assert.equal(new Set(f.room.batch.cards.map(card=>card.questionId)).size,5);
  for(let n=0;n<5;n++) {
    const view=snapshot(f.room,f.ids[0]);assert.equal(view.roundId,ids[n]);assert.equal(view.phase,'answer');
    f.run(0,'answer',{option:n%4},view.roundId);
  }
  assert.equal(snapshot(f.room,f.ids[0]).self.done,true);
  assert.equal(snapshot(f.room,f.ids[0]).roundId,ids[4]);
  for(let p=1;p<f.ids.length;p++) for(let n=0;n<5;n++) {
    const view=snapshot(f.room,f.ids[p]);assert.equal(view.roundId,ids[n]);
    f.run(p,'answer',{option:(n+p)%4},view.roundId);
    if(p===1&&n===0) assert.equal(f.room.phase,'answer');
  }
  assert.equal(f.room.phase,'predict');
  assert.equal(snapshot(f.room,f.ids[2]).predictedCount,0);
});

test('choices, other seats answers, and future scores stay private through one-result reveal steps',()=>{
  const f=fixture();f.start();completeAnswers(f);
  for(const identity of f.ids) { const view=snapshot(f.room,identity);assert.equal(view.phase,'predict');assert.equal(view.answers,null);assert.equal(view.results,null); }
  completePredictions(f);assert.equal(f.room.phase,'exposure');
  for(const identity of f.ids) { const view=snapshot(f.room,identity);assert.equal(view.results,null);assert.equal(view.answers,null);assert.equal(view.revealStepId,`exposure:${f.room.batch.cards[0].id}`); }
  const other=snapshot(f.room,f.ids[1]);assert.equal(other.players.find(player=>player.id===f.ids[1].id).prediction,undefined);
  const startScores=f.room.players.map(player=>player.score),now=f.room.phaseDeadline;
  assert.equal(expirePhase(f.room,now),true);assert.equal(f.room.phase,'reveal');
  let views=f.ids.map(identity=>snapshot(f.room,identity));
  assert.ok(views.every(view=>view.results.length===1));assert.ok(views.every(view=>view.spotlight.playerId===views[0].spotlight.playerId));
  assert.equal(views[0].revealStepId,`${f.room.batch.cards[0].id}:1`);
  assert.equal(f.room.players.filter((player,i)=>player.score!==startScores[i]).length,1);
  const published=views[0].results[0];assert.deepEqual(views[0].answers,{[published.targetId]:published.actual});
  assert.equal(views[0].history.at(-1).question.options.length,4);
  assert.equal(expirePhase(f.room,now+REVEAL_STEP_MS-1),false);
  assert.equal(expirePhase(f.room,now+REVEAL_STEP_MS),true);
  views=f.ids.map(identity=>snapshot(f.room,identity));assert.ok(views.every(view=>view.results.length===2));
  assert.equal(views[0].revealStepId,`${f.room.batch.cards[0].id}:2`);
  assert.equal(f.room.phaseDeadline,now+REVEAL_STEP_MS*2);
});

const REVEAL_STEP_MS=8000;
test('batch reveal pause is seat-controlled, rejects stale steps, and resumes from persisted remaining time',()=>{
  const original=Date.now;let now=10_000;Date.now=()=>now;
  try {
    const f=fixture(2);f.start();completeChoices(f);
    const before=snapshot(f.room,f.ids[0]),remaining=f.room.phaseDeadline-now;
    const pause={id:crypto.randomUUID(),type:'pause',batchId:before.batchId,revealStepId:before.revealStepId};
    assert.equal(applyAction(f.room,f.ids[0],pause),true);
    assert.equal(snapshot(f.room,f.ids[1]).paused,true);assert.equal(f.room.phaseDeadline,null);
    assert.equal(snapshot(f.room,f.ids[0]).remainingMs,remaining);
    assert.throws(()=>applyAction(f.room,f.ids[1],{id:crypto.randomUUID(),type:'resume',batchId:before.batchId,revealStepId:'stale'}));
    now+=500;const resume={id:crypto.randomUUID(),type:'resume',batchId:before.batchId,revealStepId:before.revealStepId};
    applyAction(f.room,f.ids[1],resume);assert.equal(f.room.phaseDeadline,now+remaining);
    assert.equal(expirePhase(f.room,now+remaining-1),false);assert.equal(expirePhase(f.room,now+remaining),true);
  } finally { Date.now=original; }
});

test('replayed and stale-card actions cannot make a second choice or change a different card',()=>{
  const f=fixture(2);f.start();const first=snapshot(f.room,f.ids[0]);
  const action={id:crypto.randomUUID(),type:'answer',roundId:first.roundId,option:2};
  assert.equal(applyAction(f.room,f.ids[0],action),true);assert.equal(applyAction(f.room,f.ids[0],action),false);
  assert.throws(()=>f.run(0,'answer',{option:1},'old-card-id'));
  assert.equal(f.room.batch.cards[0].answers[f.ids[0].id],2);
  assert.throws(()=>f.run(0,'continue',{}));
});

test('skip and pooled answer timeout void only incomplete cards and never publish their choices',()=>{
  const f=fixture(2,{phaseSeconds:30});f.start();
  const first=snapshot(f.room,f.ids[0]);f.run(0,'skip',{},first.roundId);
  assert.equal(f.room.batch.cards[0].skipped,true);assert.deepEqual(f.room.batch.cards[0].answers,{});
  assert.equal(snapshot(f.room,f.ids[1]).roundId,f.room.batch.cards[1].id);
  for(const player of [0,1]) {
    const view=snapshot(f.room,f.ids[player]);assert.equal(view.roundId,f.room.batch.cards[1].id);
    f.run(player,'answer',{option:1},view.roundId);
  }
  const complete=f.room.batch.cards[1];assert.ok(f.room.players.every(player=>Object.hasOwn(complete.answers,player.id)));
  const partial=f.room.batch.cards[2];f.run(0,'answer',{option:3},partial.id);
  const deadline=f.room.phaseDeadline;assert.equal(expirePhase(f.room,deadline),true);
  assert.equal(f.room.phase,'predict');assert.equal(partial.skipped,true);assert.deepEqual(partial.answers,{});
  assert.equal(f.room.batch.cards[1].skipped,false);
  assert.equal(snapshot(f.room,f.ids[0]).answers,null);
});

test('skipped cards get timed public screens, longer batches reset independent cursors, and finish without continue',()=>{
  const original=Date.now;let now=50_000;Date.now=()=>now;
  try {
    const f=fixture(2,{rounds:10});f.start();
    for(let i=0;i<5;i++) { const view=snapshot(f.room,f.ids[0]);f.run(0,'skip',{},view.roundId); }
    assert.equal(f.room.phase,'reveal');assert.equal(snapshot(f.room,f.ids[0]).skipped,true);
    for(let i=0;i<5;i++) { now=f.room.phaseDeadline;assert.equal(expirePhase(f.room,now),true); }
    assert.equal(f.room.phase,'answer');assert.equal(f.room.batch.startIndex,5);assert.equal(f.room.batch.cards.length,5);
    assert.equal(snapshot(f.room,f.ids[0]).answeredCount,0);
    for(let i=0;i<5;i++) { const view=snapshot(f.room,f.ids[0]);f.run(0,'answer',{option:i%4},view.roundId); }
    for(let p=0;p<2;p++) for(let i=0;i<5;i++) { const view=snapshot(f.room,f.ids[p]);if(!view.self.done)f.run(p,'answer',{option:i%4},view.roundId); }
    for(let p=0;p<2;p++) for(let i=0;i<5;i++) { const view=snapshot(f.room,f.ids[p]);if(!view.self.done)f.run(p,'predict',{option:i%4,stake:10},view.roundId); }
    while(f.room.phase!=='finished') { now=f.room.phaseDeadline;assert.equal(expirePhase(f.room,now),true); }
    assert.equal(snapshot(f.room,f.ids[0]).flow,'batch');assert.equal(snapshot(f.room,f.ids[0]).totalRounds,10);
    assert.equal(f.room.batch.startIndex,5);assert.equal(f.room.history.length,10);
  } finally { Date.now=original; }
});

test('departures void unresolved batch cards, remove departed target references, and retain published rows',()=>{
  const f=fixture(3);f.start();
  const first=snapshot(f.room,f.ids[0]);f.run(0,'answer',{option:0},first.roundId);
  const removed=f.ids[2].id;
  applyAction(f.room,f.ids[0],{id:crypto.randomUUID(),type:'remove',playerId:removed},new Set([f.ids[0].id,f.ids[1].id]));
  assert.equal(f.room.players.length,2);assert.equal(f.room.phase,'reveal');
  for(const card of f.room.batch.cards) { assert.equal(card.skipped,true);assert.deepEqual(card.answers,{});assert.ok(!Object.values(card.targets).includes(removed)); }
  assert.equal(snapshot(f.room,f.ids[0]).history.some(item=>item.skipped),true);
  const g=fixture(2);g.start();g.run(0,'leave');assert.equal(g.room.phase,'lobby');assert.equal(g.room.batch,null);
});

test('departure during reveal preserves published results and scores, captures names, and voids unpublished outcomes',()=>{
  const f=fixture(3);f.start();completeChoices(f);
  const exposureDeadline=f.room.phaseDeadline;assert.equal(expirePhase(f.room,exposureDeadline),true);
  const card=f.room.batch.cards[0],published=structuredClone(card.results[0]),deleted=f.ids[2].id;
  assert.equal(card.results.length,1);assert.ok(published.playerName);assert.ok(published.targetName);
  applyAction(f.room,f.ids[0],{id:crypto.randomUUID(),type:'remove',playerId:deleted},new Set([f.ids[0].id,f.ids[1].id]));
  assert.equal(card.skipped,true);assert.deepEqual(card.results,[published]);
  assert.ok(!Object.keys(card.targets).includes(deleted));assert.ok(!Object.values(card.targets).includes(deleted));
  assert.deepEqual(f.room.history.find(item=>item.cardId===card.id).results,[published]);
  assert.equal(f.room.phase,'reveal');assert.ok(f.room.phaseDeadline>Date.now()&&f.room.phaseDeadline<=Date.now()+4000);
});

test('two-seat departure retains published review rows until the next game starts',()=>{
  const f=fixture(2);f.start();completeChoices(f);
  expirePhase(f.room,f.room.phaseDeadline);
  const published=structuredClone(snapshot(f.room,f.ids[0]).history);
  const score=f.room.players[0].score;
  assert.equal(published.length,1);
  f.run(1,'leave');
  const survivor=snapshot(f.room,f.ids[0]);
  assert.equal(survivor.phase,'lobby');
  assert.deepEqual(survivor.history,published);
  assert.equal(survivor.players[0].score,score);
  const newSeat=joinPlayer(f.room,'New player'),identity=authenticate(f.room,newSeat.token);
  applyAction(f.room,identity,{id:crypto.randomUUID(),type:'accept',accepted:true});
  f.run(0,'start');
  assert.deepEqual(snapshot(f.room,f.ids[0]).history,[]);
  assert.ok(f.room.players.every(player=>player.score===100));
});
