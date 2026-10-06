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
function captureFlow(who, name) {
  if (!process.env.QA_CAPTURE_FLOW) return;
  browser(who, 'wait', '--fn', "!globalThis.gsap || !gsap.globalTimeline.getChildren(true,true,true).some(a=>a.isActive())");
  const viewport=jsonEval(who, '({width:innerWidth,height:innerHeight})');
  // Capture the real lobby layout without persisting its room code in evidence.
  evaluate(who, "(() => {const el=document.querySelector('.join-code');if(el){el.dataset.qaCode=el.textContent;el.textContent='ABC234'}})()");
  for (const [width,height] of [[1440,900],[320,800]]) {
    browser(who, 'set', 'viewport', String(width), String(height));
    evaluate(who, 'window.scrollTo(0,0)');
    saveScreenshot(who, `${name}-${width}px.png`, true);
  }
  evaluate(who, "(() => {const el=document.querySelector('.join-code');if(el?.dataset.qaCode){el.textContent=el.dataset.qaCode;delete el.dataset.qaCode}})()");
  browser(who, 'set', 'viewport', String(viewport.width), String(viewport.height));
  evaluate(who, 'window.scrollTo(0,0)');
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
function armBatchMotionProbe(who) {
  evaluate(who, `(() => {
    if (window.__batchMotionQA) return;
    const gsap = globalThis.gsap;
    if (!gsap || typeof gsap.timeline !== 'function') throw new Error('local GSAP engine is unavailable');
    window.__batchMotionQA = { marker: 'setup', timelines: [] };
    const originalTimeline = gsap.timeline.bind(gsap);
    gsap.timeline = function(vars) {
      const record = { marker: window.__batchMotionQA.marker, tweens: [], labels: {}, repeat: 0, duration: 0, totalDuration: 0, timeline: null, completionCleanup: null };
      const originalOnComplete = vars?.onComplete;
      const timelineVars = ['exposure-entry', 'first-verdict', 'second-verdict'].includes(record.marker) && typeof originalOnComplete === 'function'
        ? { ...vars, onComplete: function(...args) {
            const panel = document.querySelector('.exposure-curtain, .batch-reveal');
            const lines = [...document.querySelectorAll('.exposure-line')];
            const truth = document.querySelector('.guess-versus > div:last-child');
            const mascots = [...(panel?.querySelectorAll('.mascot-art') || [])];
            originalOnComplete.apply(this, args);
            record.completionCleanup = {
              panelWasPresent: !!panel,
              panelOpacity: panel?.style.opacity || '',
              panelTransform: panel?.style.transform || '',
              truth: truth ? {
                connectedAfterComplete: truth.isConnected,
                opacity: truth.style.opacity,
                transform: truth.style.transform,
                clipPath: truth.style.clipPath,
              } : null,
              mascots: mascots.map(node => ({
                connectedAfterComplete: node.isConnected,
                opacity: node.style.opacity,
                transform: node.style.transform,
                clipPath: node.style.clipPath,
              })),
              lines: lines.map(line => ({
                connectedAfterComplete: line.isConnected,
                opacity: line.style.opacity || '',
                transform: line.style.transform || '',
                clipPath: line.style.clipPath || '',
              })),
            };
          } }
        : vars;
      const timeline = originalTimeline(timelineVars);
      record.repeat = timeline.repeat();
      record.timeline = timeline;
      window.__batchMotionQA.timelines.push(record);
      for (const name of ['from', 'fromTo', 'to', 'set']) {
        const original = timeline[name];
        timeline[name] = function(...args) {
          const target = args[0];
          const targetName = (node, index = 0) => {
            if (!node) return undefined;
            if (node.id) return node.id;
            if (typeof node.className === 'string' && node.className) return node.className;
            const parent = node.closest?.('.guess-versus');
            if (parent) return 'guess-versus-child-' + ([...parent.children].indexOf(node) + 1);
            return node.tagName?.toLowerCase();
          };
          const targets = typeof target === 'string' ? [target]
            : target && typeof target.length === 'number' && !target.nodeType ? [...target].map(targetName)
            : [targetName(target)];
          const vars = name === 'fromTo' ? args[2] : args[1];
          const position = name === 'fromTo' ? args[3] : args[2];
          record.tweens.push({ method: name, targets, vars: vars ? { ...vars } : {}, position: position ?? null });
          const result = original.apply(this, args);
          record.labels = { ...timeline.labels };
          record.repeat = timeline.repeat();
          record.duration = timeline.duration();
          record.totalDuration = timeline.totalDuration();
          return result;
        };
      }
      return timeline;
    };
  })()`);
}
function setBatchMotionMarker(who, marker) {
  evaluate(who, `window.__batchMotionQA && (window.__batchMotionQA.marker = ${JSON.stringify(marker)})`);
}
function batchMotionCalls(who, marker) {
  return jsonEval(who, `window.__batchMotionQA?.timelines.filter(item => item.marker === ${JSON.stringify(marker)}).flatMap(item => item.tweens) || []`);
}
function batchMotionTimelines(who, marker) {
  return jsonEval(who, `window.__batchMotionQA?.timelines.filter(item => item.marker === ${JSON.stringify(marker)}).map(item => {const labels=item.labels;const tweens=item.tweens.map(tween=>{let startTime=typeof tween.position==='number'?tween.position:null;if(typeof tween.position==='string'){const match=tween.position.match(/^([\\w-]+)(?:([+-]=)([\\d.]+))?$/);if(match&&Number.isFinite(labels[match[1]])){const offset=Number(match[3]||0);startTime=labels[match[1]]+(match[2]==='+='?offset:match[2]==='-='?-offset:0)}}return {...tween,startTime}});return {tweens,repeat:item.repeat,duration:item.totalDuration}}) || []`);
}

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
  if (recording) { browser('a', 'record', 'start', recording, '--fps', '60', '--contact-sheet'); recordingStarted = true; }
  checkMascot('a', 'home'); checkMascot('a', 'wordmark logo', '#brand-home');
  const initial = jsonEval('a', `({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,rounds:document.querySelector('#rounds').value,phaseSeconds:document.querySelector('#phase-seconds').value})`);
  check(initial.reduced, 'fresh home honors reduced-motion preference before interaction');
  check(initial.rounds === '5' && initial.phaseSeconds === '0', 'new room defaults to five questions and untimed phases');
  checkStructure('a', 'fresh home');
  const soundGroup = jsonEval('a', `(() => {const group=document.querySelector('.audio-controls');const hint=group?.querySelector('#sound-hint');return {role:group?.getAttribute('role'),label:group?.getAttribute('aria-label'),hint:hint?.innerText.trim()||'',hintVisible:!!hint&&!!hint.getClientRects().length,hintRole:hint?.getAttribute('role')}})()`);
  check(soundGroup.role === 'group' && /sound/i.test(soundGroup.label || ''), `sound controls expose a named group (${JSON.stringify(soundGroup)})`);
  check(soundGroup.hintVisible && soundGroup.hintRole === 'status' && /optional/i.test(soundGroup.hint) && /ready/i.test(soundGroup.hint), `visible sound guidance explains that audio is optional and ready (${JSON.stringify(soundGroup)})`);
  check(jsonEval('a', `document.querySelector('#pace-help').hidden`), 'untimed setup hides irrelevant clock instructions');
  browser('a','select','#phase-seconds','30');
  check(jsonEval('a', `!document.querySelector('#pace-help').hidden&&document.querySelector('#pace-help').innerText.includes('2:30')`), '30-second pace shows the correct pooled batch budget');
  browser('a','select','#phase-seconds','60');
  check(jsonEval('a', `document.querySelector('#pace-help').innerText.includes('5:00')`), '60-second pace updates its instructions without a page replacement');
  browser('a','select','#phase-seconds','0');
  check(jsonEval('a', `document.querySelector('#pace-help').hidden&&document.querySelector('#music-toggle span').innerText==='Ready'&&!document.querySelector('#sound-hint').hidden&&/optional/i.test(document.querySelector('#sound-hint').innerText)&&/ready/i.test(document.querySelector('#sound-hint').innerText)&&document.querySelector('#enable-audio').innerText==='Enable sound'`), 'locked audio shows visible optional/Ready guidance and one Enable sound action');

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
  const homeMobile = jsonEval('a', `(() => {const form=document.querySelector('#entry-form').getBoundingClientRect();const name=document.querySelector('#player-name').getBoundingClientRect();const submit=document.querySelector('#enter-room').getBoundingClientRect();return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,formTop:form.top,nameBottom:name.bottom,submitBottom:submit.bottom}})()`);
  saveScreenshot('a', 'home-320px.png', true);
  check(homeMobile.width === 320 && homeMobile.scrollWidth <= 320, `320px home has no horizontal overflow (${JSON.stringify(homeMobile)})`);
  check(homeMobile.formTop < homeMobile.height && homeMobile.nameBottom <= homeMobile.height, `320px entry form and name field begin within the first fold (${JSON.stringify(homeMobile)})`);
  evaluate('a','window.scrollTo(0,0)');
  browser('a', 'set', 'viewport', '320', '600');
  const shortHome = jsonEval('a', `({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,submitBottom:document.querySelector('#enter-room').getBoundingClientRect().bottom})`);
  check(shortHome.width === 320 && shortHome.scrollWidth <= 320, `short 320px entry view has no horizontal overflow (${JSON.stringify(shortHome)})`);
  browser('a','scrollintoview','#enter-room');
  check(jsonEval('a',`(() => {const r=document.querySelector('#enter-room').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()`),'primary entry action remains reachable by ordinary scrolling on the short mobile view');
  evaluate('a','window.scrollTo(0,0)');
  browser('a', 'set', 'viewport', '390', '844');
  const home390 = jsonEval('a', `(() => {const form=document.querySelector('#entry-form').getBoundingClientRect();const name=document.querySelector('#player-name').getBoundingClientRect();const submit=document.querySelector('#enter-room').getBoundingClientRect();return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,formTop:form.top,nameBottom:name.bottom,submitBottom:submit.bottom}})()`);
  check(home390.width === 390 && home390.scrollWidth <= 390 && home390.formTop < home390.height && home390.nameBottom <= home390.height, `390px entry form and name field begin within the first fold (${JSON.stringify(home390)})`);
  browser('a','scrollintoview','#enter-room');check(jsonEval('a',`(() => {const r=document.querySelector('#enter-room').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()`),'390px primary entry action remains reachable by ordinary scrolling');
  evaluate('a','window.scrollTo(0,0)');saveScreenshot('a','home-390px.png',true);
  browser('a', 'select', '#pack', 'after-hours');
  for (const width of [768, 851, 1024, 1440]) {
    browser('a', 'set', 'viewport', String(width), '900');
    browser('a', 'select', '#phase-seconds', '60');
    const setup = jsonEval('a', `(() => {
      const ctx=document.createElement('canvas').getContext('2d');
      const controls=[...document.querySelectorAll('.fields-row select')].map(el=>{
        const style=getComputedStyle(el);ctx.font=style.font;
        const text=el.selectedOptions[0].textContent;
        return {text,width:el.getBoundingClientRect().width,needed:ctx.measureText(text).width+parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+24};
      });
      return {controls,nameBottom:document.querySelector('#player-name').getBoundingClientRect().bottom,scrollWidth:document.documentElement.scrollWidth};
    })()`);
    check(setup.scrollWidth <= width && setup.controls.every(el => el.width >= el.needed), `${width}px setup displays full selected values without horizontal overflow (${JSON.stringify(setup)})`);
    if (width === 768) check(setup.nameBottom <= 900, 'tablet introduction leaves the name field in the first viewport');
    saveScreenshot('a', `home-timed-${width}px.png`, true);
  }
  browser('a', 'select', '#phase-seconds', '0');
  browser('a', 'set', 'media', 'light');
  browser('a', 'set', 'viewport', '1440', '900'); saveScreenshot('a', 'home-desktop.png', true);

  browser('a', 'fill', '#player-name', 'Avery'); browser('a', 'select', '#pack', 'mild'); browser('a', 'click', '#enter-room');
  waitFor('a', `document.querySelector('#start-game')`, 'host lobby');
  const code = jsonEval('a', `document.querySelector('.join-code').textContent.trim()`); privateRoomCode=code; assert.match(code, /^[A-Z2-9]{6}$/);
  captureFlow('a','host-lobby');
  browser('b', 'set', 'media', 'light', 'reduced-motion'); browser('b', 'open', base); browser('b', 'set', 'viewport', '1440', '900'); browser('b', 'wait', '#tab-join'); browser('b', 'click', '#tab-join');
  captureFlow('b','join-room');
  browser('b', 'fill', '#player-name', 'Blair'); browser('b', 'fill', '#room-code', code); browser('b', 'click', '#enter-room');
  waitFor('b', `document.querySelector('#accept-tone')`, 'guest lobby'); checkMascot('a', 'host lobby'); checkMascot('b', 'guest lobby');
  captureFlow('b','guest-lobby');
  browser('a', 'reload'); browser('b', 'reload'); waitFor('a', `document.querySelector('#start-game')`, 'host seat restored'); waitFor('b', `document.querySelector('#accept-tone')`, 'guest seat restored');
  browser('b', 'set', 'media', 'light', 'reduced-motion');
  check(jsonEval('b', `matchMedia('(prefers-reduced-motion: reduce)').matches`), 'reduced-motion preference is active after guest seat restoration');
  check(jsonEval('a', `document.querySelectorAll('.person').length`) === 2, 'refresh preserves both independent player seats');
  browser('a', 'check', '#accept-tone'); browser('b', 'check', '#accept-tone'); waitFor('a', `document.querySelectorAll('.person')[1]?.innerText.includes('Ready')`, 'both players accept');
  armBatchMotionProbe('a'); armBatchMotionProbe('b'); setBatchMotionMarker('b','reduced-answer-entry');
  browser('a', 'click', '#start-game'); waitFor('a', `document.querySelector('#lock-choice')`, 'host answer screen'); waitFor('b', `document.querySelector('#lock-choice')`, 'guest answer screen');
  check(jsonEval('b', `matchMedia('(prefers-reduced-motion: reduce)').matches`) && batchMotionCalls('b','reduced-answer-entry').length===0, 'reduced-motion guest enters the answer phase without GSAP timelines');
  check(jsonEval('a', `/final when locked: no undo/i.test(document.querySelector('.lock-bar .fine')?.innerText||'')&&/private until the reveal/i.test(document.querySelector('.lock-bar .fine')?.innerText||'')`), 'answer phase explains that locking is final and stays private until reveal');
  checkMascot('a', 'host answer screen'); checkMascot('b', 'guest answer screen');
  browser('a', 'set', 'viewport', '320', '800');
  const answerMobile = jsonEval('a', `(() => {const track=document.querySelector('.phase-track');const rect=track?.getBoundingClientRect();const items=[...(track?.children||[])].map(item=>{const r=item.getBoundingClientRect();return {left:r.left,right:r.right,fontSize:parseFloat(getComputedStyle(item).fontSize),current:item.getAttribute('aria-current')}});return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,track:rect&&{left:rect.left,right:rect.right},items,active:items.filter(item=>item.current==='step').length}})()`);
  check(answerMobile.width === 320 && answerMobile.scrollWidth <= 320, `320px answer screen has no horizontal overflow (${JSON.stringify(answerMobile)})`);
  check(answerMobile.track && answerMobile.active > 0 && answerMobile.items.every(item => item.left >= answerMobile.track.left - 1 && item.right <= answerMobile.track.right + 1), `all 320px phase tracker pills fit within the tracker (${JSON.stringify(answerMobile)})`);
  check(answerMobile.items.every(item => item.fontSize >= 12), `320px phase tracker labels remain readable (${JSON.stringify(answerMobile.items)})`);
  saveScreenshot('a','phase-tracker-320px.png',true);
  for (const [width, height] of [[390, 844], [768, 1024]]) {
    browser('a', 'set', 'viewport', String(width), String(height));
    const tracker = jsonEval('a', `(() => {const track=document.querySelector('.phase-track');const rect=track?.getBoundingClientRect();const items=[...(track?.children||[])].map(item=>{const r=item.getBoundingClientRect();return {left:r.left,right:r.right,fontSize:parseFloat(getComputedStyle(item).fontSize),current:item.getAttribute('aria-current')}});return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,track:rect&&{left:rect.left,right:rect.right},items,active:items.filter(item=>item.current==='step').length}})()`);
    check(tracker.width === width && tracker.scrollWidth <= width && tracker.track && tracker.active > 0 && tracker.items.every(item => item.left >= tracker.track.left - 1 && item.right <= tracker.track.right + 1 && item.fontSize >= 12), `${width}px phase tracker fits and stays readable (${JSON.stringify(tracker)})`);
    saveScreenshot('a',`phase-tracker-${width}px.png`,true);
  }
  browser('a', 'set', 'viewport', '1440', '900'); browser('a', 'focus', '#choice-0'); browser('a', 'press', 'ArrowDown');
  check(jsonEval('a', `document.querySelector('input[name=choice]:checked')?.value`) === '1', 'native answer radios respond to ArrowDown');
  const questionsA = [jsonEval('a', `document.querySelector('#stage-title').innerText.trim()`)];
  const opts = [jsonEval('a', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`)];
  browser('a', 'click', '#choice-0');
  captureFlow('a','selected-answer');
  const beforeEffect = jsonEval('a', `__qaAudio.started`); browser('a', 'click', '#lock-choice');
  waitFor('a', `document.querySelector('#lock-choice')&&document.querySelector('#stage-title').innerText.trim()!==${JSON.stringify(questionsA[0])}`, 'Avery moves to question two');
  const afterEffect = jsonEval('a', `__qaAudio.started`);
  check(afterEffect > beforeEffect, 'locking an answer starts an effect sound while music is muted');
  const displayOpen = async () => {
    browser('display', 'open', `${base}/?room=${code}&display=1`); browser('display', 'set', 'viewport', '1440', '900');
    waitFor('display', `document.querySelector('.display-label')`, 'read-only display');
  };
  await displayOpen(); checkMascot('display', 'read-only display question');
  captureFlow('display','optional-display');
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
    waitFor('a', `document.querySelector('#lock-choice')&&!document.querySelector('#lock-choice').disabled&&document.querySelector('#stage-title').innerText.trim()!==${JSON.stringify(questionsA.at(-1))}&&document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`, `Avery has an actionable answer at ${i} of 5`);
    check(jsonEval('a', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Avery answer progress counts ${i} completed cards`);
    questionsA.push(jsonEval('a', `document.querySelector('#stage-title').innerText.trim()`)); opts.push(jsonEval('a', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`));
    browser('a', 'click', '#choice-0'); browser('a', 'click', '#lock-choice');
  }
  waitFor('a', `document.querySelector('.batch-waiting')`, 'Avery seals all answers');
  captureFlow('a','answers-sealed');
  const answerWaiting = jsonEval('a', `({progress:document.querySelector('.batch-progress')?.innerText,lock:!!document.querySelector('#lock-choice'),scores:[...document.querySelectorAll('.mini-player .number')].map(x=>x.innerText)})`);
  const blairWaiting = jsonEval('b', `({question:document.querySelector('#stage-title')?.innerText.trim(),progress:document.querySelector('.batch-progress')?.innerText})`);
  check(answerWaiting.progress.includes('answers')&&answerWaiting.progress.includes('5 / 5')&&!answerWaiting.lock&&answerWaiting.scores.every(x=>x.includes('100'))&&blairWaiting.question===questionsA[0]&&blairWaiting.progress.includes('0 / 5'), 'Avery finishes all answers while Blair remains on the first question');
  privateDisplay('Avery completed answers before Blair');
  const questionsB = []; const optsB = [];
  setBatchMotionMarker('a','prediction-entry');
  for (let i=0;i<5;i++) {
    waitFor('b', `document.querySelector('#lock-choice')&&!document.querySelector('#lock-choice').disabled&&document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`, `Blair has an actionable answer at ${i} of 5`);
    check(jsonEval('b', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Blair answer progress counts ${i} completed cards`);
    questionsB.push(jsonEval('b', `document.querySelector('#stage-title').innerText.trim()`)); optsB.push(jsonEval('b', `[...document.querySelectorAll('.choice-text')].map(x=>x.innerText.trim())`));
    if(i===0){browser('b','focus','#choice-0');browser('b','press','ArrowDown');check(jsonEval('b',`document.querySelector('input[name=choice]:checked')?.value`)==='1','Blair answer radios respond to ArrowDown');}
    browser('b','click','#choice-2');browser('b','click','#lock-choice');
  }
  check(JSON.stringify(questionsA)===JSON.stringify(questionsB)&&new Set(questionsA).size===5,'independent answer cursors see the same five unique questions in order');
  check(JSON.stringify(opts)===JSON.stringify(optsB),'both players receive the same answer options on each card');
  waitFor('a',`document.querySelector('.batch-progress')?.innerText.includes('predictions')`,'prediction phase after all answers');
  waitFor('b',`document.querySelector('.batch-progress')?.innerText.includes('predictions')`,'guest prediction phase');
  browser('a','click','#stake-50');
  check(batchMotionTimelines('a','prediction-entry').some(timeline=>Number.isFinite(timeline.duration)&&timeline.repeat!==-1&&timeline.tweens.some(tween=>tween.targets.some(target=>/phase-devil/.test(target))&&tween.vars.rotation<0)), 'prediction host performs a finite curious lean with the peeking pose');
  check(jsonEval('a', `document.querySelector('.phase-devil').dataset.pose==='peek'&&!document.querySelector('.phase-devil').style.transform`), 'prediction host settles into its decorative peek pose without leftover movement');
  const fiftyPointHint=jsonEval('a', `document.querySelector('.lock-bar .fine')?.innerText||''`);
  check(fiftyPointHint.includes('Final when locked: no undo.')&&fiftyPointHint.includes('Right +50, wrong −50 points.'), `prediction phase updates its final-lock point risk when the stake changes (${JSON.stringify(fiftyPointHint)})`);
  browser('a','click','#stake-25');
  captureFlow('a','prediction');
  const twentyFivePointHint=jsonEval('a', `document.querySelector('.lock-bar .fine')?.innerText||''`);
  check(twentyFivePointHint.includes('Right +25, wrong −25 points.'), `prediction guidance follows the selected stake before commitment (${JSON.stringify(twentyFivePointHint)})`);
  privateDisplay('prediction phase before first guess');
  check(scoreRows('a').length===0,'no standings are published before reveal');

  const predictionsA=[]; const predictionsB=[];
  for(let i=0;i<5;i++){
    waitFor('a',`document.querySelector('#lock-choice')&&!document.querySelector('#lock-choice').disabled&&document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`,`Avery has an actionable prediction at ${i} of 5`);
    check(jsonEval('a', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Avery prediction progress counts ${i} completed cards`);
    predictionsA.push(jsonEval('a',`document.querySelector('#stage-title').innerText.trim()`));
    browser('a','click','#choice-2');browser('a','click','#stake-25');browser('a','click','#lock-choice');
  }
  waitFor('a',`document.querySelector('.batch-waiting')`,'Avery seals predictions');
  captureFlow('a','predictions-sealed');
  const sealed=jsonEval('a',`({progress:document.querySelector('.batch-progress')?.innerText,lock:!!document.querySelector('#lock-choice'),spot:!!document.querySelector('.spotlight-result'),scores:[...document.querySelectorAll('.mini-player .number')].map(x=>x.innerText)})`);
  check(sealed.progress.includes('5 / 5')&&!sealed.lock&&!sealed.spot&&sealed.scores.every(x=>x.includes('100')),'Avery sees no result or score change while Blair is still predicting'); privateDisplay('Avery predictions sealed before Blair');
  evaluate('a',`(() => {window.__batchStationary={active:true,samples:0,violations:[]};const sample=()=>{const probe=window.__batchStationary;if(!probe?.active)return;const revealing=document.querySelector('.exposure-curtain,.batch-reveal');if(revealing){probe.samples++;for(const selector of ['main','.reveal-toolbar']){const el=document.querySelector(selector);if(!el)continue;const style=getComputedStyle(el);const values={transform:style.transform,translate:style.translate,rotate:style.rotate,scale:style.scale};const moved=values.transform!=='none'&&!/^matrix\\(1, 0, 0, 1, 0, 0\\)$/.test(values.transform)||values.translate!=='none'||values.rotate!=='none'||values.scale!=='none';if(moved)probe.violations.push({selector,values})}}requestAnimationFrame(sample)};requestAnimationFrame(sample)})()`);
  setBatchMotionMarker('a','exposure-entry'); setBatchMotionMarker('b','reduced-exposure-entry');
  for(let i=0;i<5;i++){
    waitFor('b',`document.querySelector('#lock-choice')&&!document.querySelector('#lock-choice').disabled&&document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`,`Blair has an actionable prediction at ${i} of 5`);
    check(jsonEval('b', `document.querySelector('.batch-progress')?.innerText.includes(${JSON.stringify(`${i} / 5`)})`), `Blair prediction progress counts ${i} completed cards`);
    predictionsB.push(jsonEval('b',`document.querySelector('#stage-title').innerText.trim()`));
    browser('b','click','#choice-1');browser('b','click','#stake-25');browser('b','click','#lock-choice');
  }
  check(JSON.stringify(predictionsA)===JSON.stringify(predictionsB)&&JSON.stringify(predictionsA)===JSON.stringify(questionsA),'both prediction cursors cover the same five questions in order');
  waitFor('a',`document.querySelector('.exposure-curtain')`,'exposure phase',15_000);waitFor('b',`document.querySelector('.exposure-curtain')`,'exposure phase on Blair',15_000);
  setBatchMotionMarker('a','pause-exposure');browser('a','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'pause exposure');
  check(batchMotionCalls('a','pause-exposure').length===0,'pausing exposure does not replay its entrance');
  privateDisplay('exposure before first verdict');
  const exposureTweens=batchMotionCalls('a','exposure-entry');
  check(exposureTweens.some(tween=>tween.targets.some(target=>/exposure-line/.test(target))),'exposure headline reveals its separate text lines');
  const exposureMotion=batchMotionTimelines('a','exposure-entry');
  check(exposureMotion.length>0&&exposureMotion.every(timeline=>timeline.repeat!==-1&&Number.isFinite(timeline.duration)&&timeline.duration>0),`exposure entrance uses finite motion timelines (${JSON.stringify(exposureMotion)})`);
  check(exposureTweens.every(tween=>!tween.targets.some(target=>target==='main'||/reveal-toolbar/.test(target))),`exposure entrance leaves the main screen and sticky playback bar stationary (${JSON.stringify(exposureTweens)})`);
  check(batchMotionCalls('b','reduced-exposure-entry').length===0,'reduced-motion guest enters the exposure phase without GSAP timelines');
  waitFor('a',`!window.gsap?.globalTimeline.getChildren(true,true,true).some(animation=>animation.isActive())`,'exposure entrance cleanup');
  const exposureStyles=jsonEval('a',`window.__batchMotionQA?.timelines.find(item=>item.marker==='exposure-entry')?.completionCleanup||null`);
  check(exposureStyles?.panelWasPresent&&!exposureStyles.panelOpacity&&!exposureStyles.panelTransform&&exposureStyles.lines.length===2&&exposureStyles.lines.every(line=>!line.opacity&&!line.transform&&!line.clipPath),`completed exposure entrance clears inline styles on the original panel and headline nodes captured before app completion (${JSON.stringify(exposureStyles)})`);
  const pausedExposureSeconds=jsonEval('a',`Number(document.querySelector('#timer-value')?.innerText)`);
  browser('a','set','viewport','1440','900');saveScreenshot('a','exposure-paused-desktop.png');checkStructure('a','paused exposure');
  captureFlow('a','exposure');
  waitFor('b',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'paused state shared to Blair');setBatchMotionMarker('a','first-verdict');setBatchMotionMarker('b','reduced-first-verdict');browser('b','click','#pause-reveal');
  waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Pause')`,'Blair resumes exposure');
  const exposureResumedAt=Date.now();
  waitFor('a',`document.querySelector('.batch-reveal')`,'exposure completes automatically',7_000);
  const exposureElapsed=Date.now()-exposureResumedAt;
  check(pausedExposureSeconds>0&&exposureElapsed>=Math.max(0,(pausedExposureSeconds-2)*1000)&&exposureElapsed<pausedExposureSeconds*1000+3000,`exposure advances after its paused server time resumes (${exposureElapsed}ms, ${pausedExposureSeconds}s remained)`);

  waitFor('a',`document.querySelector('.batch-reveal')`,'first automatic verdict',15_000);waitFor('b',`document.querySelector('.batch-reveal')`,'first verdict for Blair',15_000);
  setBatchMotionMarker('a','pause-first-verdict');browser('a','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'pause first verdict for inspection');
  check(batchMotionCalls('a','pause-first-verdict').length===0,'pausing the current verdict does not replay its entrance');
  check(batchMotionCalls('b','reduced-first-verdict').length===0,'reduced-motion guest receives the first result without GSAP timelines');
  const firstVerdictTweens=batchMotionCalls('a','first-verdict');
  check(firstVerdictTweens.some(tween=>tween.targets.some(target=>target==='stage-title'||/#stage-title/.test(target)))&&firstVerdictTweens.some(tween=>tween.targets.some(target=>/guess-versus/.test(target))),`verdict stages its headline and answer comparison (${JSON.stringify(firstVerdictTweens)})`);
  check(firstVerdictTweens.some(tween=>tween.targets.some(target=>/delta/.test(target)))&&firstVerdictTweens.some(tween=>tween.targets.some(target=>/verdict/.test(target))),`verdict separately reveals points and reaction copy (${JSON.stringify(firstVerdictTweens)})`);
  const firstVerdictTimelines=batchMotionTimelines('a','first-verdict');
  const truthCleanup=jsonEval('a', `window.__batchMotionQA.timelines.find(item=>item.marker==='first-verdict'&&item.completionCleanup)?.completionCleanup.truth`);
  check(truthCleanup?.connectedAfterComplete && !truthCleanup.opacity && !truthCleanup.transform && !truthCleanup.clipPath, `completed truth reveal clears its original connected node’s mask, transform and opacity (${JSON.stringify(truthCleanup)})`);
  const correctMascots=jsonEval('a', `window.__batchMotionQA.timelines.find(item=>item.marker==='first-verdict'&&item.completionCleanup)?.completionCleanup.mascots||[]`);
  check(correctMascots.length>0&&correctMascots.every(node=>node.connectedAfterComplete&&!node.transform&&!node.opacity&&!node.clipPath), 'correct-verdict host clears motion on its original connected artwork');
  const stagedStarts=['stage-title','guess-versus-child-1','guess-versus-child-3','delta','verdict'].map(needle=>firstVerdictTimelines.flatMap(timeline=>timeline.tweens).find(tween=>tween.targets.some(target=>target.includes(needle)))?.startTime);
  check(stagedStarts.every((time,i)=>Number.isFinite(time)&&(i===0||stagedStarts[i-1]<time)),`verdict reveals headline, prediction, actual choice, points, and reaction at distinct ordered times (${JSON.stringify(stagedStarts)})`);
  check(firstVerdictTweens.every(tween=>!tween.targets.some(target=>target==='main'||/reveal-toolbar/.test(target))),`verdict entrance leaves the main screen and sticky playback bar stationary (${JSON.stringify(firstVerdictTweens)})`);
  const forbiddenTransforms=firstVerdictTweens.filter(tween=>tween.targets.some(target=>target==='main'||/reveal-toolbar/.test(target))&&['x','y','xPercent','yPercent','rotation','scale','scaleX','scaleY','transform'].some(prop=>Object.hasOwn(tween.vars,prop)));
  check(forbiddenTransforms.length===0,`verdict animation never transforms main or the sticky playback bar (${JSON.stringify(forbiddenTransforms)})`);
  check(firstVerdictTimelines.length>0&&firstVerdictTimelines.every(timeline=>timeline.repeat!==-1&&Number.isFinite(timeline.duration)&&timeline.duration>0),`verdict entrance uses finite motion timelines`);
  let first=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),question:document.querySelector('.reveal-question')?.innerText.trim(),player:document.querySelector('.spotlight-player strong')?.innerText.trim(),delta:document.querySelector('.delta')?.innerText.trim(),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
  check(first.step.startsWith('1 of 2')&&first.question===questionsA[0]&&first.player.includes('Avery')&&first.delta==='+25 pts','first automatic spotlight publishes Avery’s correct +25 prediction');
  captureFlow('a','correct-verdict');
  check(first.scores.some(x=>/Avery/.test(x)&&/125 pts/.test(x))&&first.scores.some(x=>/Blair/.test(x)&&/100 pts/.test(x)),'first verdict changes only Avery’s score');
  privateDisplay('first verdict', { Avery: 125, Blair: 100 }, true);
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
  const beatResumedAt=Date.now();setBatchMotionMarker('a','resume-same-verdict');browser('b','click','#pause-reveal');waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Pause')`,'Blair resumes first verdict');
  check(batchMotionCalls('a','resume-same-verdict').length===0,'resuming the same verdict does not replay its entrance');
  setBatchMotionMarker('a','second-verdict');
  waitFor('a',`document.querySelector('.reveal-step')?.innerText.trim().startsWith('2 of 2')`,'first result deadline expires automatically',12_000);
  const beatElapsed=Date.now()-beatResumedAt;
  check(paused.timer>0&&beatElapsed>=Math.max(0,(paused.timer-2)*1000)&&beatElapsed<paused.timer*1000+3000,`spotlight advances on its resumed server deadline (${beatElapsed}ms, ${paused.timer}s remained)`);

  const second=jsonEval('a',`({step:document.querySelector('.reveal-step')?.innerText.trim(),question:document.querySelector('.reveal-question')?.innerText.trim(),player:document.querySelector('.spotlight-player strong')?.innerText.trim(),delta:document.querySelector('.delta')?.innerText.trim(),guess:document.querySelector('.guess-versus div:first-child strong')?.innerText.trim(),actual:document.querySelector('.guess-versus div:last-child strong')?.innerText.trim(),prior:document.querySelectorAll('.revealed-so-far p').length,scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
  check(second.step.startsWith('2 of 2')&&second.question===questionsA[0]&&second.player.includes('Blair')&&second.delta==='−25 pts'&&second.guess===opts[0][1]&&second.actual===opts[0][0]&&second.prior===2,'second automatic spotlight publishes Blair’s current incorrect prediction only');
  check(second.scores.some(x=>/Avery/.test(x)&&/125 pts/.test(x))&&second.scores.some(x=>/Blair/.test(x)&&/75 pts/.test(x)),'second verdict changes only Blair’s score by −25');
  log.push('Verdict 2/10: Blair incorrect −25.');
  browser('a','wait','--fn', "!gsap.globalTimeline.getChildren(true,true,true).some(a=>a.isActive())");
  const wrongMascots=jsonEval('a', `window.__batchMotionQA.timelines.find(item=>item.marker==='second-verdict'&&item.completionCleanup)?.completionCleanup.mascots||[]`);
  check(wrongMascots.length>0&&wrongMascots.every(node=>node.connectedAfterComplete&&!node.transform&&!node.opacity&&!node.clipPath), 'incorrect-verdict host clears motion on its original connected artwork');
  const correctHost=firstVerdictTweens.filter(tween=>tween.targets.some(target=>/result-devil/.test(target)));
  const wrongHost=batchMotionCalls('a','second-verdict').filter(tween=>tween.targets.some(target=>/result-devil/.test(target)));
  check(correctHost.some(tween=>tween.vars.y<0)&&wrongHost.some(tween=>tween.vars.x<0)&&wrongHost.some(tween=>tween.vars.x>0), 'published correct and incorrect verdicts trigger distinct host hop and double-take reactions');
  if (process.env.QA_CAPTURE_FLOW) {
    browser('a','click','#pause-reveal');
    waitFor('a',`document.querySelector('#pause-reveal')?.innerText.includes('Resume')`,'pause incorrect verdict for screen review');
    captureFlow('a','incorrect-verdict');
    browser('a','click','#pause-reveal');
  }
  let score={Avery:125,Blair:75};
  for(let index=2;index<10;index++){
    if(index===9)setBatchMotionMarker('a','tenth-verdict');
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
  setBatchMotionMarker('a','summary-entry');
  waitFor('a',`document.querySelector('.standings tbody tr')`,'Avery final standings',15_000);waitFor('b',`document.querySelector('.standings tbody tr')`,'Blair final standings',15_000);
  evaluate('a','window.__batchStationary.active=false');
  const stationary=jsonEval('a','window.__batchStationary');
  check(stationary.samples>0&&stationary.violations.length===0,`main and sticky playback bar keep stationary transforms throughout exposure and result playback (${JSON.stringify(stationary)})`);
  const summaryTweens=batchMotionCalls('a','summary-entry');
  const summaryTimelines=batchMotionTimelines('a','summary-entry');
  check(summaryTweens.some(tween=>tween.targets.some(target=>/\.summary/.test(target)||/summary/.test(target))),`final scores animate into view through the summary container (${JSON.stringify(summaryTweens)})`);
  check(summaryTimelines.length>0&&summaryTimelines.every(timeline=>timeline.repeat!==-1&&Number.isFinite(timeline.duration)&&timeline.duration>0),'final score entrance uses finite motion timelines');
  checkMascot('a','final screen on Avery');checkMascot('b','final screen on Blair');const finalA=scoreRows('a'),finalB=scoreRows('b');
  check(JSON.stringify(finalA.map(s=>s.replaceAll(' (you)','')))===JSON.stringify(finalB.map(s=>s.replaceAll(' (you)',''))),'final standings agree across independent sessions');
  check(finalA.some(s=>/Avery/.test(s)&&/5 \/ 5/.test(s)&&/225/.test(s)),'Avery finishes 5/5 at 225 points');
  check(finalA.some(s=>/Blair/.test(s)&&/0 \/ 5/.test(s)&&/-25/.test(s)),'Blair finishes 0/5 at -25 points');saveScreenshot('a','final-scores.png');
  browser('a','set','viewport','390','700');
  const mobileHistory=jsonEval('a',`(() => {const summary=document.querySelector('.summary').getBoundingClientRect();const cards=[...document.querySelectorAll('.review-card')];return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,summaryLeft:summary.left,summaryRight:summary.right,cardCount:cards.length,open:cards.filter(card=>card.open).length}})()`);
  check(mobileHistory.width===390&&mobileHistory.scrollWidth<=390&&mobileHistory.cardCount===5,`390px mobile final history fits the viewport and retains all five question summaries (${JSON.stringify(mobileHistory)})`);
  saveScreenshot('a','final-history-390px.png',true);
  captureFlow('a','final-standings');
  browser('a','focus','.review-card:first-of-type summary');browser('a','press','Enter');
  const firstHistory=jsonEval('a',`(() => {const card=document.querySelector('.review-card');return {open:card.open,text:card.innerText,focus:document.activeElement===card.querySelector('summary')}})()`);
  check(firstHistory.open&&firstHistory.focus&&/Actual choices:/.test(firstHistory.text),`keyboard opens the first mobile history item and exposes its verdict details`);
  browser('a','set','viewport','320','600');
  const shortHistory=jsonEval('a',`({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,reviewRight:document.querySelector('.review-all').getBoundingClientRect().right})`);
  check(shortHistory.width===320&&shortHistory.scrollWidth<=320&&shortHistory.reviewRight<=shortHistory.width+1,`short 320px final history remains within the viewport (${JSON.stringify(shortHistory)})`);
  for(const who of ['a','b','display']){const errors=browser(who,'errors'),console=browser(who,'console');check(!/Uncaught|Error:|failed/i.test(errors),`${sessions[who]} has no uncaught page errors`);check(!/Uncaught|Error:|Failed to fetch|net::ERR/i.test(console),`${sessions[who]} has no console errors or failed requests`);}
  const report=['# Batch browser verification','',`Target: <${base}>`,`Date: ${new Date().toISOString()}`,'Tool: agent-browser CLI, three independent named browser sessions.',...(recording?[`Gameplay recording: \`${recording}\`.`]:[]),`Tested code state: current working tree at execution time. Target type: ${process.env.QA_TARGET_LABEL||process.env.TARGET_KIND||base}.`,'','## Result','',...log.map(x=>`- ${x}`),'','Screenshots: `screenshots/` (home at desktop and 320px; phase tracker at 320, 390, and 768px; paused exposure/reveal at desktop and 390px; mobile final history and final scores).','','No room code, session credentials, private storage values, or private answer state are included in this report.','','## Limits','',...(process.env.BASE_URL?[]:['- This verifies the single-process in-memory Node server over loopback; it does not verify Cloudflare, deployed hosting, network access, or restart persistence.']),'- Browser console/error checks cover these three sessions and this five-question, two-player batch.','- Audio checks confirm AudioContext and oscillator creation and independent controls; they do not assess human-perceived sound quality.','- Automated browser checks do not replace testing with a physical screen reader or listening to the rendered audio.', ''].join('\n');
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
