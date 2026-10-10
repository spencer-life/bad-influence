import { nameInitial } from './initials.js';
import { createDemo } from './demo.js';
import { animateHome, animateLock, animatePhase, resetMotion, stopMotion } from './motion.js';
import { createGameAudio } from './audio.js';
import { verdictReaction } from './verdicts.js';
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const randomId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
const params = new URLSearchParams(location.search);
const PREVIEW_ONLY = globalThis.BAD_INFLUENCE_PREVIEW === true || location.protocol === 'file:';
let formTab = params.has('room') ? 'join' : 'create';
let draft = {name:'',code:params.get('room') || '',pack:'after-hours',rounds:5,phaseSeconds:0,flow:'batch'};
let view = null, session = null, demo = null, selection = null, stake = 25, pending = false;
let lastStage = '', streamAbort = null, toastTimer = null, formMessage = '', fatalMessage = '';
let timerHandle = 0, phaseEndsAt = null, mainMarkup = '', animateNextSnapshot = false, firstHomeRender = true;
const audio = createGameAudio({onChange:updateAudioControls});
const storageKey = (code,role='player') => `bad-influence:${role}:${code}`;
function saveSession(value) { try {localStorage.setItem(storageKey(value.code,value.role),JSON.stringify(value));} catch {} }
function forgetSession() { if(session) try{localStorage.removeItem(storageKey(session.code,session.role));}catch{} }
function loadSession(code,role) { try {return JSON.parse(localStorage.getItem(storageKey(code,role)) || 'null');}catch{return null;} }
function flash(message) { clearTimeout(toastTimer); $('toast').textContent=message; $('toast').hidden=false; toastTimer=setTimeout(()=>$('toast').hidden=true,4500); }
function status(message='',isDemo=false) { const el=$('connection');el.textContent=message;el.hidden=!message;el.className='connection'+(isDemo?' demo':''); }
function shareUrl(display=false) { const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('room',view.code);if(display)url.searchParams.set('display','1');return url.href; }
function setRoomUrl(code,role) { if(PREVIEW_ONLY)return;const u=new URL(location.href);u.search='';if(code)u.searchParams.set('room',code);if(role==='display')u.searchParams.set('display','1');history.replaceState({},'',u); }
async function api(path, data, token, retry = false) {
  let response;
  try {
    response=await fetch(path,{method:data===undefined?'GET':'POST',headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(token?{'Authorization':`Bearer ${token}`}:{})},body:data===undefined?undefined:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(10_000)});
  } catch {
    // Retry the identical command: its persisted identifier prevents double scoring
    // if the server saved it but the first response was lost.
    if (retry) return api(path, data, token, false);
    throw new Error('The room server is not reachable. Check your connection, then try again.');
  }
  let result;try{result=await response.json();}catch{throw new Error('The multiplayer server is not running at this address. The solo demo still works.');}
  if(!response.ok)throw new Error(result.error || 'That request did not work. Try again.');
  return result;
}
function receive(next) {
  if (view && next.code === view.code && next.revision < view.revision) return;
  const hadView=view!==null;
  const lockedNow=Boolean(view && view.phase===next.phase && view.self && next.self && (
    next.phase==='answer' && view.self.ownAnswer===null && next.self.ownAnswer!==null ||
    next.phase==='predict' && view.self.prediction===null && next.self.prediction!==null
  ));
  const stage=next.flow==='batch'
    ? `${next.code}:batch:${next.phase}:${next.batchId || ''}:${next.roundId || ''}:${next.revealStepId || ''}`
    : `${next.code}:${next.phase}:${next.roundId || ''}`;
  const changed=stage!==lastStage;
  if(changed){selection=null;stake=25;lastStage=stage;resetMotion();}
  const receivedDeadline = !next.paused && Number.isFinite(next.phaseDeadline) && next.phaseDeadline !== null && Number.isFinite(next.serverNow)
    ? performance.now() + Math.max(0, next.phaseDeadline - next.serverNow) : null;
  phaseEndsAt = changed || receivedDeadline === null ? receivedDeadline : phaseEndsAt === null ? receivedDeadline : Math.min(phaseEndsAt, receivedDeadline);
  view=next;fatalMessage='';audio.update(next);
  document.title=next.phase==='lobby'?`Room ${next.code} — Bad Influence`:`${next.phase==='finished'?'Final scores':`Round ${next.roundNumber}`} — Bad Influence`;
  const animateStage=changed && (hadView || animateNextSnapshot);
  animateNextSnapshot=false;
  render(animateStage,lockedNow);
}
async function connect() {
  streamAbort?.abort();const controller=new AbortController();streamAbort=controller;
  const current=session;let retries=0;
  status('Connecting to your room…');
  while(!controller.signal.aborted && session===current) {
    try {
      const response=await fetch(`/api/rooms/${current.code}/events`,{headers:{Authorization:`Bearer ${current.token}`},signal:controller.signal,cache:'no-store'});
      if(!response.ok) {
        const error=await response.json();
        if([401,403,404].includes(response.status)){endSession(error.error || 'This room is no longer available.');return;}
        throw new Error(error.error);
      }
      status('');retries=0;
      const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';
      try {
        while(!controller.signal.aborted) {
          const {value,done}=await reader.read();if(done)break;
          buffer+=decoder.decode(value,{stream:true});let end;
          while((end=buffer.indexOf('\n\n'))!==-1) {
            const block=buffer.slice(0,end);buffer=buffer.slice(end+2);
            if(block.startsWith('event: removed') || block.startsWith('event: expired')){endSession('This session has ended. Create or join another room.');return;}
            const line=block.split('\n').find(x=>x.startsWith('data: '));
            if(line)receive(JSON.parse(line.slice(6)));
          }
        }
      } finally {reader.releaseLock();}
      if(controller.signal.aborted)return;
      throw new Error('Disconnected');
    } catch(error) {
      if(controller.signal.aborted)return;
      status('Connection lost. Reconnecting to your seat…');
      await new Promise(resolve=>setTimeout(resolve,Math.min(8000,1000*2**Math.min(retries++,3))));
    }
  }
}
function endSession(message='') {
  streamAbort?.abort();streamAbort=null;forgetSession();session=null;demo?.dispose?.();demo=null;view=null;pending=false;audio.update({code:'',phase:'lobby'});
  lastStage='';phaseEndsAt=null;cancelTimer();resetMotion();animateNextSnapshot=false;fatalMessage=message;setRoomUrl(null);status('');render(true);
}
async function act(type, extra={}) {
  if(pending || !view)return;
  if(['answer','predict'].includes(type) && locallyExpired()){updateTimer();return;}
  const action={id:randomId(),type,roundId:view.roundId,...extra};
  pending=true;render();
  try {
    if(demo)demo.act(action);
    else {
      const current = session;
      await api(`/api/rooms/${current.code}/actions`,action,current.token,true);
      // The response can arrive before its stream update. Reconcile so an
      // acknowledged choice immediately appears locked, even on a slow stream.
      const next = await api(`/api/rooms/${current.code}/state`,undefined,current.token,true);
      if(session === current) receive(next);
    }
    if(['answer','predict'].includes(type))audio.cue('lock');
  } catch(error){flash(error.message);}
  finally{pending=false;render();}
}
function beginDemo() {
  audio.unlock();demo?.dispose?.();audio.update({code:'',phase:'lobby'});streamAbort?.abort();view=null;session=null;pending=false;lastStage='';phaseEndsAt=null;cancelTimer();resetMotion();animateNextSnapshot=true;fatalMessage='';
  setRoomUrl(null);demo=createDemo(receive);status('Solo demo · Jules is simulated · No online room',true);demo.start();
}
function playerName(id){return view.players.find(p=>p.id===id)?.name || 'A player';}
function resultPlayerName(result){return result.playerName || playerName(result.playerId);}
function resultTargetName(result){return result.targetName || playerName(result.targetId);}
const mascotSources={stand:'/assets/devil-stand.webp',jump:'/assets/devil-jump.webp',peek:'/assets/devil-peek.webp'};
const mascotDimensions={stand:'width="1145" height="1374"',jump:'width="1215" height="1295"',peek:'width="1536" height="1024"'};
function mascotArt(pose='stand',className=''){
  const key=pose==='peek'?'peek':pose==='jump'?'jump':'stand';
  return `<span class="mascot-art ${className}" data-pose="${key}" aria-hidden="true"><img src="${mascotSources[key]}" ${mascotDimensions[key]} alt="" decoding="async"></span>`;
}
function displayHeader() {
  const sound=audio.getState();
  $('header').innerHTML=`<a class="wordmark" href="/" id="brand-home" aria-label="Bad Influence home">${mascotArt('stand','logo-devil')}<span class="wordmark-type">bad<br>influence<span class="accent">.</span></span></a><div class="header-right"><div class="audio-controls" role="group" aria-label="Sound controls"><button class="sound-toggle" id="music-toggle" aria-describedby="audio-help" aria-pressed="${sound.music}">Music <span>${sound.music?'On':'Off'}</span></button><button class="sound-toggle" id="effects-toggle" aria-describedby="audio-help" aria-pressed="${sound.effects}">Effects <span>${sound.effects?'On':'Off'}</span></button><button class="sound-toggle enable-audio" id="enable-audio" aria-describedby="audio-help" ${sound.available&&!sound.unlocked&&(sound.music||sound.effects)?'':'hidden'}>Enable sound</button><span id="audio-help" class="visually-hidden"></span><span id="sound-hint" class="audio-state fine" role="status" aria-live="polite"></span></div>${view?`<span class="room-label">${demo?'Preview':'Room'} <strong translate="no">${esc(view.code)}</strong></span>${view.role==='display'?'<span class="display-label">Display only</span>':''}<button class="text-button" id="leave-room">${demo?'Exit demo':'Leave room'}</button>`:'<span class="fine">2–8 adults · Computers + phones</span>'}</div>`;
  $('brand-home').addEventListener('click',e=>{e.preventDefault();if(view)leave();else{fatalMessage='';render();}});
  $('leave-room')?.addEventListener('click',leave);
  $('music-toggle')?.addEventListener('click',()=>audio.toggleMusic());
  $('effects-toggle')?.addEventListener('click',()=>audio.toggleEffects());
  $('enable-audio')?.addEventListener('click',()=>audio.unlock());
  updateAudioControls();
}
function updateAudioControls(){
  if(!$('music-toggle'))return;
  const sound=audio.getState();
  for(const [id,enabled] of [['music-toggle',sound.music],['effects-toggle',sound.effects]]){
    const button=$(id);button.setAttribute('aria-pressed',String(enabled));button.querySelector('span').textContent=enabled?(sound.unlocked?'On':'Ready'):'Off';
  }
  const help=$('audio-help');
  const explanation=sound.available?(sound.unlocked?'Sound is optional. Music and effects are controlled separately on this device.':(sound.music||sound.effects)?'Sound is optional. Ready means your preference is saved; select Enable sound to start playback on this device.':'Sound is optional. Select music or effects, then Enable sound to start playback on this device.'):'Sound is unavailable in this browser.';
  if(help)help.textContent=explanation;
  const state=$('sound-hint');
  if(state)state.textContent=!sound.available?'Sound optional · Unavailable':!sound.unlocked?(sound.music||sound.effects?'Sound optional · Ready; select Enable sound to play':'Sound optional · Off'):`Sound optional · ${sound.music||sound.effects?'On':'Off'}`;
  const enable=$('enable-audio');
  if(enable)enable.hidden=!(sound.available&&!sound.unlocked&&(sound.music||sound.effects));
}
async function leave() {
  if(demo){endSession();return;}
  if(!confirm('Leave this room? Your seat will be removed.'))return;
  if(session?.role==='player')try{await api(`/api/rooms/${session.code}/actions`,{id:randomId(),type:'leave'},session.token);}catch{}
  endSession();
}
function home() {
  const heroClass=firstHomeRender?'hero-devil hero-devil-enter':'hero-devil';
  firstHomeRender=false;
  return `<section class="home"><div class="home-copy"><h1>You know them.<span>Sure about that?</span></h1><p class="lede">Answer five questions privately. Predict someone else's choices.<br>Then watch the verdicts roll in.</p><div class="how"><div><strong>01</strong>Answer privately.</div><div><strong>02</strong>Predict their choices.</div><div><strong>03</strong>See the verdicts.</div></div><div class="home-mascot-line">${mascotArt('jump',heroClass)}<span>Five questions. Zero certainty.</span></div></div><section class="entry" aria-label="Start playing"><div class="tabs"><button id="tab-create" aria-pressed="${formTab==='create'}">Create a room</button><button id="tab-join" aria-pressed="${formTab==='join'}">Join a room</button></div><form id="entry-form"><label class="field"><span>Your name</span><input id="player-name" name="nickname" autocomplete="nickname" spellcheck="false" type="text" maxlength="18" required placeholder="e.g. Alex…" value="${esc(draft.name)}"></label>${formTab==='create'?`<div class="fields-row"><label class="field"><span>Tone</span><select id="pack" name="tone"><option value="mild" ${draft.pack==='mild'?'selected':''}>Mild</option><option value="after-hours" ${draft.pack==='after-hours'?'selected':''}>After hours</option><option value="couples" ${draft.pack==='couples'?'selected':''}>Couples</option></select></label><label class="field"><span>Questions</span><select id="rounds" name="rounds">${[5,10,15].map(n=>`<option value="${n}" ${Number(draft.rounds)===n?'selected':''}>${n}</option>`).join('')}</select></label><label class="field"><span>Answering pace</span><select id="phase-seconds" name="phaseSeconds" aria-describedby="pace-help"><option value="0" ${draft.phaseSeconds===0?'selected':''}>Untimed</option><option value="30" ${draft.phaseSeconds===30?'selected':''}>30 sec / question</option><option value="60" ${draft.phaseSeconds===60?'selected':''}>60 sec / question</option></select></label></div><p class="fine pace-help" id="pace-help" hidden></p>`:`<label class="field"><span>Room code</span><input id="room-code" name="roomcode" autocomplete="off" spellcheck="false" autocapitalize="characters" type="text" maxlength="12" required placeholder="e.g. ABC234…" value="${esc(draft.code)}"></label>`}<p class="form-error" id="form-error" role="alert" tabindex="-1">${esc(formMessage)}</p><button class="primary" id="enter-room" type="submit">${formTab==='create'?'Make some bad decisions':'Join the game'}</button><p class="fine entry-note">Computers or phones. No account. No separate controller needed.</p></form><button class="text-button demo-link" id="try-demo">Try a solo demo first ↗</button><p class="fine demo-note">Five questions with simulated opponent Jules. Untimed.</p></section></section>`;
}
function updatePaceHelp(){
  const help=$('pace-help'),seconds=Number($('phase-seconds')?.value||0);
  if(!help)return;
  help.hidden=!seconds;
  help.textContent=seconds?`Each five-question answer phase and prediction phase gets ${seconds===30?'2:30':'5:00'}. Unfinished questions are skipped without a points penalty.`:'';
}
function statusFor(p) {
  if(!p.online)return 'Disconnected';
  if(view.phase==='lobby')return p.accepted?'Ready':'Reviewing the tone';
  if(view.flow==='batch'){
    if(view.phase==='answer')return p.answeredCount===view.batchSize?'Answers sealed':`${p.answeredCount} / ${view.batchSize} answers`;
    if(view.phase==='predict')return p.predictedCount===view.batchSize?'Predictions sealed':`${p.predictedCount} / ${view.batchSize} predictions`;
    if(view.phase==='exposure'||view.phase==='reveal')return view.paused?'Reveal paused':'Watching the reveal';
  }
  if(view.phase==='answer')return p.answered?'Answer locked':'Choosing';
  if(view.phase==='predict')return p.predicted?'Prediction locked':'Predicting';
  if(view.phase==='reveal')return p.ready?'Ready for next round':'Taking it in';
  return 'Still friends, probably';
}
function roster(){return `<aside class="roster"><h2>The company · ${view.players.length}/8</h2>${view.players.map(p=>`<div class="person"><span class="avatar" aria-hidden="true">${esc(nameInitial(p.name))}</span><div class="person-detail"><strong>${esc(p.name)}${p.id===view.selfId?' (you)':''}</strong><small>${p.id===view.hostId?'Host · ':''}${statusFor(p)}</small></div>${view.isHost && !p.online && p.id!==view.selfId?`<button class="small-button danger" data-remove="${esc(p.id)}">Remove</button>`:''}</div>`).join('')}</aside>`;}
function lobby(){
  const isDisplay=view.role==='display';
  const note=view.pack==='couples'?'Flirty date-night choices mixed with Mild and After hours prompts, including innuendo and occasional swearing. Nothing graphic or compulsory.':view.pack==='after-hours'?'Swearing, innuendo, embarrassing hypotheticals, and questionable decisions.':'Lighthearted dilemmas and petty behavior, without sexual prompts.';
  return `<div class="room-grid"><section class="lobby-main"><div class="lobby-welcome">${mascotArt('stand','lobby-devil')}<div><p class="overline">${esc(view.packLabel)} · ${view.flow==='batch'?`${view.totalRounds} questions · ${Math.ceil(view.totalRounds/5)} batch${Math.ceil(view.totalRounds/5)>1?'es':''}`:`${view.totalRounds} rounds`} · ${view.phaseSeconds?`${view.phaseSeconds}s per question`:'Untimed'}</p><h1 id="stage-title" tabindex="-1">Who’s your<br>bad influence?</h1><p class="muted">Send the link, or share this room code.</p></div></div><div class="join-code" translate="no" aria-label="Room code ${esc(view.code.split('').join(' '))}">${esc(view.code)}</div><div class="toolbar"><button class="secondary" id="copy-invite">Copy invite link</button>${!isDisplay?`<a href="${esc(shareUrl(true))}" target="_blank" rel="noopener" class="fine">Open optional TV display ↗</a>`:''}</div><div class="tone-note"><h3>${esc(view.packLabel)}</h3><p class="fine">${note} Anyone can skip a prompt without explaining why. Your choices are revealed to this room, not posted publicly.</p>${!isDisplay?`<label class="check-row"><input type="checkbox" id="accept-tone" ${view.self.accepted?'checked':''}><span>I’m 18 or older and happy to play this tone.</span></label>`:'<p class="fine">Each player joins on their own computer or phone.</p>'}</div>${!isDisplay?'<p class="stakes-overview">Confidence stakes: 10, 25, or 50 points. Right earns your stake; wrong loses it.</p>':''}${view.flow==='batch'&&view.history?.length?reviewHistory():''}${view.notice?`<p class="notice">${esc(view.notice)}</p>`:''}${view.isHost?'<button class="primary" id="start-game">Start the game</button>':`<p class="muted">${isDisplay?'Waiting for everyone to join.':'The host can start once everyone is ready.'}</p>`}</section>${roster()}</div>`;
}
function scoreStrip(){return `<div class="score-strip" role="group" aria-label="Scores and player status">${view.players.map(p=>`<div class="mini-player"><strong>${esc(p.name)}${p.id===view.selfId?' (you)':''}</strong><span class="number">${p.score} pts</span><small>${statusFor(p)}</small>${view.isHost && !p.online && p.id!==view.selfId?` <button class="small-button danger" data-remove="${esc(p.id)}">Remove</button>`:''}</div>`).join('')}</div>`;}
function timerMarkup(){
  if(view.flow==='batch'&&['exposure','reveal'].includes(view.phase)){
    if(!view.paused&&!Number.isFinite(view.phaseDeadline))return '';
    return `<span class="phase-timer" role="timer" aria-live="off" aria-label="${view.paused?'Reveal paused':'Next reveal'}"><span id="timer-value">${view.paused?Math.ceil((view.remainingMs||0)/1000):'…'}</span><span id="timer-unit">${view.paused?'s':''}</span><span id="timer-note" hidden>Paused</span></span>`;
  }
  if(!['answer','predict'].includes(view.phase)||!Number(view.phaseSeconds)||!Number.isFinite(view.phaseDeadline)||!Number.isFinite(view.serverNow))return '';
  return `<span class="phase-timer" role="timer" aria-live="off" aria-label="${view.phase==='predict'?'Prediction':'Answer'} batch time remaining"><span id="timer-value">…</span><span id="timer-unit" ${view.flow==='batch'?'hidden':''}>s</span><span id="timer-note" hidden>Waiting for the room…</span></span>`;
}
function gameTop(){
  if(view.flow==='batch'){
    const idx={answer:0,predict:1,exposure:2,reveal:2}[view.phase]??0;
  return `<div class="game-top batch-top"><div class="round-meta"><span class="round-count">Question <strong>${view.roundNumber}</strong><span class="round-divider">/</span>${view.totalRounds}</span><progress max="${view.totalRounds}" value="${view.roundNumber}" aria-label="Question ${view.roundNumber} of ${view.totalRounds}"></progress><span class="batch-label">Batch ${view.batchNumber}</span></div><div class="phase-side"><ol class="phase-track" role="list" aria-label="Batch phases">${['Answer all','Predict all','Expose'].map((name,index)=>`<li ${index===idx?'aria-current="step"':''}>${name}</li>`).join('')}</ol>${['answer','predict'].includes(view.phase)?timerMarkup():''}</div></div>`;
  }
  const phaseIndex={answer:0,predict:1,reveal:2}[view.phase]??0;
  return `<div class="game-top"><div class="round-meta"><span class="round-count">Round <strong>${view.roundNumber}</strong><span class="round-divider">/</span>${view.totalRounds}</span><progress max="${view.totalRounds}" value="${view.roundNumber}" aria-label="Round ${view.roundNumber} of ${view.totalRounds}"></progress></div><div class="phase-side"><ol class="phase-track" role="list" aria-label="Round phases">${['Answer','Predict','Reveal'].map((name,index)=>`<li ${index===phaseIndex?'aria-current="step"':''}>${name}</li>`).join('')}</ol><span class="phase-label">${{answer:'Your answer',predict:'Your prediction',reveal:'The reveal'}[view.phase] || ''}</span>${timerMarkup()}</div></div>`;
}
function choices(legend,readonly=false){return `<fieldset class="choice-list"><legend>${esc(legend)}</legend>${view.question.options.map((text,i)=>`<label class="choice"><input type="radio" name="choice" id="choice-${i}" value="${i}" ${selection===i?'checked':''} ${readonly?'disabled':''}><span class="choice-letter" aria-hidden="true">${'ABCD'[i]}</span><span class="choice-text">${esc(text)}</span></label>`).join('')}</fieldset>`;}
function play(){
  const s=view.self,isDisplay=view.role==='display';const prediction=view.phase==='predict';
  const locked=!isDisplay && (prediction ? s.prediction!==null : s.ownAnswer!==null);
  const target=!isDisplay?playerName(s.targetId):'';
  const helper=isDisplay?'Players make their choices on their own screens. This display never shows a private answer.':prediction?`Your answer is locked. Now predict what ${target} chose—not what you think they should choose.`:'Pick what you would actually choose. Your answer stays private until all predictions are locked.';
  let controls;
  if(isDisplay)controls=choices('The four possibilities',true);
  else if(locked)controls=`<section class="waiting"><p class="overline">Locked. No take-backs.</p><div class="waiting-hero">${mascotArt('peek','lock-devil')}<div><h2>${prediction?'Confidence recorded.':'Your answer is in.'}</h2><p class="muted">${prediction?'Waiting for the other predictions.':'Waiting for everyone to answer.'}</p></div></div><div class="own-answer">${prediction?`You predicted <strong>${esc(view.question.options[s.prediction.option])}</strong> · ${s.prediction.stake} points.`:`You chose <strong>${esc(view.question.options[s.ownAnswer])}</strong>.`}</div></section>`;
  else controls=`${choices(prediction?`What did ${target} choose?`:'Your honest answer')}${prediction?`<fieldset class="stakes" aria-describedby="stake-help"><legend>How sure are you?</legend><div class="stakes-row">${[[10,'A hunch'],[25,'Pretty sure'],[50,'I know them']].map(([n,label])=>`<label class="stake"><input id="stake-${n}" type="radio" name="stake" value="${n}" ${stake===n?'checked':''}><strong>${n}</strong><small>${label}</small></label>`).join('')}</div><p class="fine" id="stake-help">Right: +${stake}. Wrong: −${stake}. No real money.</p></fieldset>`:''}<div class="lock-bar"><button class="primary" id="lock-choice">${prediction?'Lock prediction':'Lock my answer'}</button><span class="fine">${prediction?`Final when locked: no undo. Right +${stake}, wrong −${stake} points.`:'Final when locked: no undo. Private until the reveal.'}</span></div>`;
  const pose=prediction?'peek':'jump';
  return `${gameTop()}<div class="game-grid"><section class="question-side"><p class="overline">${esc(view.question.category)}</p><h1 id="stage-title" tabindex="-1">${esc(view.question.text)}</h1><p class="question-help">${esc(helper)}</p>${prediction && !isDisplay?`<p class="own-answer">Your answer: <strong>${esc(view.question.options[s.ownAnswer])}</strong></p>`:''}${!isDisplay?'<button class="text-button" id="skip-prompt">Skip this prompt · no penalty</button>':''}<div class="phase-aside">${mascotArt(pose,'phase-devil')}<span>${view.phase==='answer'?'Start with what you would really do.':prediction?'Now, what would they do?':'Finding out together is the fun part.'}</span></div></section><section class="choice-stage">${controls}</section></div>${scoreStrip()}`;
}
function batchProgress(){
  const field=view.phase==='predict'?'predictedCount':'answeredCount';
  const count=Math.min(view.batchSize,view[field]??view.players.find(player=>player.id===view.selfId)?.[field]??0);
  const label=view.phase==='predict'?'predictions':'answers';
  const roomCount=view.players.reduce((sum,player)=>sum+(player[field]||0),0);
  if(view.role==='display')return `<p class="batch-progress" role="status">Room ${label} <strong>${roomCount} / ${view.players.length*view.batchSize}</strong></p>`;
  return `<p class="batch-progress" role="status">Your ${label} <strong>${count} / ${view.batchSize}</strong><span aria-hidden="true"> · </span>Room <strong>${roomCount} / ${view.players.length*view.batchSize}</strong></p>`;
}
function batchPlay(){
  const s=view.self,isDisplay=view.role==='display',prediction=view.phase==='predict';
  const complete=Boolean(s?.done),own=s?.ownAnswer;
  const target=!isDisplay?playerName(s.targetId):'';
  const helper=isDisplay?'Players answer and predict on their own screens. No private choice appears here.':prediction?`Your answer is sealed. Predict what ${target} chose.`:'Choose what you would really do. Your answer stays private until everyone has finished predicting.';
  let controls;
  if(isDisplay)controls=choices('The four possibilities',true);
  else if(complete)controls=`<section class="waiting batch-waiting"><p class="overline">Batch complete · ${prediction?'Predictions sealed':'Answers sealed'}</p><div class="waiting-hero">${mascotArt('peek','lock-devil')}<div><h2>${prediction?'Your guesses are in.':'Your answers are in.'}</h2><p class="muted">${prediction?'The exposure starts when everyone is finished.':'Waiting for everyone to seal their answers.'}</p></div></div>${prediction&&own!==null?`<div class="own-answer">Your last answer: <strong>${esc(view.question.options[own])}</strong></div>`:''}</section>`;
  else controls=`${choices(prediction?`What did ${target} choose?`:'Your honest answer')}${prediction?`<fieldset class="stakes" aria-describedby="stake-help"><legend>How sure are you?</legend><div class="stakes-row">${[[10,'A hunch'],[25,'Pretty sure'],[50,'I know them']].map(([n,label])=>`<label class="stake"><input id="stake-${n}" type="radio" name="stake" value="${n}" ${stake===n?'checked':''}><strong>${n}</strong><small>${label}</small></label>`).join('')}</div><p class="fine" id="stake-help">Right: +${stake}. Wrong: −${stake}. No real money.</p></fieldset>`:''}<div class="lock-bar"><button class="primary" id="lock-choice">${prediction?'Lock prediction':'Lock answer'}</button><span class="fine">${prediction?`Final when locked: no undo. Right +${stake}, wrong −${stake} points.`:'Final when locked: no undo. Private until the reveal.'}</span></div>`;
  return `${gameTop()}<div class="batch-progress-wrap">${batchProgress()}<div class="batch-progress-others" aria-label="Player progress">${view.players.map(p=>`<span>${esc(p.name)} <strong>${prediction?p.predictedCount:p.answeredCount}/${view.batchSize}</strong></span>`).join('')}</div></div><div class="game-grid"><section class="question-side"><p class="overline">${esc(view.question.category)} · Question ${view.roundNumber} of ${view.totalRounds}</p><h1 id="stage-title" tabindex="-1">${esc(view.question.text)}</h1><p class="question-help">${esc(helper)}</p>${prediction&&!isDisplay&&own!==null?`<p class="own-answer">Your answer: <strong>${esc(view.question.options[own])}</strong></p>`:''}${!isDisplay&&!complete?'<button class="text-button" id="skip-prompt">Skip this question · no penalty</button>':''}<div class="phase-aside">${mascotArt(prediction?'peek':'jump','phase-devil')}<span>${prediction?'One guess, then another.':'Five honest answers first.'}</span></div></section><section class="choice-stage">${controls}</section></div>${scoreStrip()}`;
}
function batchPauseButton(){
  if(view.role==='display')return '';
  const paused=Boolean(view.paused);
  return `<button class="secondary reveal-pause" id="pause-reveal" ${pending?'disabled':''}>${paused?'Resume reveal':'Pause reveal'}</button><span class="fine pause-note">${paused?`${esc(playerName(view.pausedBy))} paused · ${Math.ceil((view.remainingMs||0)/1000)}s left`:'Anyone can pause the reveal.'}</span>`;
}
function batchRevealControls(){
  const note=view.role==='display'&&view.paused?'Reveal paused.':!view.paused?'Results advance automatically.':'';
  return `<div class="reveal-controls reveal-toolbar" role="group" aria-label="Reveal playback">${timerMarkup()}${batchPauseButton()}${note?`<span class="fine reveal-playback-note">${note}</span>`:''}</div>`;
}
function batchExposure(){
  const paused=Boolean(view.paused);
  return `${gameTop()}${batchRevealControls()}<section class="exposure-curtain" aria-labelledby="stage-title">${mascotArt('jump','exposure-devil')}<p class="overline">All answers sealed · All predictions locked</p><h1 id="stage-title" aria-label="WHO’S ABOUT TO BE EXPOSED?" tabindex="-1"><span class="exposure-line">WHO’S ABOUT</span><span class="exposure-line">TO BE EXPOSED?</span></h1><p class="exposure-question">${esc(view.question?.text||'The truth is waiting.')}</p><div class="exposure-footer"><span class="exposure-count">${paused?'Paused':`Question ${view.roundNumber} of ${view.totalRounds}`}</span><span class="fine">The verdicts roll in automatically.</span></div></section>${scoreStrip()}`;
}
function batchReveal(){
  const r=view.spotlight;
  const frame=gameTop()+batchRevealControls();
  if(view.skipped){
    const historyCard=(view.history||[]).find(item=>item.cardId===view.roundId);
    const published=historyCard?.results||[];
    const partial=published.length>0;
    return `${frame}<section class="batch-skipped" aria-labelledby="stage-title"><div class="batch-skip-hero">${mascotArt('peek','result-devil')}<div><p class="overline">Question ${view.roundNumber} · ${esc(view.question?.category||'Skipped')}</p><h1 id="stage-title" tabindex="-1">${partial?'Remaining predictions voided.':'Question skipped.'}</h1><p>${partial?'Previously published points are kept. No additional answers were revealed.':'No new answers were revealed. No points changed.'}</p><p class="skip-question">${esc(view.question?.text||'')}</p></div></div>${partial?`<div class="voided-results"><p class="fine">Already published</p>${published.map(item=>`<p><strong>${esc(resultPlayerName(item))}</strong> predicted ${esc(resultTargetName(item))}: “${esc(view.question.options[item.guess])}” · ${item.correct?'right':'wrong'} · ${item.delta>0?'+':'−'}${Math.abs(item.delta)} points</p>`).join('')}</div>`:''}</section>${scoreStrip()}`;
  }
  if(!r)return `${frame}<section class="waiting"><h1 id="stage-title" tabindex="-1">The reveal is moving on…</h1><p>Waiting for the next published verdict.</p></section>${scoreStrip()}`;
  const title=r.correct?`${resultPlayerName(r)} called it.`:`${resultPlayerName(r)}. Confident. Incorrect.`;
  const verdict=verdictReaction({spotlight:r,results:view.results,history:view.history,cardId:view.roundId,playerCount:view.players.length,pack:view.pack});
  const earlier=(view.results||[]).filter(item=>item.playerId!==r.playerId);
  return `${frame}<section class="batch-reveal" aria-labelledby="stage-title"><div class="reveal-kicker"><p class="overline">${esc(view.question.category)} · Question ${view.roundNumber}</p><span class="reveal-step">${(view.results||[]).length} of ${view.players.length} verdicts</span></div><div class="reveal-question-row">${mascotArt('jump','result-devil')}<p class="reveal-question">${esc(view.question.text)}</p></div><h1 id="stage-title" tabindex="-1">${esc(title)}</h1><article class="spotlight-result"><div class="spotlight-player"><span class="avatar" aria-hidden="true">${esc(nameInitial(resultPlayerName(r)))}</span><strong>${esc(resultPlayerName(r))}${r.playerId===view.selfId?' (you)':''}</strong><span class="delta ${r.correct?'':'negative'}">${r.delta>0?'+':'−'}${Math.abs(r.delta)} pts</span></div><div class="guess-versus"><div><span>Predicted ${esc(resultTargetName(r))} would</span><strong>${esc(view.question.options[r.guess])}</strong></div><span class="versus-mark" aria-hidden="true">vs</span><div><span>${esc(resultTargetName(r))} actually chose</span><strong>${esc(view.question.options[r.actual])}</strong></div></div><p class="verdict ${r.correct?'correct':'incorrect'}">${esc(verdict)}</p></article>${earlier.length?`<div class="revealed-so-far" aria-label="Earlier verdicts for this question"><p class="fine">Already exposed</p>${earlier.map(item=>`<p><strong>${esc(resultPlayerName(item))}</strong> ${item.correct?'was right':'missed'} · ${item.delta>0?'+':'−'}${Math.abs(item.delta)}</p>`).join('')}</div>`:''}</section>${scoreStrip()}`;
}
function revealScreen(){
  const isDisplay=view.role==='display';
  let head=view.skipped?'Some things can stay a mystery.':view.results.every(r=>r.correct)?'You know too much.':view.results.every(r=>!r.correct)?'Confident. Incorrect.':'The truth is out.';
  const results=view.skipped?`<section class="waiting"><h2>Prompt skipped.</h2><p>No points changed. No answers were revealed.</p></section>`:`<div class="results">${view.results.map(r=>`<article class="result"><div class="result-head"><h2>${esc(playerName(r.playerId))}${r.playerId===view.selfId?' (you)':''}</h2><span class="delta ${r.correct?'':'negative'}">${r.delta>0?'+':'−'}${Math.abs(r.delta)}</span></div><dl><dt>Predicted ${esc(playerName(r.targetId))} would choose</dt><dd>${esc(view.question.options[r.guess])}</dd><dt>${esc(playerName(r.targetId))} actually chose</dt><dd>${esc(view.question.options[r.actual])}</dd></dl><p class="verdict">${r.correct?'Correct. Try not to be unbearable.':'Wrong. The confidence was impressive, though.'}</p></article>`).join('')}</div>`;
  return `${gameTop()}<div class="reveal-head"><p class="overline">${esc(view.question.category)}</p><h1 id="stage-title" tabindex="-1">${head}</h1><div class="reveal-peek">${mascotArt('jump','result-devil')}<p class="muted">${esc(view.question.text)}</p></div>${view.notice?`<p class="notice" role="status">${esc(view.notice)}</p>`:''}</div>${results}${isDisplay?'<p class="muted">Waiting for players to continue.</p>':`<button class="primary" id="continue-round" ${view.self.ready?'disabled':''}>${view.self.ready?'Waiting for everyone…':view.roundNumber===view.totalRounds?'See final scores':'Next round'}</button>`}${scoreStrip()}`;
}
function reviewHistory(){
  return `<section class="review-all"><h2>Every published verdict</h2>${(view.history||[]).map(item=>{
    const results=item.results||[],question=item.question;
    const heading=item.skipped?(results.length?'Remaining predictions voided':'Skipped · no answers shown'):question.text;
    const targets=new Map(results.map(result=>[result.targetId,result]));
    const actuals=[...targets.values()].map(result=>`<strong>${esc(resultTargetName(result))}</strong> ${esc(question.options[result.actual])}`).join(' · ');
    return `<details class="review-card ${item.skipped?'skipped':''}"><summary>${esc(heading)}</summary>${item.skipped&&!results.length?'<p>No answers were revealed and no points changed.</p>':`${item.skipped?'<p>Previously published verdicts remain below; no further answers were revealed.</p>':''}<p class="review-answer">Actual choices: ${actuals}</p>${results.map(result=>`<p><strong>${esc(resultPlayerName(result))}</strong> predicted ${esc(resultTargetName(result))}: “${esc(question.options[result.guess])}” · ${result.correct?'right':'wrong'} · ${result.delta>0?'+':'−'}${Math.abs(result.delta)} points</p>`).join('')}`}</details>`;
  }).join('')}</section>`;
}
function summaryScreen(){
  const sorted=[...view.players].sort((a,b)=>b.score-a.score);const top=sorted.filter(p=>p.score===sorted[0].score);
  const headline=top.length>1?'It’s a tie. Naturally.':sorted[0].name==='You'?'You know too much.':`${sorted[0].name} knows too much.`;
  const review=view.flow==='batch'?reviewHistory():'';
  return `<section class="summary"><p class="overline">Final scores · ${esc(view.packLabel)}</p><h1 id="stage-title" tabindex="-1">${esc(headline)} <span class="finale-mark" aria-hidden="true">✦</span></h1><div class="finale-intro">${mascotArt('jump','final-devil')}<p class="lede">${top.length>1?'Equal points. Unlimited opinions.':'A little intuition. A little nerve. Far too much confidence.'}</p></div><table class="standings"><caption class="fine">Predictions scored. No relationship analysis implied.</caption><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Correct</th><th scope="col">Points</th></tr></thead><tbody>${sorted.map((p,i)=>`<tr><td class="rank">${sorted.findIndex(x=>x.score===p.score)+1}</td><th scope="row">${esc(p.name)}${p.id===view.selfId?' (you)':''}</th><td>${p.hits} / ${p.attempts}</td><td><strong>${p.score}</strong></td></tr>`).join('')}</tbody></table><p class="fine">Everyone started with 100 points. Correct predictions earn your stake; wrong predictions lose it. Negative scores never eliminate anyone.</p>${review}<div class="toolbar">${demo?'<button class="primary" id="demo-to-home">Create a real room</button><button class="secondary" id="try-demo">Play the demo again</button>':view.isHost?'<button class="primary" id="rematch">Play again</button>':'<p class="muted">The host can open a rematch.</p>'}</div></section>`;
}
function locallyExpired(){return phaseEndsAt!==null && performance.now()>=phaseEndsAt;}
function cancelTimer(){clearTimeout(timerHandle);timerHandle=0;}
function updateTimer(){
  const value=$('timer-value');
  if(!value || phaseEndsAt===null){cancelTimer();return;}
  const remaining=Math.max(0,phaseEndsAt-performance.now());
  if(remaining<=0){
    value.hidden=true;$('timer-unit').hidden=true;$('timer-note').hidden=false;
    document.querySelectorAll('input[name=choice],input[name=stake],#lock-choice,#skip-prompt').forEach(control=>control.disabled=true);
    cancelTimer();return;
  }
  value.hidden=false;$('timer-unit').hidden=false;$('timer-note').hidden=true;
  const seconds=Math.ceil(remaining/1000);
  if(view?.flow==='batch'&&['answer','predict'].includes(view.phase)){
    value.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
    $('timer-unit').hidden=true;
  }else value.textContent=String(seconds);
  timerHandle=setTimeout(updateTimer,Math.min(1000,remaining%1000 || 1000));
}
function syncTimer(){cancelTimer();updateTimer();}
function syncPendingControls(){
  const lock=$('lock-choice');
  if(lock){
    lock.disabled=pending||locallyExpired();
    lock.textContent=pending?'Locking…':view?.phase==='predict'?'Lock prediction':'Lock my answer';
  }
  const continueRound=$('continue-round');
  if(continueRound){
    continueRound.disabled=Boolean(pending||view?.self.ready);
    continueRound.textContent=pending&&!view?.self.ready?'Saving…':view?.self.ready?'Waiting for everyone…':view?.roundNumber===view?.totalRounds?'See final scores':'Next round';
  }
  const start=$('start-game');
  if(start){start.disabled=pending;start.textContent=pending?'Starting…':'Start the game';}
  const skip=$('skip-prompt');
  if(skip)skip.disabled=pending||locallyExpired();
  const accept=$('accept-tone');
  if(accept)accept.disabled=pending;
}
function render(focusHeading=false,allowLockFeedback=false) {
  const activeId=document.activeElement?.id;
  displayHeader();$('main').className=view?.role==='display'?'display-mode':'';
  const markup=fatalMessage?`<section class="empty-state"><p class="overline">Let’s get you back in</p><h1 id="stage-title" tabindex="-1">This room is closed.</h1><p>${esc(fatalMessage)}</p><button id="back-home" class="primary">Create or join a room</button></section>`:!view?home():view.phase==='lobby'?lobby():view.flow==='batch'?(['answer','predict'].includes(view.phase)?batchPlay():view.phase==='exposure'?batchExposure():view.phase==='reveal'?batchReveal():summaryScreen()):['answer','predict'].includes(view.phase)?play():view.phase==='reveal'?revealScreen():summaryScreen();
  const changed=markup!==mainMarkup;
  if(changed){
    const hadWaiting=Boolean($('main').querySelector('.waiting'));
    stopMotion();
    $('main').innerHTML=markup;mainMarkup=markup;bind();
    animateHome($('main'));
    if(allowLockFeedback && !focusHeading && !hadWaiting && $('main').querySelector('.waiting'))animateLock($('main'),lastStage);
    $('back-home')?.addEventListener('click',()=>{fatalMessage='';mainMarkup='';render(true);});
  }
  if(focusHeading){window.scrollTo({top:0,left:0,behavior:'instant'});animatePhase($('main'),lastStage);const h=$('stage-title');if(h)requestAnimationFrame(()=>h.focus({preventScroll:true}));}
  else if(activeId)$(activeId)?.focus({preventScroll:true});
  syncTimer();
  syncPendingControls();
}
function captureDraft(){draft.name=$('player-name')?.value || draft.name;draft.code=$('room-code')?.value || draft.code;draft.pack=$('pack')?.value || draft.pack;draft.rounds=Number($('rounds')?.value || draft.rounds);draft.phaseSeconds=Number($('phase-seconds')?.value ?? draft.phaseSeconds);}
function bind() {
  updatePaceHelp();
  $('phase-seconds')?.addEventListener('change',e=>{draft.phaseSeconds=Number(e.target.value);updatePaceHelp();});
  for(const tab of ['create','join'])$(`tab-${tab}`)?.addEventListener('click',()=>{captureDraft();formTab=tab;formMessage='';render();});
  $('entry-form')?.addEventListener('submit',async e=>{
    e.preventDefault();audio.unlock();captureDraft();formMessage='';const button=$('enter-room');button.disabled=true;button.textContent=formTab==='create'?'Creating room…':'Joining room…';
    try {
      if(PREVIEW_ONLY)throw new Error('This is the standalone preview. Try the solo demo, or run the included server for multiplayer.');
      if(formTab==='create')session=await api('/api/rooms',{name:draft.name,pack:draft.pack,rounds:draft.rounds,phaseSeconds:draft.phaseSeconds,flow:'batch'});
      else {
        const code=draft.code.toUpperCase().replace(/[\s-]/g,'');
        if(!/^[A-Z2-9]{6}$/.test(code))throw new Error('Enter the six-character room code.');
        session=await api(`/api/rooms/${code}/join`,{name:draft.name,requestId:randomId()},undefined,true);
      }
      animateNextSnapshot=true;saveSession(session);setRoomUrl(session.code,session.role);connect();
    } catch(error){formMessage=error.message;render();$('form-error')?.focus();$('form-error')?.scrollIntoView({block:'nearest'});}
  });
  $('try-demo')?.addEventListener('click',beginDemo);
  $('demo-to-home')?.addEventListener('click',()=>endSession());
  $('copy-invite')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(shareUrl());flash('Invite link copied.');}catch{prompt('Copy this room link:',shareUrl());}});
  $('accept-tone')?.addEventListener('change',e=>act('accept',{accepted:e.target.checked}));
  $('start-game')?.addEventListener('click',()=>{audio.unlock();act('start');});
  document.querySelectorAll('input[name=choice]').forEach(el=>el.addEventListener('change',()=>{selection=Number(el.value);}));
  document.querySelectorAll('input[name=stake]').forEach(el=>el.addEventListener('change',()=>{stake=Number(el.value);const help=$('stake-help');if(help)help.textContent=`Right: +${stake}. Wrong: −${stake}. No real money.`;const lockHelp=document.querySelector('.lock-bar .fine');if(lockHelp)lockHelp.textContent=`Final when locked: no undo. Right +${stake}, wrong −${stake} points.`;}));
  $('lock-choice')?.addEventListener('click',()=>{if(locallyExpired()){updateTimer();return;}if(selection===null){flash('Choose one of the four options first.');$('choice-0')?.focus();return;}act(view.phase==='answer'?'answer':'predict',{option:selection,stake});});
  $('skip-prompt')?.addEventListener('click',()=>act('skip'));
  $('pause-reveal')?.addEventListener('click',()=>act(view.paused?'resume':'pause',{batchId:view.batchId,revealStepId:view.revealStepId}));
  $('continue-round')?.addEventListener('click',()=>act('continue'));
  $('rematch')?.addEventListener('click',()=>act('rematch'));
  document.querySelectorAll('[data-remove]').forEach(el=>el.addEventListener('click',()=>{if(confirm(`Remove ${playerName(el.dataset.remove)}? An unfinished round will be voided without scoring.`))act('remove',{playerId:el.dataset.remove});}));
}
async function init() {
  render();
  if(PREVIEW_ONLY)status('Standalone preview · Try the solo demo below · Multiplayer needs the included server',true);
  const room=(params.get('room') || '').toUpperCase();const role=params.get('display')==='1'?'display':'player';
  if(/^[A-Z2-9]{6}$/.test(room) && !PREVIEW_ONLY) {
    session=loadSession(room,role);
    if(session)connect();
    else if(role==='display')try{session=await api(`/api/rooms/${room}/display`,{requestId:randomId()},undefined,true);saveSession(session);connect();}catch(error){fatalMessage=error.message;render(true);}
  }
  if(!PREVIEW_ONLY && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(()=>{});
  }
}
init();

// Only announce invalid entry after native validation has exposed it.
document.addEventListener('blur', event => {
  const control=event.target;
  if(control.matches?.('input,select')) {
    if(control.matches(':user-invalid'))control.setAttribute('aria-invalid','true');
    else control.removeAttribute('aria-invalid');
  }
},true);
document.addEventListener('input', event => {
  const control=event.target;
  if(control.hasAttribute?.('aria-invalid') && control.validity.valid)control.removeAttribute('aria-invalid');
});
