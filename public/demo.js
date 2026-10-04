import { createRoom, joinPlayer, credentials, authenticate, applyAction, snapshot } from '../shared/engine.mjs';
/** Local simulation only. Not a substitute for cross-device multiplayer. */
export function createDemo(onChange) {
  const room = createRoom('DEMO42',{ name:'You', pack:'after-hours', rounds:4, phaseSeconds:0 });
  const player = credentials(room,room.players[0]);
  const bot = joinPlayer(room,'Jules');
  const identity = authenticate(room,player.token), botIdentity = authenticate(room,bot.token);
  const actionId = () => 'demo-' + Math.random().toString(36).slice(2) + Date.now();
  const run = (who,type,extra={}) => applyAction(room,who,{id:actionId(),type,roundId:room.round?.id,...extra});
  run(identity,'accept',{accepted:true}); run(botIdentity,'accept',{accepted:true}); run(identity,'start');
  // Begin with the original mood-killer concept for a useful first-play preview.
  room.deck = ['q021', ...room.deck.filter(id => id !== 'q021')]; room.round.questionId = 'q021';
  const emit = () => onChange(snapshot(room,identity,new Set(room.players.map(p=>p.id))));
  return {
    start:emit,
    act(action) {
      applyAction(room,identity,action,new Set(room.players.map(p=>p.id)));
      if (room.phase === 'answer' && Object.hasOwn(room.round.answers,identity.id)) {
        run(botIdentity,'answer',{option:Math.floor(Math.random()*4)});
      }
      if (room.phase === 'predict' && Object.hasOwn(room.round.predictions,identity.id)) {
        run(botIdentity,'predict',{option:Math.floor(Math.random()*4),stake:25});
      }
      if (room.phase === 'reveal' && room.round.ready.includes(identity.id)) run(botIdentity,'continue');
      emit();
    }
  };
}
