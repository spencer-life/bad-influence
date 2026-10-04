import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const base = process.env.BASE_URL || 'http://127.0.0.1:8790';
const out = resolve(process.env.QA_OUT || 'docs/qa-batch-local');
const shots = resolve(out, 'screenshots');
const sessionPrefix=process.env.QA_SESSION_PREFIX||'bad-influence-batch15';
const sessions={a:`${sessionPrefix}-a`,b:`${sessionPrefix}-b`,display:`${sessionPrefix}-display`};
const log = [];
let localServer;
let privateRoomCode;
let audioProbeFile;
const recording = process.env.QA_RECORD ? resolve(process.env.QA_RECORD) : null;
let recordingStarted = false;
mkdirSync(shots, { recursive: true });
if (recording) mkdirSync(dirname(recording), { recursive: true });

function browser(who, ...args) {
  const session = sessions[who];
  try {
    // Center-point clicks miss partly clipped controls unless the element is visible first.
    if (['click', 'check'].includes(args[0]) && args[1]) {
      execFileSync('agent-browser', ['--session', session, 'wait', '--fn',
        "document.getAnimations().every(a=>a.playState!=='running') && (!globalThis.gsap || !gsap.globalTimeline.getChildren(true,true,true).some(a=>a.isActive()))"], {
        encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
      });
      execFileSync('agent-browser', ['--session', session, 'scrollintoview', args[1]], {
        encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    const command = ['--session', session];
    if (args[0] === 'open' && audioProbeFile) command.push('--init-script', audioProbeFile);
    return execFileSync('agent-browser', [...command, ...args], {
      encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`agent-browser ${session} ${args.join(' ')} failed${detail ? `:\n${detail}` : ''}`, { cause: error });
  }
}
function check(condition, message) { assert.ok(condition, message); log.push(`PASS ${message}`); }
function evaluate(who, script) { return browser(who, 'eval', script); }
function jsonEval(who, expression) {
  const value = evaluate(who, `JSON.stringify(${expression})`);
  const parsed = JSON.parse(value);
  return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
}
function waitFor(who, expression, message, timeout = 15_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if (evaluate(who, `Boolean(${expression})`) === 'true') return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
  }
  throw new Error(`Timed out waiting for ${message} (${sessions[who]})`);
}
function saveScreenshot(who, name, full = false) {
  browser(who, 'eval', "document.querySelector('.room-label')?.setAttribute('hidden','')");
  browser(who, 'screenshot', ...(full ? ['--full'] : []), resolve(shots, name));
}
function checkStructure(who, label) {
  const duplicates = jsonEval(who, `(() => {const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)})()`);
  check(duplicates.length === 0, `${label} has unique DOM ids${duplicates.length ? ` (${duplicates.join(', ')})` : ''}`);
}
function checkMascot(who, label, selector = 'main') {
  waitFor(who, `(() => {const root=document.querySelector(${JSON.stringify(selector)});const images=[...(root?.querySelectorAll('.mascot-art img')||[])];return images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0)})()`, `${label} mascot artwork to load`);
  const images = jsonEval(who, `(() => {const root=document.querySelector(${JSON.stringify(selector)});return [...(root?.querySelectorAll('.mascot-art')||[])].flatMap(w=>[...w.querySelectorAll('img')].map(i=>({src:new URL(i.getAttribute('src'),location.href).pathname,alt:i.getAttribute('alt'),hidden:w.getAttribute('aria-hidden')==='true',loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth})))})()`);
  check(images.length > 0 && images.every(i => /^\/assets\/devil-(stand|jump|peek)\.webp$/.test(i.src) && i.loaded && i.width > 0 && i.alt === '' && i.hidden), `${label} mascot artwork is local, loaded, and decorative`);
  checkStructure(who, label);
}
function scoreRows(who) { return jsonEval(who, `[...document.querySelectorAll('tbody tr')].map(row=>row.innerText.trim())`); }

try {
  if (!process.env.BASE_URL) {
    localServer = spawn(process.execPath, ['server.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: '8790' }, stdio: 'ignore' });
    const until = Date.now() + 10_000; let ready = false;
    while (Date.now() < until && !ready) {
      if (localServer.exitCode !== null) throw new Error(`Local server exited with ${localServer.exitCode}`);
      try { ready = (await fetch(base)).ok; } catch {}
      if (!ready) await new Promise(resolve => setTimeout(resolve, 150));
    }
    assert.ok(ready, `Local server did not become available at ${base}`);
  }
  const audioProbe = `(() => {try{if(!sessionStorage.getItem('__qaAudioPrefsReset')){localStorage.removeItem('bad-influence:audio:music');localStorage.removeItem('bad-influence:audio:effects');sessionStorage.setItem('__qaAudioPrefsReset','1')}}catch{};const p=globalThis.__qaAudio={contexts:0,oscillators:0,started:0,buses:[]};const Native=globalThis.AudioContext;if(Native)globalThis.AudioContext=new Proxy(Native,{construct(target,args){p.contexts++;const c=Reflect.construct(target,args,target);const gain=c.createGain.bind(c);c.createGain=()=>{const g=gain(),connect=g.connect.bind(g);g.connect=d=>{if(d===c.destination&&!p.buses.includes(g))p.buses.push(g);return connect(d)};return g};const osc=c.createOscillator.bind(c);c.createOscillator=()=>{p.oscillators++;const o=osc(),start=o.start.bind(o);o.start=(...t)=>{p.started++;return start(...t)};return o};return c}})})()`;
  audioProbeFile = resolve('/tmp', `bad-influence-audio-probe-${process.pid}.js`);
  writeFileSync(audioProbeFile, audioProbe);
  browser('a', 'open', base); browser('a', 'wait', '#entry-form'); browser('a', 'set', 'viewport', '1440', '900');
  browser('a', 'set', 'media', 'light', 'reduced-motion');
  browser('a', 'eval', "localStorage.removeItem('bad-influence:audio:music');localStorage.removeItem('bad-influence:audio:effects')");
  browser('a', 'reload'); browser('a', 'wait', '#entry-form');
  if (recording) { browser('a', 'record', 'start', recording); recordingStarted = true; }
  checkMascot('a', 'home'); checkMascot('a', 'wordmark logo', '#brand-home');
  const initial = jsonEval('a', `({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,rounds:document.querySelector('#rounds').value,phaseSeconds:document.querySelector('#phase-seconds').value})`);
  check(initial.reduced, 'fresh home honors reduced-motion preference before interaction');
  check(initial.rounds === '5' && initial.phaseSeconds === '0', 'new room defaults to five questions and untimed phases');
  checkStructure('a', 'fresh home');
  check(jsonEval('a', `document.querySelector('#pace-help').hidden`), 'untimed setup hides irrelevant clock instructions');
  browser('a','select','#phase-seconds','30');
  check(jsonEval('a', `!document.querySelector('#pace-help').hidden&&document.querySelector('#pace-help').innerText.includes('2:30')`), '30-second pace shows the correct pooled batch budget');
  browser('a','select','#phase-seconds','60');
  check(jsonEval('a', `document.querySelector('#pace-help').innerText.includes('5:00')`), '60-second pace updates its instructions without a page replacement');
  browser('a','select','#phase-seconds','0');
  check(jsonEval('a', `document.querySelector('#pace-help').hidden&&document.querySelector('#music-toggle span').innerText==='Ready'&&document.querySelector('#audio-state').hidden&&document.querySelector('#enable-audio').innerText==='Enable sound'`), 'locked audio shows saved Ready preferences and one Enable sound action');

  check(jsonEval('a', `document.querySelector('#music-toggle').getAttribute('aria-pressed')==='true'&&document.querySelector('#effects-toggle').getAttribute('aria-pressed')==='true'`), 'fresh isolated session starts with independent audio preferences enabled');
  browser('a', 'click', '#music-toggle');
  let sound = jsonEval('a', `({music:document.querySelector('#music-toggle').getAttribute('aria-pressed'),effects:document.querySelector('#effects-toggle').getAttribute('aria-pressed'),contexts:__qaAudio.contexts})`);
  check(sound.music === 'false' && sound.effects === 'true' && sound.contexts === 0, 'muting music leaves effects enabled without creating audio before explicit consent');
  browser('a', 'click', '#enable-audio');
  check(jsonEval('a', `__qaAudio.contexts>0&&!document.querySelector('#enable-audio').getClientRects().length`), 'explicit Enable audio gesture creates the real audio context');
  browser('a', 'reload'); browser('a', 'wait', '#entry-form');
  sound = jsonEval('a', `({music:document.querySelector('#music-toggle').getAttribute('aria-pressed'),effects:document.querySelector('#effects-toggle').getAttribute('aria-pressed')})`);
  check(sound.music === 'false' && sound.effects === 'true', 'independent audio preferences persist through refresh');
  browser('a', 'set', 'viewport', '320', '800');
  const homeMobile = jsonEval('a', `({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);
  saveScreenshot('a', 'home-320px.png', true);
  check(homeMobile.width === 320 && homeMobile.scrollWidth <= 320, `320px home has no horizontal overflow (${JSON.stringify(homeMobile)})`);
  browser('a', 'set', 'viewport', '1440', '900'); saveScreenshot('a', 'home-desktop.png', true);

  browser('a', 'fill', '#player-name', 'Avery'); browser('a', 'select', '#pack', 'mild'); browser('a', 'click', '#enter-room');
  waitFor('a', `document.querySelector('#start-game')`, 'host lobby');
  const code = jsonEval('a', `document.querySelector('.join-code').textContent.trim()`); privateRoomCode=code; assert.match(code, /^[A-Z2-9]{6}$/);
  browser('b', 'open', base); browser('b', 'set', 'viewport', '1440', '900'); browser('b', 'wait', '#tab-join'); browser('b', 'click', '#tab-join');
  browser('b', 'fill', '#player-name', 'Blair'); browser('b', 'fill', '#room-code', code); browser('b', 'click', '#enter-room');
  waitFor('b', `document.querySelector('#accept-tone')`, 'guest lobby'); checkMascot('a', 'host lobby'); checkMascot('b', 'guest lobby');
  browser('a', 'reload'); browser('b', 'reload'); waitFor('a', `document.querySelector('#start-game')`, 'host seat restored'); waitFor('b', `document.querySelector('#accept-tone')`, 'guest seat restored');
  check(jsonEval('a', `document.querySelectorAll('.person').length`) === 2, 'refresh preserves both independent player seats');
  browser('a', 'check', '#accept-tone'); browser('b', 'check', '#accept-tone'); waitFor('a', `document.querySelectorAll('.person')[1]?.innerText.includes('Ready')`, 'both players accept');
  browser('a', 'click', '#start-game'); waitFor('a', `document.querySelector('#lock-choice')`, 'host answer screen'); waitFor('b', `document.querySelector('#lock-choice')`, 'guest answer screen');
  checkMascot('a', 'host answer screen'); checkMascot('b', 'guest answer screen');
  browser('a', 'set', 'viewport', '320', '800');
  const answerMobile = jsonEval('a', `({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);
  check(answerMobile.width === 320 && answerMobile.scrollWidth <= 320, `320px answer screen has no horizontal overflow (${JSON.stringify(answerMobile)})`);
  browser('a', 'set', 'viewport', '1440', '900'); browser('a', 'focus', '#choice-0'); browser('a', 'press', 'ArrowDown');
  check(jsonEval('a', `document.querySelector('input[name=choice]:checked')?.value`) === '1', 'native answer radios respond to ArrowDown');
  const questionsA = [jsonEval('a', `document.querySelector('#stage-title').innerText.trim()`)];
  const opts = [jsonEval('a', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`)];
  browser('a', 'click', '#choice-0');
  const beforeEffect = jsonEval('a', `__qaAudio.started`); browser('a', 'click', '#lock-choice');
  waitFor('a', `document.querySelector('#lock-choice')&&document.querySelector('#stage-title').innerText.trim()!==${JSON.stringify(questionsA[0])}`, 'Avery moves to question two');
  const afterEffect = jsonEval('a', `__qaAudio.started`);
  check(afterEffect > beforeEffect, 'locking an answer starts an effect sound while music is muted');
  const displayOpen = async () => {
    browser('display', 'open', `${base}/?room=${code}&display=1`); browser('display', 'set', 'viewport', '1440', '900');
    waitFor('display', `document.querySelector('.display-label')`, 'read-only display');
  };
  await displayOpen(); checkMascot('display', 'read-only display question');
  function privateDisplay(label, expectedScores = { Avery: 100, Blair: 100 }, revealPublished = false) {
    const v = jsonEval('display', `({lock:!!document.querySelector('#lock-choice'),skip:!!document.querySelector('#skip-prompt'),own:!!document.querySelector('.own-answer'),enabled:[...document.querySelectorAll('input[name=choice]')].some(x=>!x.disabled),spot:!!document.querySelector('.spotlight-result'),review:!!document.querySelector('.review-all'),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText),text:document.querySelector('main').innerText})`);
    check(!v.lock&&!v.skip&&!v.own&&!v.enabled&&v.spot===revealPublished&&!v.review, `${label}: read-only display has no answer, prediction, or unpublished reveal controls`);
    if (!revealPublished) check(!/Avery chose|Blair chose|Your answer:|Predicted .* would/i.test(v.text), `${label}: read-only display omits private choices`);
    else check(!/Your answer:/i.test(v.text), `${label}: published display omits private-answer labels`);
    check(v.scores.some(x=>/Avery/.test(x)&&x.includes(String(expectedScores.Avery)))&&v.scores.some(x=>/Blair/.test(x)&&x.includes(String(expectedScores.Blair))), `${label}: display scores match published verdicts only`);
  }
  privateDisplay('first answer locked');
  browser('a', 'click', '#music-toggle');
  sound = jsonEval('a', `({music:document.querySelector('#music-toggle').getAttribute('aria-pressed'),effects:document.querySelector('#effects-toggle').getAttribute('aria-pressed')})`);
  check(sound.music === 'true' && sound.effects === 'true', 'music preference can be restored independently of effects');
  waitFor('a', `__qaAudio.started>${afterEffect}`, 'music oscillator during answer phase', 3000);
  browser('a', 'click', '#effects-toggle'); sound = jsonEval('a', `({music:document.querySelector('#music-toggle').getAttribute('aria-pressed'),effects:document.querySelector('#effects-toggle').getAttribute('aria-pressed')})`);
  check(sound.music === 'true' && sound.effects === 'false', 'effects can be muted while music stays enabled'); browser('a', 'click', '#effects-toggle');
  const soundB=jsonEval('b',`({music:document.querySelector('#music-toggle').getAttribute('aria-pressed'),effects:document.querySelector('#effects-toggle').getAttribute('aria-pressed')})`);
  check(soundB.music==='true'&&soundB.effects==='true','Avery’s device audio changes do not affect Blair’s independent preferences');

  for (let i = 1; i < 5; i++) {
    waitFor('a', `document.querySelector('#lock-choice')&&document.querySelector('#stage-title').innerText.trim()!==${JSON.stringify(questionsA.at(-1))}`, `Avery answer cursor ${i+1}`);
    check(jsonEval('a', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Avery answer progress counts ${i} completed cards`);
    questionsA.push(jsonEval('a', `document.querySelector('#stage-title').innerText.trim()`)); opts.push(jsonEval('a', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`));
    browser('a', 'click', '#choice-0'); browser('a', 'click', '#lock-choice');
  }
  waitFor('a', `document.querySelector('.batch-waiting')`, 'Avery seals all answers');
  const answerWaiting = jsonEval('a', `({progress:document.querySelector('.batch-progress')?.innerText,lock:!!document.querySelector('#lock-choice'),scores:[...document.querySelectorAll('.mini-player .number')].map(x=>x.innerText)})`);
  const blairWaiting = jsonEval('b', `({question:document.querySelector('#stage-title')?.innerText.trim(),progress:document.querySelector('.batch-progress')?.innerText})`);
  check(answerWaiting.progress.includes('answers')&&answerWaiting.progress.includes('5 / 5')&&!answerWaiting.lock&&answerWaiting.scores.every(x=>x.includes('100'))&&blairWaiting.question===questionsA[0]&&blairWaiting.progress.includes('0 / 5'), 'Avery finishes all answers while Blair remains on the first question');
  privateDisplay('Avery completed answers before Blair');
  const questionsB = []; const optsB = [];
  for (let i=0;i<5;i++) {
    waitFor('b', `document.querySelector('#lock-choice')`, `Blair answer ${i+1}`);
    check(jsonEval('b', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Blair answer progress counts ${i} completed cards`);
    questionsB.push(jsonEval('b', `document.querySelector('#stage-title').innerText.trim()`)); optsB.push(jsonEval('b', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`));
    if(i===0){browser('b','focus','#choice-0');browser('b','press','ArrowDown');check(jsonEval('b',`document.querySelector('input[name=choice]:checked')?.value`)==='1','Blair answer radios respond to ArrowDown');}
    browser('b','click','#choice-2');browser('b','click','#lock-choice');
  }
  check(JSON.stringify(questionsA)===JSON.stringify(questionsB)&&new Set(questionsA).size===5,'independent answer cursors see the same five unique questions in order');
  check(JSON.stringify(opts)===JSON.stringify(optsB),'both players receive the same answer options on each card');
  waitFor('a',`document.querySelector('.batch-progress')?.innerText.includes('predictions')`,'prediction phase after all answers');
  waitFor('b',`document.querySelector('.batch-progress')?.innerText.includes('predictions')`,'guest prediction phase'); privateDisplay('prediction phase before first guess');
  check(scoreRows('a').length===0,'no standings are published before reveal');

  const predictionsA=[]; const predictionsB=[];
  for(let i=0;i<5;i++){
    waitFor('a',`document.querySelector('#lock-choice')`,`Avery prediction ${i+1}`);
    check(jsonEval('a', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Avery prediction progress counts ${i} completed cards`);
    predictionsA.push(jsonEval('a',`document.querySelector('#stage-title').innerText.trim()`));
    browser('a','click','#choice-2');browser('a','click','#stake-25');browser('a','click','#lock-choice');
  }
  waitFor('a',`document.querySelector('.batch-waiting')`,'Avery seals predictions');
  const sealed=jsonEval('a',`({progress:document.querySelector('.batch-progress')?.innerText,lock:!!document.querySelector('#lock-choice'),spot:!!document.querySelector('.spotlight-result'),scores:[...document.querySelectorAll('.mini-player .number')].map(x=>x.innerText)})`);
  check(sealed.progress.includes('5 / 5')&&!sealed.lock&&!sealed.spot&&sealed.scores.every(x=>x.includes('100')),'Avery sees no result or score change while Blair is still predicting'); privateDisplay('Avery predictions sealed before Blair');
  for(let i=0;i<5;i++){
    waitFor('b',`document.querySelector('#lock-choice')`,`Blair prediction ${i+1}`);
    check(jsonEval('b', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Blair prediction progress counts ${i} completed cards`);
    predictionsB.push(jsonEval('b',`document.querySelector('#stage-title').innerText.trim()`));
    browser('b','click','#choice-1');browser('b','click','#stake-25');browser('b','click','#lock-choice');
  }
  check(JSON.stringify(predictionsA)===JSON.stringify(predictionsB)&&JSON.stringify(predictionsA)===JSON.stringify(questionsA),'both prediction cursors cover the same five questions in order');
  waitFor('a',`document.querySelector('.exposure-curtain')`,'exposure phase',15_000);waitFor('b',`document.querySelector('.exposure-curtain')`,'exposure phase on Blair',15_000); privateDisplay('exposure before first verdict');
  browser('a','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'pause exposure');
  const pausedExposureSeconds=jsonEval('a',`Number(document.querySelector('#timer-value')?.innerText)`);
  browser('a','set','viewport','1440','900');saveScreenshot('a','exposure-paused-desktop.png');checkStructure('a','paused exposure');
  waitFor('b',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'paused state shared to Blair');browser('b','click','#pause-reveal');
  waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Pause')`,'Blair resumes exposure');
  const exposureResumedAt=Date.now();
  waitFor('a',`document.querySelector('.batch-reveal')`,'exposure completes automatically',7_000);
  const exposureElapsed=Date.now()-exposureResumedAt;
  check(pausedExposureSeconds>0&&exposureElapsed>=Math.max(0,(pausedExposureSeconds-2)*1000)&&exposureElapsed<pausedExposureSeconds*1000+3000,`exposure advances after its paused server time resumes (${exposureElapsed}ms, ${pausedExposureSeconds}s remained)`);

  waitFor('a',`document.querySelector('.batch-reveal')`,'first automatic verdict',15_000);waitFor('b',`document.querySelector('.batch-reveal')`,'first verdict for Blair',15_000);
  let first=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),question:document.querySelector('.reveal-question')?.innerText.trim(),player:document.querySelector('.spotlight-player strong')?.innerText.trim(),delta:document.querySelector('.delta')?.innerText.trim(),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
  check(first.step.startsWith('1 of 2')&&first.question===questionsA[0]&&first.player.includes('Avery')&&first.delta==='+25 pts','first automatic spotlight publishes Avery’s correct +25 prediction');
  check(first.scores.some(x=>/Avery/.test(x)&&/125 pts/.test(x))&&first.scores.some(x=>/Blair/.test(x)&&/100 pts/.test(x)),'first verdict changes only Avery’s score');
  privateDisplay('first verdict', { Avery: 125, Blair: 100 }, true);
  browser('a','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'pause first verdict');
  const paused=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),timer:Number(document.querySelector('#timer-value')?.innerText),question:document.querySelector('.reveal-question')?.innerText.trim()})`);
  browser('a','set','viewport','1440','900');saveScreenshot('a','reveal-paused-desktop.png');
  browser('a','set','viewport','390','844');const mobileReveal=jsonEval('a',`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);saveScreenshot('a','reveal-paused-390px.png',true);
  check(mobileReveal.width===390&&mobileReveal.scrollWidth<=390,`390px paused reveal has no horizontal overflow (${JSON.stringify(mobileReveal)})`);
  evaluate('a','window.scrollTo(0,0)');
  const playbackVisible=`(() => {const r=document.querySelector('#pause-reveal').getBoundingClientRect();const t=document.querySelector('.phase-timer').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&t.top>=0&&t.bottom<=innerHeight})()`;
  check(jsonEval('a',playbackVisible),'mobile pause and countdown are visible before scrolling');
  evaluate('a','window.scrollTo(0,450)');
  check(jsonEval('a',playbackVisible),'mobile pause and countdown remain visible while reading lower content');
  browser('a','set','viewport','320','800');evaluate('a','window.scrollTo(0,0)');
  check(jsonEval('a',`document.documentElement.scrollWidth<=320`),'320px compact reveal has no horizontal overflow');
  check(jsonEval('a',playbackVisible),'320px pause and countdown remain visible');
  evaluate('a','window.scrollTo(0,0)');checkStructure('a','paused reveal');browser('a','set','viewport','1440','900');

  browser('b','reload');waitFor('b',`document.querySelector('.batch-reveal')&&document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'Blair restores paused verdict');
  const restored=jsonEval('b',`({step:document.querySelector('.reveal-step')?.innerText.trim(),timer:Number(document.querySelector('#timer-value')?.innerText),question:document.querySelector('.reveal-question')?.innerText.trim()})`);
  check(restored.step===paused.step&&restored.question===paused.question&&restored.timer<=paused.timer&&restored.timer>0,'Blair refresh restores the same paused beat without resetting the deadline');
  const beatResumedAt=Date.now();browser('b','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Pause')`,'Blair resumes first verdict');
  waitFor('a',`document.querySelector('.reveal-step')?.innerText.trim().startsWith('2 of 2')`,'first result deadline expires automatically',12_000);
  const beatElapsed=Date.now()-beatResumedAt;
  check(paused.timer>0&&beatElapsed>=Math.max(0,(paused.timer-2)*1000)&&beatElapsed<paused.timer*1000+3000,`spotlight advances on its resumed server deadline (${beatElapsed}ms, ${paused.timer}s remained)`);

  const second=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),question:document.querySelector('.reveal-question')?.innerText.trim(),player:document.querySelector('.spotlight-player strong')?.innerText.trim(),delta:document.querySelector('.delta')?.innerText.trim(),guess:document.querySelector('.guess-versus div:first-child strong')?.innerText.trim(),actual:document.querySelector('.guess-versus div:last-child strong')?.innerText.trim(),prior:document.querySelectorAll('.revealed-so-far p').length,scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
  check(second.step.startsWith('2 of 2')&&second.question===questionsA[0]&&second.player.includes('Blair')&&second.delta==='−25 pts'&&second.guess===opts[0][1]&&second.actual===opts[0][0]&&second.prior===2,'second automatic spotlight publishes Blair’s current incorrect prediction only');
  check(second.scores.some(x=>/Avery/.test(x)&&/125 pts/.test(x))&&second.scores.some(x=>/Blair/.test(x)&&/75 pts/.test(x)),'second verdict changes only Blair’s score by −25');
  log.push('Verdict 2/10: Blair incorrect −25.');
  let score={Avery:125,Blair:75};
  for(let index=2;index<10;index++){
    if(index>1){const q=questionsA[Math.floor(index/2)],beat=`${index%2+1} of 2`;
      waitFor('a',`document.querySelector('.batch-reveal')&&document.querySelector('.reveal-question')?.innerText.trim()===${JSON.stringify(q)}&&document.querySelector('.reveal-step')?.innerText.trim().startsWith(${JSON.stringify(beat)})`,`automatic verdict ${index+1}`,15_000);}
    const v=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),question:document.querySelector('.reveal-question')?.innerText.trim(),player:document.querySelector('.spotlight-player strong')?.innerText.trim(),delta:document.querySelector('.delta')?.innerText.trim(),guess:document.querySelector('.guess-versus div:first-child strong')?.innerText.trim(),actual:document.querySelector('.guess-versus div:last-child strong')?.innerText.trim(),prior:document.querySelectorAll('.revealed-so-far p').length,continue:!!document.querySelector('#continue-round'),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
    const q=Math.floor(index/2),predictor=index%2?'Blair':'Avery',delta=index%2?'−25 pts':'+25 pts',guess=index%2?opts[q][1]:opts[q][2],actual=index%2?opts[q][0]:opts[q][2];
    check(v.step.startsWith(`${index%2+1} of 2`)&&v.question===questionsA[q]&&v.player.includes(predictor),`verdict ${index+1} serializes the expected predictor on the matching question`);
    check(v.delta===delta&&v.guess===guess&&v.actual===actual&&v.prior===(index%2?2:0),`verdict ${index+1} publishes only the current result and earlier verdict for its card`);
    check(!v.continue,`verdict ${index+1} progresses automatically without a Continue click`);
    score[predictor]+=index%2?-25:25;
    const rows=v.scores.map(s=>({name:s.includes('Avery')?'Avery':'Blair',points:Number(s.match(/(-?\d+) pts/)?.[1])}));
    check(rows.some(x=>x.name===predictor&&x.points===score[predictor])&&rows.some(x=>x.name!==predictor&&x.points===score[x.name]),`verdict ${index+1} applies exactly one ${predictor} score change`);
    if(index===0)checkMascot('a','first automatic spotlight');log.push(`Verdict ${index+1}/10: ${predictor} ${index%2?'incorrect −25':'correct +25'}.`);
  }
  waitFor('a',`document.querySelector('.standings tbody tr')`,'Avery final standings',15_000);waitFor('b',`document.querySelector('.standings tbody tr')`,'Blair final standings',15_000);
  checkMascot('a','final screen on Avery');checkMascot('b','final screen on Blair');const finalA=scoreRows('a'),finalB=scoreRows('b');
  check(JSON.stringify(finalA.map(s=>s.replaceAll(' (you)','')))===JSON.stringify(finalB.map(s=>s.replaceAll(' (you)',''))),'final standings agree across independent sessions');
  check(finalA.some(s=>/Avery/.test(s)&&/5 \/ 5/.test(s)&&/225/.test(s)),'Avery finishes 5/5 at 225 points');
  check(finalA.some(s=>/Blair/.test(s)&&/0 \/ 5/.test(s)&&/-25/.test(s)),'Blair finishes 0/5 at -25 points');saveScreenshot('a','final-scores.png');
  for(const who of ['a','b','display']){const errors=browser(who,'errors'),console=browser(who,'console');check(!/Uncaught|Error:|failed/i.test(errors),`${sessions[who]} has no uncaught page errors`);check(!/Uncaught|Error:|Failed to fetch|net::ERR/i.test(console),`${sessions[who]} has no console errors or failed requests`);}
  const report=['# Batch browser verification','',`Target: <${base}>`,`Date: ${new Date().toISOString()}`,'Tool: agent-browser CLI, three independent named browser sessions.',...(recording?[`Gameplay recording: \`${recording}\`.`]:[]),`Tested code state: current working tree at execution time. Target type: ${process.env.QA_TARGET_LABEL||process.env.TARGET_KIND||base}.`,'','## Result','',...log.map(x=>`- ${x}`),'','Screenshots: `screenshots/` (home at desktop and 320px, paused exposure, paused reveal at desktop and 390px, and final scores).','','No room code, session credentials, private storage values, or private answer state are included in this report.','','## Limits','',...(process.env.BASE_URL?[]:['- This verifies the single-process in-memory Node server over loopback; it does not verify Cloudflare, deployed hosting, network access, or restart persistence.']),'- Browser console/error checks cover these three sessions and this five-question, two-player batch.','- Audio checks confirm AudioContext and oscillator creation and independent controls; they do not assess human-perceived sound quality.',''].join('\n');
  writeFileSync(resolve(out,'browser-game.md'),report);console.log(report);
} catch(error) {
  const failure=String(error.stack||error).replace(privateRoomCode||'\u0000','[redacted room code]');
  const report=['# Batch browser verification','',`Target: <${base}>`,`Date: ${new Date().toISOString()}`,'Result: FAIL','','Checks reached:',...log.map(x=>`- ${x}`),'','Failure:','```',failure,'```','','No room code, session credentials, or private storage values are recorded.',''].join('\n');
  writeFileSync(resolve(out,'browser-game.md'),report);console.error(report);process.exitCode=1;
} finally {
  if(recordingStarted){try{browser('a','record','stop');}catch{}}
  for(const session of Object.values(sessions)){try{execFileSync('agent-browser',['--session',session,'close'],{stdio:'ignore',timeout:10_000});}catch{}}
  if(localServer&&localServer.exitCode===null)localServer.kill('SIGTERM');
  if(audioProbeFile){try{unlinkSync(audioProbeFile);}catch{}}
}
