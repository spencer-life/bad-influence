import { createRoom, joinPlayer, credentials, authenticate, applyAction, snapshot, expirePhase } from '../shared/engine.mjs';
/** Local five-question simulation using the same private batch engine. */
export function createDemo(onChange) {
  const room = createRoom('DEMO42',{ name:'You', pack:'after-hours', rounds:5, phaseSeconds:0, flow:'batch' });
  const player = credentials(room,room.players[0]);
  const bot = joinPlayer(room,'Jules');
  const identity = authenticate(room,player.token), botIdentity = authenticate(room,bot.token);
  const online = new Set(room.players.map(p=>p.id));
  const actionId = () => 'demo-' + Math.random().toString(36).slice(2) + Date.now();
  let timeout = 0, disposed = false;
  const run = (who,type,extra={},roundId=null) => applyAction(room,who,{id:actionId(),type,roundId:roundId??room.batch?.cards.find(card=>!card.skipped&&!(type==='answer'?Object.hasOwn(card.answers,who.id):Object.hasOwn(card.predictions,who.id)))?.id,...extra},online);
  run(identity,'accept',{accepted:true}); run(botIdentity,'accept',{accepted:true});
  room.deck = ['q021', ...room.deck.filter(id => id !== 'q021')];
  run(identity,'start');
  const emit = () => { if(!disposed)onChange(snapshot(room,identity,online)); };
  const clear = () => { clearTimeout(timeout); timeout=0; };
  const schedule = () => {
    clear();
    if(disposed||!room.phaseDeadline)return;
    timeout=setTimeout(()=>{
      if(disposed)return;
      expirePhase(room,room.phaseDeadline);
      emit();schedule();
    },Math.max(0,room.phaseDeadline-Date.now())+8);
  };
  const fillJulesAnswers = () => {
    for(const card of room.batch.cards)if(!card.skipped&&!Object.hasOwn(card.answers,botIdentity.id)){
      run(botIdentity,'answer',{option:Math.floor(Math.random()*4)},card.id);
    }
  };
  const fillJulesPredictions = () => {
    for(const card of room.batch.cards)if(!card.skipped&&!Object.hasOwn(card.predictions,botIdentity.id)){
      run(botIdentity,'predict',{option:Math.floor(Math.random()*4),stake:25},card.id);
    }
  };
  emit();schedule();
  return {
    start:emit,
    act(action) {
      if(disposed)return;
      applyAction(room,identity,action,online);
      if(action.type==='answer')fillJulesAnswers();
      if(action.type==='predict')fillJulesPredictions();
      emit();schedule();
    },
    dispose(){disposed=true;clear();}
  };
}
