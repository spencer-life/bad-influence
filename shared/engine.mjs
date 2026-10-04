import { QUESTIONS, PACK_LABELS, poolFor } from './prompts.mjs';

export class GameError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
const assert = (ok, message, status) => { if (!ok) throw new GameError(message, status); };
const uid = () => typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
const choice = value => Number.isInteger(value) && value >= 0 && value < 4;
const questionById = new Map(QUESTIONS.map(q => [q.id, q]));
export const STAKES = [10, 25, 50];
export const INITIAL_SCORE = 100;
export function cleanName(value) {
  assert(typeof value === 'string', 'Enter a name.');
  const name = value.trim().replace(/\s+/g, ' ');
  assert(name.length >= 1 && name.length <= 18 && !/[\u0000-\u001f\u007f]/.test(name), 'Use a name between 1 and 18 characters.');
  return name;
}
function makePlayer(name) {
  return { id: uid(), token: uid() + uid(), name: cleanName(name), score: INITIAL_SCORE, hits: 0, attempts: 0, accepted: false, seenActions: [] };
}
export function createRoom(code, { name, pack = 'after-hours', rounds, phaseSeconds = 0, flow = 'classic' } = {}) {
  assert(Object.hasOwn(PACK_LABELS, pack), 'Choose one of the available tones.');
  assert(['classic','batch'].includes(flow), 'Choose a valid game flow.');
  if (rounds === undefined) rounds = flow === 'batch' ? 5 : 8;
  assert(flow === 'batch' ? [5,10,15].includes(rounds) : [4,8,12].includes(rounds), flow === 'batch' ? 'Choose 5, 10, or 15 questions.' : 'Choose 4, 8, or 12 rounds.');
  assert([0,30,60].includes(phaseSeconds), 'Choose no timer, 30 seconds, or 60 seconds.');
  const player = makePlayer(name);
  const now = Date.now();
  return { schema: 1, code, revision: 0, pack, flow, totalRounds: rounds, phaseSeconds, phaseStartedAt: null, phaseDeadline: null, phase: 'lobby', players: [player], hostId: player.id, displays: [], roundIndex: -1, round: null, deck: [], batch: null, history: [], createdAt: now, updatedAt: now, notice: '' };
}
export function credentials(room, player) {
  return { code: room.code, playerId: player.id, token: player.token, role: 'player' };
}
export function joinPlayer(room, name) {
  assert(room.phase === 'lobby', 'This game has started. Join the next game, or open display mode.', 409);
  assert(room.players.length < 8, 'This room already has eight players.', 409);
  name = cleanName(name);
  assert(!room.players.some(p => p.name.toLocaleLowerCase() === name.toLocaleLowerCase()), 'That name is taken in this room. Choose another.');
  const p = makePlayer(name); room.players.push(p);
  if (!room.hostId) room.hostId = p.id;
  touch(room); return credentials(room, p);
}
export function joinDisplay(room) {
  assert(room.displays.length < 8, 'This room already has enough display sessions. Reuse an existing display.', 409);
  const display = { id: uid(), token: uid() + uid() }; room.displays.push(display); touch(room);
  return { code: room.code, playerId: display.id, token: display.token, role: 'display' };
}
export function authenticate(room, token) {
  assert(typeof token === 'string' && token.length > 30, 'Your session is missing. Rejoin the room.', 401);
  const player = room.players.find(p => p.token === token);
  if (player) return { id: player.id, role: 'player' };
  const display = room.displays.find(d => d.token === token);
  assert(display, 'Your session has expired. Rejoin the room.', 401);
  return { id: display.id, role: 'display' };
}
export function touch(room) { room.revision++; room.updatedAt = Date.now(); }
/** Check the engine's retry gate after expiry has been persisted and before unseen actions are rejected. */
export function isAcceptedRetry(room, identity, action) {
  if (identity?.role !== 'player' || !room.players.some(player => player.id === identity.id)) return false;
  return !!action && typeof action === 'object' && typeof action.type === 'string' &&
    typeof action.id === 'string' && action.id.length >= 8 && action.id.length <= 80 &&
    room.players.find(player => player.id === identity.id).seenActions.includes(action.id);
}
function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    const j = Math.floor(n * (i + 1)); [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function beginRound(room) {
  room.roundIndex++;
  if (room.roundIndex >= room.totalRounds) { room.phase = 'finished'; clearPhase(room); return; }
  const players = room.players;
  const offset = 1 + room.roundIndex % (players.length - 1);
  room.round = { id: uid(), questionId: room.deck[room.roundIndex], answers: {}, predictions: {}, ready: [], skipped: false, results: null,
    targets: Object.fromEntries(players.map((p,i) => [p.id, players[(i+offset)%players.length].id])) };
  room.phase = 'answer'; room.notice = ''; startPhase(room);
}
function clearPhase(room) { room.phaseStartedAt = null; room.phaseDeadline = null; }
function startPhase(room, now = Date.now()) {
  room.phaseStartedAt = now;
  room.phaseDeadline = room.phaseSeconds ? now + room.phaseSeconds * 1000 : null;
}
function start(room) {
  assert(room.players.length >= 2, 'At least two players need to join.');
  assert(room.players.every(p => p.accepted), 'Every player must accept the selected tone before starting.');
  for (const p of room.players) { p.score = INITIAL_SCORE; p.hits = 0; p.attempts = 0; }
  room.deck = shuffle(poolFor(room.pack).map(q => q.id));
  room.roundIndex = -1;
  if (room.flow === 'batch') { room.history = []; startBatch(room, 0); }
  else beginRound(room);
}

const BATCH_SIZE = 5, EXPOSURE_MS = 3200, REVEAL_STEP_MS = 8000, SKIP_REVEAL_MS = 4000;
function batchClockMs(room) { return room.phaseSeconds ? room.phaseSeconds * 1000 * BATCH_SIZE : 0; }
function batchStartPhase(room, now = Date.now()) {
  room.phaseStartedAt = now;
  room.phaseDeadline = batchClockMs(room) ? now + batchClockMs(room) : null;
}
function batchDeadline(room, duration, now = Date.now()) {
  room.phaseStartedAt = now; room.phaseDeadline = now + duration;
}
function makeBatchCard(room, globalIndex, players) {
  const offset = 1 + globalIndex % (players.length - 1);
  return { id: uid(), questionId: room.deck[globalIndex], answers: {}, predictions: {},
    targets: Object.fromEntries(players.map((p,i) => [p.id, players[(i+offset)%players.length].id])),
    skipped: false, results: [], revealCursor: 0 };
}
function startBatch(room, startIndex, now = Date.now()) {
  if (startIndex >= room.totalRounds) { room.phase = 'finished'; clearPhase(room); return; }
  const count = Math.min(BATCH_SIZE, room.totalRounds - startIndex);
  const players = room.players;
  room.batch = { id: uid(), startIndex, cards: Array.from({length: count}, (_,i) => makeBatchCard(room,startIndex+i,players)),
    revealIndex: 0, paused: false, remainingMs: null, pausedBy: null };
  room.roundIndex = startIndex; room.round = null; room.phase = 'answer'; room.notice = '';
  batchStartPhase(room, now);
}
function cardAll(room, field, card) { return room.players.every(player => Object.hasOwn(card[field], player.id)); }
function batchCurrentCard(room, playerId, field = null) {
  const cards = room.batch?.cards || [];
  if (!field) return cards[room.batch.revealIndex] || cards.at(-1) || null;
  return cards.find(card => !card.skipped && !Object.hasOwn(card[field],playerId)) || cards.at(-1) || null;
}
function batchLiveCards(room) { return room.batch.cards.filter(card => !card.skipped); }
function batchSetSkipped(card) {
  card.skipped = true; card.answers = {}; card.predictions = {}; card.targets = {};
}
function batchBeginPredict(room, now = Date.now()) {
  const live = batchLiveCards(room);
  if (live.length && live.every(card => cardAll(room,'answers',card))) {
    room.phase = 'predict'; batchStartPhase(room,now);
  } else batchBeginExposure(room,now);
}
function batchBeginExposure(room, now = Date.now()) {
  const live = batchLiveCards(room).filter(card => cardAll(room,'answers',card) && cardAll(room,'predictions',card));
  if (!live.length) { batchBeginReveal(room,now); return; }
  room.phase = 'exposure'; room.batch.revealIndex = 0;
  batchDeadline(room,EXPOSURE_MS,now);
}
function batchBeginReveal(room, now = Date.now()) {
  room.batch.revealIndex = 0; batchAdvanceToRevealable(room,now);
}
function batchAdvanceToRevealable(room, now = Date.now()) {
  const batch = room.batch;
  while (batch.revealIndex < batch.cards.length) {
    const card = batch.cards[batch.revealIndex];
    if (card.skipped) {
      room.phase = 'reveal'; batchDeadline(room,SKIP_REVEAL_MS,now);
      saveBatchHistory(room,card,true); return;
    }
    if (cardAll(room,'answers',card) && cardAll(room,'predictions',card)) {
      room.phase = 'reveal';
      if (publishBatchResult(room,card)) batchDeadline(room,REVEAL_STEP_MS,now);
      else batch.revealIndex++;
      return;
    }
    batch.revealIndex++;
  }
  startBatch(room,batch.startIndex + batch.cards.length,now);
}
function saveBatchHistory(room,card,skipped=card.skipped) {
  room.history ||= [];
  const old=room.history.find(item=>item.cardId===card.id);
  const projection={cardId:card.id,questionId:card.questionId,skipped:!!skipped,results:structuredClone(card.results||[])};
  if(old) Object.assign(old,projection); else room.history.push(projection);
}
function publishBatchResult(room, card) {
  const player = room.players[card.revealCursor++];
  if (!player) return false;
  const targetId = card.targets[player.id], guess = card.predictions[player.id];
  if (!targetId || !guess || !Object.hasOwn(card.answers,targetId)) return false;
  const actual = card.answers[targetId], correct = guess.option === actual;
  const delta = correct ? guess.stake : -guess.stake;
  player.score += delta; player.attempts++; if (correct) player.hits++;
  const target=room.players.find(item=>item.id===targetId);
  card.results.push({ playerId: player.id, playerName:player.name, targetId, targetName:target?.name||targetId, guess: guess.option, actual, stake: guess.stake, correct, delta, score: player.score });
  saveBatchHistory(room,card,false);
  return true;
}
function currentBatchRevealStep(room, card = room.batch?.cards[room.batch?.revealIndex]) {
  if (!card) return null;
  if (card.skipped) return `${card.id}:skip`;
  return room.phase === 'exposure' ? `exposure:${card.id}` : `${card.id}:${card.results.length}`;
}
function batchExpire(room, now) {
  if (room.batch.paused || !room.phaseDeadline || now < room.phaseDeadline) return false;
  if (room.phase === 'answer') {
    for (const card of room.batch.cards) if (!card.skipped && !cardAll(room,'answers',card)) batchSetSkipped(card);
    batchBeginPredict(room,now);
  } else if (room.phase === 'predict') {
    for (const card of room.batch.cards) if (!card.skipped && !cardAll(room,'predictions',card)) batchSetSkipped(card);
    batchBeginExposure(room,now);
  } else if (room.phase === 'exposure') {
    room.phase='reveal'; batchAdvanceToRevealable(room,now);
  } else if (room.phase === 'reveal') {
    const card = room.batch.cards[room.batch.revealIndex];
    if (card?.skipped) { room.batch.revealIndex++; batchAdvanceToRevealable(room,now); }
    else if (card && card.revealCursor < room.players.length) {
      if (publishBatchResult(room,card)) batchDeadline(room,REVEAL_STEP_MS,now);
      else { room.batch.revealIndex++; batchAdvanceToRevealable(room,now); }
    }
    else { room.batch.revealIndex++; batchAdvanceToRevealable(room,now); }
  } else return false;
  touch(room); return true;
}
function applyBatchAction(room, p, identity, action, onlineIds) {
  const batch = room.batch;
  if (['answer','predict','skip'].includes(action.type)) {
    const field = room.phase === 'answer' ? 'answers' : 'predictions';
    const card = batchCurrentCard(room,p.id,field);
    assert(card && action.roundId === card.id, 'That question has changed. Use your current screen.', 409);
  }
  switch (action.type) {
    case 'accept':
      assert(room.phase === 'lobby','The game has already started.',409); p.accepted = action.accepted === true; break;
    case 'start':
      assert(room.hostId === p.id,'Only the host can start the game.',403);
      assert(room.phase === 'lobby','The game has already started.',409); start(room); break;
    case 'answer': {
      assert(room.phase === 'answer','Answers are closed for this batch.',409);
      const card = batchCurrentCard(room,p.id,'answers');
      assert(card && action.roundId === card.id,'That question has changed. Use your current screen.',409);
      assert(choice(action.option),'Choose one of the four answers.');
      assert(!Object.hasOwn(card.answers,p.id),'Your answer is already locked.',409);
      card.answers[p.id] = action.option;
      if (batchLiveCards(room).every(item => cardAll(room,'answers',item))) { room.phase = 'predict'; batchStartPhase(room); }
      break;
    }
    case 'predict': {
      assert(room.phase === 'predict','Predictions are not open for this batch.',409);
      const card = batchCurrentCard(room,p.id,'predictions');
      assert(card && action.roundId === card.id,'That question has changed. Use your current screen.',409);
      assert(choice(action.option),'Choose one of the four predictions.');
      assert(STAKES.includes(action.stake),'Choose a stake of 10, 25, or 50 points.');
      assert(!Object.hasOwn(card.predictions,p.id),'Your prediction is already locked.',409);
      card.predictions[p.id] = { option: action.option, stake: action.stake };
      if (batchLiveCards(room).every(item => cardAll(room,'predictions',item))) batchBeginExposure(room);
      break;
    }
    case 'skip': {
      assert(['answer','predict'].includes(room.phase),'This question has already ended.',409);
      const field = room.phase === 'answer' ? 'answers' : 'predictions';
      const card = batchCurrentCard(room,p.id,field);
      assert(card && action.roundId === card.id,'That question has changed. Use your current screen.',409);
      batchSetSkipped(card);
      room.notice = 'Prompt skipped. No points gained or lost.';
      if (room.phase === 'answer' && !batchLiveCards(room).length) batchBeginExposure(room);
      else if (room.phase === 'answer' && batchLiveCards(room).every(item => cardAll(room,'answers',item))) { room.phase='predict'; batchStartPhase(room); }
      else if (room.phase === 'predict' && batchLiveCards(room).every(item => cardAll(room,'predictions',item))) batchBeginExposure(room);
      break;
    }
    case 'pause': case 'resume': {
      assert(['exposure','reveal'].includes(room.phase),'Only a batch reveal can be paused.',409);
      assert(action.batchId === batch?.id,'That reveal has changed.',409);
      const expectedStep = currentBatchRevealStep(room);
      assert(action.revealStepId === expectedStep,'That reveal step has changed.',409);
      if (action.type === 'pause') {
        assert(!batch.paused,'The reveal is already paused.',409);
        batch.remainingMs = Math.max(0,(room.phaseDeadline || Date.now())-Date.now()); batch.pausedBy = p.id; batch.paused = true; clearPhase(room);
      } else {
        assert(batch.paused,'The reveal is not paused.',409);
        const remaining = Math.max(1000,Number(batch.remainingMs)||0); batch.paused = false; batch.remainingMs = null; batch.pausedBy = null; batchDeadline(room,remaining);
      }
      break;
    }
    case 'continue': throw new GameError('Batch questions advance automatically.',409);
    case 'rematch':
      assert(p.id === room.hostId,'Only the host can open a rematch.',403);
      assert(room.phase === 'finished','Finish this game first.',409);
      room.phase='lobby'; room.round=null; room.batch=null; room.history=[]; room.roundIndex=-1; clearPhase(room);
      room.notice='Same people, fresh game. Confirm the tone to play again.'; for (const player of room.players) player.accepted=false; break;
    case 'remove':
      assert(p.id === room.hostId,'Only the host can remove an offline player.',403);
      assert(action.playerId !== p.id,'Use Leave room to leave.');
      assert(onlineIds && !onlineIds.has(action.playerId),'Only disconnected players can be removed.');
      removePlayer(room,action.playerId); break;
    case 'leave': removePlayer(room,p.id); break;
    default: throw new GameError('That action is not supported.');
  }
  p.seenActions.push(action.id); p.seenActions=p.seenActions.slice(-64); touch(room); return true;
}
function reveal(room) {
  const r = room.round;
  r.results = room.players.map(p => {
    const guess = r.predictions[p.id], targetId = r.targets[p.id];
    const actual = r.answers[targetId], correct = guess.option === actual;
    const delta = correct ? guess.stake : -guess.stake;
    p.score += delta; p.attempts++; if (correct) p.hits++;
    return { playerId: p.id, targetId, guess: guess.option, actual, stake: guess.stake, correct, delta, score: p.score };
  });
  room.phase = 'reveal';
  clearPhase(room);
}
/** Void an overdue answer or prediction phase once, without exposing its private choices. */
export function expirePhase(room, now = Date.now()) {
  if (room.flow === 'batch' && room.batch) return batchExpire(room,now);
  if (!room.phaseDeadline || !['answer','predict'].includes(room.phase) || now < room.phaseDeadline) return false;
  room.round.skipped = true;
  room.round.results = null;
  room.phase = 'reveal';
  room.notice = 'Time is up. No points gained or lost.';
  clearPhase(room);
  touch(room);
  return true;
}
function removePlayer(room, id) {
  assert(room.players.some(p => p.id === id), 'That player is no longer in this room.');
  if (room.flow === 'batch' && room.batch) {
    const oldPlayers = room.players;
    room.players = room.players.filter(p => p.id !== id);
    if (room.hostId === id) room.hostId = room.players[0]?.id || null;
    if (room.players.length < 2) {
      room.phase='lobby'; room.round=null; room.batch=null; room.roundIndex=-1; clearPhase(room);
      room.notice='Someone left. Add a player to start a fresh game.'; return;
    }
    const batch=room.batch;
    if (room.phase==='finished') { room.notice='A player left the finished game.'; return; }
    for (const card of batch.cards) {
      if (card.results.length < oldPlayers.length) batchSetSkipped(card);
      else { card.targets={}; card.answers={}; card.predictions={}; }
    }
    batch.paused=false; batch.pausedBy=null; batch.remainingMs=null;
    if (room.phase==='answer'||room.phase==='predict') batch.revealIndex=0;
    else if ((room.phase==='exposure'||room.phase==='reveal') && batch.cards[batch.revealIndex]?.results.length===oldPlayers.length) batch.revealIndex++;
    room.phase='reveal'; batchAdvanceToRevealable(room);
    room.notice='The lineup changed. Unresolved questions were voided.'; return;
  }
  room.players = room.players.filter(p => p.id !== id);
  if (room.hostId === id) room.hostId = room.players[0]?.id || null;
  if (room.players.length < 2) {
    room.phase = 'lobby'; room.round = null; room.roundIndex = -1;
    clearPhase(room);
    room.notice = 'Someone left. Add a player to start a fresh game.';
  } else if (room.phase === 'answer' || room.phase === 'predict') {
    room.round.skipped = true; room.round.results = null; room.phase = 'reveal';
    clearPhase(room);
    room.notice = 'The lineup changed. This round was voided without scoring.';
  } else if (room.phase === 'reveal' && room.players.every(p => room.round.ready.includes(p.id))) {
    beginRound(room);
  }
}
/** All game mutations go through this function; the browser never supplies scores. */
export function applyAction(room, identity, action, onlineIds = null) {
  assert(identity?.role === 'player', 'Display mode cannot submit answers or control the game.', 403);
  const p = room.players.find(p => p.id === identity.id);
  assert(p, 'You are no longer in this room.', 401);
  assert(action && typeof action === 'object' && typeof action.type === 'string', 'That action is not valid.');
  assert(typeof action.id === 'string' && action.id.length >= 8 && action.id.length <= 80, 'An action identifier is required.');
  if (p.seenActions.includes(action.id)) return false;
  if (room.flow === 'batch') return applyBatchAction(room,p,identity,action,onlineIds);
  const r = room.round;
  if (['answer','predict','skip','continue'].includes(action.type)) {
    assert(r && action.roundId === r.id, 'That round has changed. Use the current screen.', 409);
  }
  switch (action.type) {
    case 'accept':
      assert(room.phase === 'lobby', 'The game has already started.', 409);
      p.accepted = action.accepted === true; break;
    case 'start':
      assert(room.hostId === p.id, 'Only the host can start the game.', 403);
      assert(room.phase === 'lobby', 'The game has already started.', 409);
      start(room); break;
    case 'answer':
      assert(room.phase === 'answer', 'Answers are closed for this round.', 409);
      assert(choice(action.option), 'Choose one of the four answers.');
      assert(!Object.hasOwn(r.answers,p.id), 'Your answer is already locked.', 409);
      r.answers[p.id] = action.option;
      if (room.players.every(x => Object.hasOwn(r.answers,x.id))) { room.phase = 'predict'; startPhase(room); }
      break;
    case 'predict':
      assert(room.phase === 'predict', 'Predictions are not open for this round.', 409);
      assert(choice(action.option), 'Choose one of the four predictions.');
      assert(STAKES.includes(action.stake), 'Choose a stake of 10, 25, or 50 points.');
      assert(!Object.hasOwn(r.predictions,p.id), 'Your prediction is already locked.', 409);
      r.predictions[p.id] = { option: action.option, stake: action.stake };
      if (room.players.every(x => Object.hasOwn(r.predictions,x.id))) reveal(room);
      break;
    case 'skip':
      assert(['answer','predict'].includes(room.phase), 'This round has already ended.', 409);
      r.skipped = true; r.results = null; room.phase = 'reveal';
      clearPhase(room);
      // Do not publish who skipped, or any answers from a skipped round.
      room.notice = 'Prompt skipped. No points gained or lost.'; break;
    case 'continue':
      assert(room.phase === 'reveal', 'Finish the round first.', 409);
      if (!r.ready.includes(p.id)) r.ready.push(p.id);
      if (room.players.every(x => r.ready.includes(x.id))) beginRound(room);
      break;
    case 'rematch':
      assert(p.id === room.hostId, 'Only the host can open a rematch.', 403);
      assert(room.phase === 'finished', 'Finish this game first.', 409);
      room.phase = 'lobby'; room.round = null; room.roundIndex = -1;
      clearPhase(room);
      room.notice = 'Same people, fresh game. Confirm the tone to play again.';
      for (const player of room.players) player.accepted = false;
      break;
    case 'remove':
      assert(p.id === room.hostId, 'Only the host can remove an offline player.', 403);
      assert(action.playerId !== p.id, 'Use Leave room to leave.');
      assert(onlineIds && !onlineIds.has(action.playerId), 'Only disconnected players can be removed.');
      removePlayer(room,action.playerId); break;
    case 'leave': removePlayer(room,p.id); break;
    default: throw new GameError('That action is not supported.');
  }
  p.seenActions.push(action.id); p.seenActions = p.seenActions.slice(-64);
  touch(room); return true;
}
/** Explicit allow-list projection. Never serialize the raw room to a client. */
export function snapshot(room, identity, onlineIds = new Set()) {
  const self = identity.role === 'player' ? room.players.find(p => p.id === identity.id) : null;
  if (room.flow === 'batch') return batchSnapshot(room,identity,onlineIds,self);
  const r = room.round;
  const canReveal = r && room.phase === 'reveal' && !r.skipped;
  return {
    code: room.code, revision: room.revision, pack: room.pack, packLabel: PACK_LABELS[room.pack], flow: 'classic', phase: room.phase,
    phaseSeconds: room.phaseSeconds ?? 0, phaseStartedAt: room.phaseStartedAt ?? null, phaseDeadline: room.phaseDeadline ?? null, serverNow: Date.now(),
    totalRounds: room.totalRounds, roundNumber: Math.min(room.totalRounds, Math.max(0,room.roundIndex+1)), roundId: r?.id || null,
    question: r ? questionById.get(r.questionId) : null,
    role: identity.role, selfId: self?.id || null, hostId: room.hostId, isHost: self?.id === room.hostId,
    notice: room.notice,
    players: room.players.map(p => ({ id: p.id, name: p.name, score: p.score, hits: p.hits, attempts: p.attempts,
      accepted: p.accepted, online: onlineIds.has(p.id), answered: !!r && Object.hasOwn(r.answers,p.id),
      predicted: !!r && Object.hasOwn(r.predictions,p.id), ready: !!r && r.ready.includes(p.id) })),
    self: self ? { accepted: self.accepted, ownAnswer: r && Object.hasOwn(r.answers,self.id) ? r.answers[self.id] : null,
      targetId: r?.targets[self.id] || null, prediction: r?.predictions[self.id] || null,
      ready: !!r && r.ready.includes(self.id) } : null,
    results: canReveal ? r.results : null,
    answers: canReveal ? { ...r.answers } : null,
    skipped: !!r?.skipped,
  };
}

function batchSnapshot(room, identity, onlineIds, self) {
  const batch=room.batch||{id:null,startIndex:0,cards:[],revealIndex:0,paused:false,remainingMs:null,pausedBy:null}, playerId=self?.id;
  const field=room.phase==='answer'?'answers':room.phase==='predict'?'predictions':null;
  let card=field && self ? batchCurrentCard(room,playerId,field) : batch.cards[batch.revealIndex];
  const done=!!field && !!self && batch.cards.every(item=>item.skipped||Object.hasOwn(item[field],playerId));
  if (!card) card=batch.cards.at(-1) || null;
  const results=card && room.phase==='reveal' && !card.skipped ? structuredClone(card.results) : null;
  const revealedAnswers={};
  if (results) for (const result of results) revealedAnswers[result.targetId]=result.actual;
  const question=card ? questionById.get(card.questionId) : null;
  const cardIndex=card?batch.cards.indexOf(card):-1;
  const publicHistory=(room.history||[]).filter(item=>item.skipped||item.results?.length).map(item=>({
    cardId:item.cardId,skipped:!!item.skipped,question:questionById.get(item.questionId)||null,
    results:structuredClone(item.results||[]),
  }));
  const completedCount=self ? batch.cards.filter(item=>item.skipped||(Object.hasOwn(item.answers,playerId)&&Object.hasOwn(item.predictions,playerId))).length : 0;
  return {
    code:room.code,revision:room.revision,pack:room.pack,packLabel:PACK_LABELS[room.pack],flow:'batch',phase:room.phase,
    phaseSeconds:room.phaseSeconds??0,phaseStartedAt:room.phaseStartedAt??null,phaseDeadline:room.phaseDeadline??null,serverNow:Date.now(),
    totalRounds:room.totalRounds,roundNumber:card?Math.min(room.totalRounds,batch.startIndex+cardIndex+1):0,roundId:card?.id||null,
    question,role:identity.role,selfId:playerId||null,hostId:room.hostId,isHost:playerId===room.hostId,notice:room.notice,
    players:room.players.map(p=>({id:p.id,name:p.name,score:p.score,hits:p.hits,attempts:p.attempts,accepted:p.accepted,online:onlineIds.has(p.id),
      answered:!!card&&!card.skipped&&Object.hasOwn(card.answers,p.id),predicted:!!card&&!card.skipped&&Object.hasOwn(card.predictions,p.id),ready:false,
      answeredCount:batch.cards.filter(item=>Object.hasOwn(item.answers,p.id)).length,
      predictedCount:batch.cards.filter(item=>Object.hasOwn(item.predictions,p.id)).length})),
    self:self?{accepted:self.accepted,ownAnswer:card&&!card.skipped&&Object.hasOwn(card.answers,playerId)?card.answers[playerId]:null,
      targetId:card?.targets?.[playerId]||null,prediction:card&&!card.skipped?card.predictions[playerId]||null:null,ready:false,
      done,completedCount}:null,
    results,answers:results?revealedAnswers:null,skipped:!!card?.skipped,
    batchId:batch.id,batchNumber:Math.floor(batch.startIndex/BATCH_SIZE)+1,batchSize:batch.cards.length,
    answeredCount:self?batch.cards.filter(item=>Object.hasOwn(item.answers,playerId)).length:0,
    predictedCount:self?batch.cards.filter(item=>Object.hasOwn(item.predictions,playerId)).length:0,
    completedCount,done,paused:!!batch.paused,remainingMs:batch.paused?batch.remainingMs:null,pausedBy:batch.pausedBy||null,
    spotlight:results?.at(-1)||null,revealStepId:currentBatchRevealStep(room,card),history:publicHistory,
  };
}
