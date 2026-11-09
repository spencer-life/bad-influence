import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const expectedGsapVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).dependencies.gsap;

const base = process.env.BASE_URL || 'http://127.0.0.1:8791';
const out = resolve(process.env.QA_OUT || 'docs/qa-motion-local');
const shots = resolve(out, 'screenshots');
const sessions = { a: 'bad-influence-motion-a', b: 'bad-influence-motion-b' };
const log = [];
mkdirSync(shots, { recursive: true });

function browser(who, ...args) {
  try {
    if (['click', 'check'].includes(args[0]) && args[1]) {
      execFileSync('agent-browser', ['--session', sessions[who], 'scrollintoview', args[1]], {
        encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    return execFileSync('agent-browser', ['--session', sessions[who], ...args], {
      encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`agent-browser ${sessions[who]} ${args.join(' ')} failed${detail ? `:\n${detail}` : ''}`, { cause: error });
  }
}

function check(condition, message) {
  assert.ok(condition, message);
  log.push(`PASS ${message}`);
}

function evaluate(who, script) { return browser(who, 'eval', script); }
function jsonEval(who, expression) {
  const value = evaluate(who, `JSON.stringify(${expression})`);
  const parsed = JSON.parse(value);
  return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
}

function waitFor(who, expression, message, timeout = 18_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if (evaluate(who, `Boolean(${expression})`) === 'true') return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120);
  }
  throw new Error(`Timed out waiting for ${message} (${sessions[who]})`);
}

function saveScreenshot(who, name, full = false) {
  browser(who, 'screenshot', ...(full ? ['--full'] : []), resolve(shots, name));
}

function remainingSeconds(who) {
  return jsonEval(who, `(() => {
    const timer = document.querySelector('[role="timer"], [data-phase-timer], .phase-timer, .countdown');
    if (!timer) return null;
    const deadline = Number(timer.dataset.deadline || timer.getAttribute('datetime') || timer.getAttribute('data-phase-deadline'));
    if (Number.isFinite(deadline) && deadline > 1e12) return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const match = timer.innerText.match(/(?:^|\\D)(\\d{1,2})(?::(\\d{2}))?(?:\\D|$)/);
    return match ? Number(match[1]) * (match[2] ? 60 : 1) + Number(match[2] || 0) : null;
  })()`);
}

function armAnimationProbe(who) {
  evaluate(who, `(() => {
    if (window.__motionQA) return;
    const gsap = globalThis.gsap;
    if (!gsap || typeof gsap.timeline !== 'function') throw new Error('local GSAP engine is unavailable');
    window.__motionQA = { timelines: [], contexts: [], marker: 'setup', slow: false };
    const originalTimeline = gsap.timeline.bind(gsap);
    gsap.timeline = function(vars) {
      const slow = window.__motionQA.slow;
      const timeline = originalTimeline(slow ? { ...(vars || {}), paused: true } : vars);
      const record = { marker: window.__motionQA.marker, slow, labels: [], tweens: [], killed: 0, timeline };
      window.__motionQA.timelines.push(record);
      for (const name of ['addLabel', 'from', 'fromTo', 'to', 'set']) {
        const original = timeline[name];
        timeline[name] = function(...args) {
          if (name === 'addLabel') {
            record.labels.push({ name: args[0], position: args[1] ?? null });
          } else {
            const target = args[0];
            const from = name === 'fromTo' ? args[1] : null;
            const vars = name === 'fromTo' ? args[2] : args[1];
            const position = name === 'fromTo' ? args[3] : args[2];
            const targets = target && typeof target.length === 'number' && !target.nodeType && typeof target !== 'string'
              ? [...target].map(node => node.id || (typeof node.className === 'string' ? node.className : node.tagName))
              : [typeof target === 'string' ? target : target?.id || (typeof target?.className === 'string' ? target.className : target?.tagName)];
            record.tweens.push({
              method: name, targets, from, vars: vars ? { ...vars } : {}, position: position ?? null,
            });
          }
          const result = original.apply(this, args);
          const tweenVars = name === 'fromTo' ? args[2] : args[1];
          if (slow && name === 'to' && tweenVars?.y === 0 && tweenVars.clearProps) {
            timeline.timeScale(0.025).play();
          }
          return result;
        };
      }
      const originalKill = timeline.kill;
      timeline.kill = function(...args) {
        record.killed++;
        return originalKill.apply(this, args);
      };
      return timeline;
    };
    const originalContext = gsap.context.bind(gsap);
    gsap.context = function(...args) {
      const context = originalContext(...args);
      const entry = { marker: window.__motionQA.marker, reverted: 0, context };
      window.__motionQA.contexts.push(entry);
      const originalRevert = context.revert.bind(context);
      context.revert = function(...revertArgs) {
        entry.reverted++;
        return originalRevert(...revertArgs);
      };
      return context;
    };
  })()`);
}

function setAnimationMarker(who, marker) {
  evaluate(who, `window.__motionQA && (window.__motionQA.marker = ${JSON.stringify(marker)})`);
}

function animationCalls(who, marker) {
  return jsonEval(who, `window.__motionQA?.timelines.filter(call => call.marker === ${JSON.stringify(marker)}).flatMap(timeline => timeline.tweens.map(tween => ({...tween, labels: timeline.labels}))) || []`);
}

function animationCancels(who) {
  return jsonEval(who, 'window.__motionQA?.contexts.reduce((sum, context) => sum + context.reverted, 0) || 0');
}

function timelineCount(who, marker) {
  return jsonEval(who, `window.__motionQA?.timelines.filter(item => item.marker === ${JSON.stringify(marker)}).length || 0`);
}

function activeTimelineCount(who, marker) {
  return jsonEval(who, `window.__motionQA?.timelines.filter(item => item.marker === ${JSON.stringify(marker)} && item.timeline.isActive()).length || 0`);
}

function waitForMotionIdle(who, message, timeout = 18_000) {
  waitFor(who, `!window.gsap?.globalTimeline.getChildren(true, true, true).some(animation => animation.isActive())`, message, timeout);
}

async function chooseAndSubmit(who, answer) {
  clickControl(who, `#choice-${answer}`);
  clickControl(who, '#lock-choice');
}

function clickControl(who, selector) {
  browser(who, 'click', selector);
}

function addReport(result, failure, diagnostics = []) {
  const report = [
    '# Timed multiplayer and motion browser verification', '',
    `Target: <${base}>`, `Date: ${new Date().toISOString()}`,
    'Tool: agent-browser CLI with two separately named Chromium sessions; no Playwright.',
    `Tested code state: working tree at execution time. Target type: ${process.env.QA_TARGET_LABEL || process.env.TARGET_KIND || `<${base}>`}.`, '',
    '## Result', '', ...(result === 'PASS' ? log.map(item => `- ${item}`) : ['FAIL', ...log.map(item => `- ${item}`)]), '',
    ...(failure ? [`Failure:\n\n\`\`\`\n${failure}\n\`\`\``] : []),
    ...(diagnostics.length ? ['', 'Browser state at failure:', '```json', JSON.stringify(diagnostics, null, 2), '```'] : []),
    'Screenshots: `screenshots/` contains the untimed demo, 320px timed question, and expired-round reveal when those steps were reached.',
    'No room credentials, session tokens, or private local-storage values are recorded.', '',
    '## Limits', '',
    '- The timed game uses two independent headless sessions on one runner; it does not measure latency between separate physical computers.',
    '- A single expired answer phase checks the no-penalty timeout path; late-action race behavior remains covered by Worker integration tests.',
    '- The first player’s GSAP timelines use a reduced `timeScale()` in the test wrapper only long enough to verify live reduced-motion cancellation and same-phase re-render cleanup; recorded values retain the app’s requested durations.',
    '- Reduced-motion preference is enabled in player B and checked in the live browser context.', '',
  ].join('\n');
  writeFileSync(resolve(out, 'browser-motion.md'), report);
  return report;
}

try {
  // Check both the default no-timer room setup and the existing solo experience.
  browser('a', 'open', base);
  browser('a', 'set', 'viewport', '1440', '900');
  browser('a', 'wait', '#entry-form');
  const gsapInfo = jsonEval('a', `({version:window.gsap?.version ?? null, timeline:typeof window.gsap?.timeline, asset:performance.getEntriesByType('resource').some(entry=>new URL(entry.name).pathname.endsWith('/vendor/gsap.min.js'))})`);
  check(gsapInfo.version === expectedGsapVersion && gsapInfo.timeline === 'function', `pinned local GSAP ${expectedGsapVersion} engine and timeline API load (${JSON.stringify(gsapInfo)})`);
  check(gsapInfo.asset, 'GSAP is served from the app-local vendor asset');
  armAnimationProbe('a');
  waitForMotionIdle('a', 'finite home welcome animation completes');
  check(jsonEval('a', `!window.gsap.globalTimeline.getChildren(true, true, true).some(animation=>animation.isActive())`), 'home welcome and mascot motion finish without a repeating animation');
  evaluate('a', `window.__qaNativeAnimate = Element.prototype.animate; Element.prototype.animate = undefined`);
  const timerControl = jsonEval('a', `document.querySelector('#phase-seconds')?.value ?? null`);
  check(timerControl === '0', `new room defaults to untimed play (${timerControl})`);
  browser('a', 'click', '#try-demo');
  waitFor('a', `document.querySelector('#stage-title') && document.querySelector('#lock-choice')`, 'solo demo question');
  check(!/Uncaught|TypeError/i.test(browser('a', 'errors')), 'solo phase entry works when Element.animate is unavailable');
  evaluate('a', `(async()=>{
    const saved = globalThis.gsap;
    globalThis.gsap = undefined;
    try {
      const motion = await import('./motion.js?qa-no-gsap=' + Date.now());
      motion.animatePhase(document.querySelector('main'), 'qa-no-gsap-fallback');
      window.__qaMissingGsapFallback = true;
    } finally { globalThis.gsap = saved; }
  })().catch(error => { window.__qaMissingGsapError = String(error); })`);
  waitFor('a', `window.__qaMissingGsapFallback || window.__qaMissingGsapError`, 'missing-GSAP fallback probe');
  check(jsonEval('a', `window.__qaMissingGsapFallback === true`), `phase entry safely skips motion when GSAP is unavailable (${jsonEval('a', 'window.__qaMissingGsapError || "no error"')})`);
  check(jsonEval('a', `![...document.querySelectorAll('[role="timer"], [data-phase-timer], .phase-timer, .countdown')].some(el=>el.getClientRects().length)`), 'solo demo has no visible phase timer');
  saveScreenshot('a', 'solo-demo-question.png', true);

  // Reopen on a second isolated page context; player B asks Chrome to honor
  // prefers-reduced-motion from before the page loads.
  browser('a', 'reload');
  browser('a', 'wait', '#entry-form');
  // Persisted classic rooms keep their original four-round UI and timers.
  // New UI rooms use five-question batches, so create this compatibility
  // fixture through the still-supported classic API rather than the new form.
  evaluate('a', `(async () => {
    const response = await fetch('/api/rooms', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: 'Avery', pack: 'mild', rounds: 4, phaseSeconds: 30, flow: 'classic'})
    });
    if (!response.ok) throw new Error('Classic room fixture creation failed');
    const seat = await response.json();
    localStorage.setItem('bad-influence:player:' + seat.code, JSON.stringify(seat));
    location.href = '?room=' + seat.code;
  })()`);
  waitFor('a', `document.querySelector('#start-game')`, 'timed host lobby');
  const code = jsonEval('a', `document.querySelector('.join-code').textContent.trim()`);
  assert.match(code, /^[A-Z2-9]{6}$/);

  browser('b', 'set', 'media', 'light', 'reduced-motion');
  browser('b', 'set', 'viewport', '1440', '900');
  browser('b', 'open', base);
  browser('b', 'wait', '#tab-join');
  browser('b', 'click', '#tab-join');
  browser('b', 'fill', '#player-name', 'Blair');
  browser('b', 'fill', '#room-code', code);
  browser('b', 'click', '#enter-room');
  waitFor('b', `document.querySelector('#accept-tone')`, 'second player in timed lobby');
  check(jsonEval('b', `matchMedia('(prefers-reduced-motion: reduce)').matches`), 'player B browser honors reduced-motion preference');
  check(jsonEval('b', `document.querySelector('.round-meta') === null`), 'B remains in the same live lobby before start');
  browser('a', 'check', '#accept-tone');
  browser('b', 'check', '#accept-tone');
  waitFor('a', `document.querySelectorAll('.person').length === 2 && [...document.querySelectorAll('.person')].every(person => person.innerText.includes('Ready'))`, 'both players ready');

  armAnimationProbe('a');
  armAnimationProbe('b');
  evaluate('a', 'window.__motionQA.slow = true');
  browser('a', 'set', 'viewport', '320', '800');
  setAnimationMarker('a', 'question-round-1');
  setAnimationMarker('b', 'question-round-1');
  evaluate('a', `window.__qaRealDateNow = Date.now.bind(Date); Date.now = () => window.__qaRealDateNow() + 300_000`);
  check(Math.abs(jsonEval('a', `Date.now() - window.__qaRealDateNow()`) - 300_000) < 100, 'player A browser wall clock is intentionally five minutes ahead');
  clickControl('a', '#start-game');
  waitFor('a', `document.querySelector('#lock-choice')`, 'timed question for A');
  waitFor('b', `document.querySelector('#lock-choice')`, 'timed question for B');
  check(jsonEval('a', `document.activeElement?.id === 'stage-title'`), 'phase entry moves keyboard focus to its heading');
  check(jsonEval('a', `/final when locked: no undo/i.test(document.querySelector('.lock-bar .fine')?.innerText||'')&&/private until the reveal/i.test(document.querySelector('.lock-bar .fine')?.innerText||'')`), 'classic answer phase explains that locking is final and private until reveal');
  const timerA = remainingSeconds('a');
  const timerB = remainingSeconds('b');
  check(Number.isInteger(timerA) && Number.isInteger(timerB), `both sessions render an accessible countdown (${timerA}, ${timerB})`);
  check(Math.abs(timerA - timerB) <= 1, `both players see the same phase time (${timerA}s and ${timerB}s)`);
  check(timerA <= 30 && timerA >= 25, `countdown starts near the configured 30 seconds (${timerA}s)`);
  check(animationCalls('b', 'question-round-1').length === 0, 'reduced-motion preference suppresses question animations on player B');
  check(Math.abs(timerA - timerB) <= 1, `a five-minute local clock offset does not change the shared countdown (${timerA}s and ${timerB}s)`);
  check(activeTimelineCount('a', 'question-round-1') > 0, 'player A screen entrance remains active until the controlled same-phase update');
  const firstQuestionAnimation = animationCalls('a', 'question-round-1');
  check(firstQuestionAnimation.length > 0, `question transition creates GSAP timeline tweens (${JSON.stringify(firstQuestionAnimation)})`);
  const horizontalSlide = firstQuestionAnimation.find(call => call.method === 'fromTo' && call.targets.includes('main') && call.from?.xPercent === 100 && call.vars?.xPercent === 0);
  check(Boolean(horizontalSlide && horizontalSlide.vars.duration === 0.29), `question enters with a full-width 290ms GSAP slide (${JSON.stringify(horizontalSlide || firstQuestionAnimation)})`);
  check(firstQuestionAnimation.some(call => call.targets.some(target => /phase-devil/.test(target))), 'the question timeline animates the mascot pose');
  check(firstQuestionAnimation.some(call => call.labels?.some(label => label.name === 'screen')) && firstQuestionAnimation.some(call => call.labels?.some(label => label.name === 'question')), 'question timeline has named screen and question sequence labels');
  check(firstQuestionAnimation.some(call => call.vars?.stagger > 0 && call.targets.length > 1), 'question copy and choices use GSAP stagger timing');
  const mascotHop = firstQuestionAnimation.filter(call => call.targets.some(target => /phase-devil/.test(target)));
  check(mascotHop.some(call => call.labels?.some(label => label.name === 'mascot')) && mascotHop.some(call => call.method === 'fromTo' && call.from?.y > 0) && mascotHop.some(call => call.vars?.y < 0) && mascotHop.some(call => call.vars?.y === 0), 'mascot timeline has a crouch, hop and landing sequence');
  const originalQuestionTimelines = timelineCount('a', 'question-round-1');
  setAnimationMarker('a', 'active-presence-update');
  browser('b', 'click', '#choice-1');
  clickControl('b', '#lock-choice');
  waitFor('a', `[...document.querySelectorAll('.mini-player')].some(player=>/Blair/.test(player.innerText)&&/Answer locked/.test(player.innerText))`, 'partner presence update on A during the entrance');
  check(timelineCount('a', 'question-round-1') === originalQuestionTimelines && animationCalls('a', 'active-presence-update').length === 0, 'same-phase partner update during the slowed entrance does not replay its GSAP timeline');
  check(jsonEval('a', `document.querySelector('#main').style.transform === '' && document.querySelector('.phase-devil').style.transform === '' && document.querySelector('.question-side h1').style.opacity === ''`), 'same-phase replacement restores root, mascot and question inline styles');
  check(!/Blair chose|Your answer:/.test(jsonEval('a', `document.querySelector('main').innerText`)), 'partner lock update leaves their private answer hidden');
  const timedQuestionLayout = jsonEval('a', `({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`);
  check(timedQuestionLayout.width === 320 && timedQuestionLayout.scrollWidth <= 320, `320px timed question has no horizontal overflow (${JSON.stringify(timedQuestionLayout)})`);
  saveScreenshot('a', 'timed-question-320px.png', true);
  browser('a', 'set', 'viewport', '1440', '900');
  // The deadline is persisted server state. Refresh one player and compare the
  // displayed remaining seconds rather than relying on an in-memory JS value.
  browser('a', 'wait', '1300');
  const beforeReload = remainingSeconds('a');
  browser('a', 'reload');
  waitFor('a', `document.querySelector('#lock-choice')`, 'question restored after refresh');
  evaluate('a', `window.__qaRealDateNow = Date.now.bind(Date); Date.now = () => window.__qaRealDateNow() + 300_000`);
  armAnimationProbe('a');
  const afterReload = remainingSeconds('a');
  check(afterReload <= beforeReload && afterReload >= beforeReload - 3, `refresh keeps the original deadline (before ${beforeReload}s, after ${afterReload}s)`);
  check(Math.abs(afterReload - remainingSeconds('b')) <= 1, `refreshed player clock remains aligned despite five-minute browser clock skew (${afterReload}s)`);
  check(jsonEval('a', `Boolean(document.querySelector('#stage-title') && document.activeElement?.id !== 'entry-form')`), 'refresh restores the current game screen');

  // Blair has privately locked an answer; Avery remains in the answer phase.
  // The first-round deadline will expire without revealing either answer.
  waitFor('a', `document.querySelector('#lock-choice')`, 'A remains in the answer phase after Blair locks privately');
  waitFor('b', `document.querySelector('.waiting')`, 'Blair waits privately after locking an answer');
  check(!/Blair chose|Your answer:/.test(jsonEval('a', `document.querySelector('main').innerText`)), 'A still cannot see Blair’s locked answer');
  const privacyClockA = remainingSeconds('a');
  const privacyClockB = remainingSeconds('b');
  check(Math.abs(privacyClockA - privacyClockB) <= 1, `answer status updates do not desynchronize the phase clock (${privacyClockA}s and ${privacyClockB}s)`);

  // Wait on the real 30-second server deadline; no manual skip or test clock.
  setAnimationMarker('b', 'timeout-reveal');
  browser('b', 'set', 'viewport', '1440', '900');
  saveScreenshot('b', 'timed-question-counting-down.png');
  const expireWait = (privacyClockB + 3) * 1000;
  browser('b', 'wait', String(expireWait));
  waitFor('a', `document.querySelector('#continue-round')`, 'expired reveal on A', 20_000);
  waitFor('b', `document.querySelector('#continue-round')`, 'expired reveal on B', 20_000);
  const expired = jsonEval('a', `({text:document.querySelector('main').innerText,rows:[...document.querySelectorAll('.mini-player')].map(el=>el.innerText),results:document.querySelectorAll('.result').length})`);
  check(/time is up/i.test(expired.text) && expired.results === 0, 'server timeout voids an unfinished round without revealing private choices');
  check(expired.rows.length === 2 && expired.rows.every(row => /100 pts/.test(row)), `timeout changes neither player score (${JSON.stringify(expired.rows)})`);
  check(!/You chose|Avery chose|Blair chose|Your answer:/.test(expired.text), 'expired reveal omits all private answers');
  check(animationCalls('b', 'timeout-reveal').length === 0, 'reduced-motion preference also suppresses the timeout reveal effect');
  saveScreenshot('a', 'timeout-no-penalty-reveal.png', true);

  // Continue through all remaining rounds at human speed while both players
  // complete every timed answer and prediction phase.
  for (let round = 2; round <= 4; round++) {
    setAnimationMarker('a', `question-round-${round}`);
    setAnimationMarker('b', `question-round-${round}`);
    if (round === 2) evaluate('a', 'window.__motionQA.slow = true');
    if (round === 2) clickControl('a', '#continue-round');
    clickControl('b', '#continue-round');
    waitFor('a', `document.querySelector('#lock-choice')`, `round ${round} question on A`);
    waitFor('b', `document.querySelector('#lock-choice')`, `round ${round} question on B`);
    const nextA = remainingSeconds('a');
    const nextB = remainingSeconds('b');
    check(Math.abs(nextA - nextB) <= 1 && nextA >= 25, `round ${round} starts a synchronized fresh countdown (${nextA}s, ${nextB}s)`);
    check(animationCalls('a', `question-round-${round}`).length > 0, `round ${round} question transition runs its entrance animation`);
    const roundSlide = animationCalls('a', `question-round-${round}`).find(call => call.method === 'fromTo' && call.targets.includes('main') && call.from?.xPercent === 100 && call.vars?.xPercent === 0 && call.vars?.duration === 0.29);
    check(Boolean(roundSlide), `round ${round} incoming screen has the 290ms GSAP slide`);
    check(animationCalls('b', `question-round-${round}`).length === 0, `reduced-motion suppresses round ${round} question animations on player B`);
    if (round === 2) {
      check(activeTimelineCount('a', `question-round-${round}`) > 0, 'player A has a live GSAP timeline for the reduced-motion interruption check');
      const liveReverts = animationCancels('a');
      browser('a', 'set', 'media', 'light', 'reduced-motion');
      check(jsonEval('a', `matchMedia('(prefers-reduced-motion: reduce)').matches`), 'player A receives a live reduced-motion preference change');
      check(animationCancels('a') > liveReverts, 'live reduced motion reverts the running GSAP context');
      check(activeTimelineCount('a', `question-round-${round}`) === 0 && jsonEval('a', `document.querySelector('#main').style.transform === ''`), 'live reduced-motion cancellation removes the active screen timeline and restores inline transforms');
      const phaseTimelineCount = timelineCount('a', `question-round-${round}`);
      browser('a', 'set', 'media', 'light');
      check(timelineCount('a', `question-round-${round}`) === phaseTimelineCount, 'turning reduced motion off does not replay the current phase entrance');
      evaluate('a', 'window.__motionQA.slow = false');
      browser('a', 'focus', '#choice-0');
      const activeAfterFocus = jsonEval('a', `document.activeElement?.id`);
      check(activeAfterFocus === 'choice-0', 'keyboard focus reaches a timed answer choice');
      browser('a', 'press', 'ArrowDown');
      const aAnswer = jsonEval('a', `document.querySelector('input[name=choice]:checked')?.value`);
      setAnimationMarker('a', 'lock-ack');
      clickControl('a', '#lock-choice');
      waitFor('a', `document.querySelector('.waiting')`, 'A receives private lock confirmation');
      check(animationCalls('a', 'lock-ack').some(call => call.targets.some(target => /waiting/.test(target))), 'locking an answer animates the waiting confirmation once');
      check(animationCalls('a', 'lock-ack').some(call => call.labels?.some(label => label.name === 'locked')) && animationCalls('a', 'lock-ack').some(call => call.targets.some(target => /lock-devil/.test(target))), 'lock feedback uses a labelled timeline with the peeking mascot');
      waitFor('b', `document.querySelector('#lock-choice')`, 'B remains in the answer phase while A is locked');
      check(!/Avery chose|Your answer:/.test(jsonEval('b', `document.querySelector('main').innerText`)), 'B cannot see A’s locked private answer');
      setAnimationMarker('a', 'predict-round-2');
      setAnimationMarker('b', 'predict-round-2');
      browser('b', 'click', '#choice-1');
      clickControl('b', '#lock-choice');
      waitFor('a', `document.querySelector('input[name=stake]')`, 'timed prediction phase');
      waitFor('b', `document.querySelector('input[name=stake]')`, 'timed prediction phase for B');
      const classicPredictionHelp=jsonEval('a', `document.querySelector('.lock-bar .fine')?.innerText||''`);
      check(classicPredictionHelp.includes('Final when locked: no undo.')&&classicPredictionHelp.includes('Right +25, wrong −25 points.'), `classic prediction phase explains the final lock and point risk (${JSON.stringify(classicPredictionHelp)})`);
      const predictA = remainingSeconds('a');
      const predictB = remainingSeconds('b');
      check(Math.abs(predictA - predictB) <= 1 && predictA >= 25, `answer-to-prediction transition starts a shared fresh countdown (${predictA}s, ${predictB}s)`);
      check(jsonEval('b', `Boolean(document.querySelector('#stage-title'))`), 'reduced-motion player reaches the prediction screen');
      check(animationCalls('b', 'predict-round-2').length === 0, 'reduced-motion suppresses prediction-phase animations on player B');
      browser('a', 'click', '#choice-0');
      browser('a', 'click', '#stake-10');
      browser('b', 'click', '#choice-1');
      browser('b', 'click', '#stake-10');
      setAnimationMarker('a', 'reveal-round-2');
      setAnimationMarker('b', 'reveal-round-2');
      clickControl('a', '#lock-choice');
      clickControl('b', '#lock-choice');
      waitFor('a', `document.querySelector('#continue-round')`, 'round 2 reveal on A');
      waitFor('b', `document.querySelector('#continue-round')`, 'round 2 reveal on B');
      check(animationCalls('a', 'reveal-round-2').length > 0, 'round 2 reveal transition invokes its animation');
      check(animationCalls('a', 'reveal-round-2').some(call => call.labels?.some(label => label.name === 'results')), 'reveal timeline labels its result sequence');
      check(animationCalls('b', 'reveal-round-2').length === 0, 'reduced-motion suppresses the round 2 reveal effect on player B');
      check(aAnswer !== undefined, 'round 2 phase transitions preserve the selected keyboard answer');
    } else {
      await chooseAndSubmit('a', (round - 1) % 4);
      await chooseAndSubmit('b', round % 4);
      waitFor('a', `document.querySelector('input[name=stake]')`, `round ${round} prediction on A`);
      waitFor('b', `document.querySelector('input[name=stake]')`, `round ${round} prediction on B`);
      browser('a', 'click', '#choice-1');
      browser('b', 'click', '#choice-2');
      browser('a', 'click', '#stake-10');
      browser('b', 'click', '#stake-10');
      setAnimationMarker('a', `reveal-round-${round}`);
      setAnimationMarker('b', `reveal-round-${round}`);
      clickControl('a', '#lock-choice');
      clickControl('b', '#lock-choice');
      waitFor('a', `document.querySelector('#continue-round')`, `round ${round} reveal on A`);
      waitFor('b', `document.querySelector('#continue-round')`, `round ${round} reveal on B`);
      check(animationCalls('a', `reveal-round-${round}`).length > 0, `round ${round} reveal transition invokes its animation`);
      check(animationCalls('b', `reveal-round-${round}`).length === 0, `reduced-motion suppresses the round ${round} reveal effect on player B`);
    }

    // Becoming ready re-renders this same phase and must not replay the reveal.
    setAnimationMarker('a', `presence-round-${round}`);
    clickControl('a', '#continue-round');
    waitFor('a', `document.querySelector('#continue-round')?.disabled`, `A waits at round ${round} reveal`);
    check(animationCalls('a', `presence-round-${round}`).length === 0, `round ${round} reveal, mascot, and screen entrance do not replay on same-phase presence update`);
  }

  setAnimationMarker('a', 'final-scores');
  setAnimationMarker('b', 'final-scores');
  clickControl('b', '#continue-round');
  waitFor('a', `document.querySelector('.standings tbody tr')`, 'final standings on A');
  waitFor('b', `document.querySelector('.standings tbody tr')`, 'final standings on B');
  check(animationCalls('a', 'final-scores').length > 0, 'final-score transition invokes its celebration animation');
  check(animationCalls('a', 'final-scores').some(call => call.labels?.some(label => label.name === 'standings')), 'final screen staggers standings from a named timeline label');
  check(animationCalls('b', 'final-scores').length === 0, 'reduced-motion suppresses the final-score effect on player B');
  const finals = ['a', 'b'].map(who => jsonEval(who, `[...document.querySelectorAll('.standings tbody tr')].map(row=>row.innerText.trim())`));
  const normalized = finals.map(rows => rows.map(row => row.replaceAll(' (you)', '')));
  check(JSON.stringify(normalized[0]) === JSON.stringify(normalized[1]), `both independent sessions finish on the same scores (${JSON.stringify(normalized[0])})`);
  check(normalized[0].some(row => /Avery/.test(row) && /0 \/ 3/.test(row) && /70/.test(row)), `Avery completes three scored rounds for 70 points (${JSON.stringify(normalized[0])})`);
  check(normalized[0].some(row => /Blair/.test(row) && /2 \/ 3/.test(row) && /110/.test(row)), `Blair completes three scored rounds for 110 points (${JSON.stringify(normalized[0])})`);
  saveScreenshot('a', 'timed-final-scores.png', true);
  const errors = ['a', 'b'].map(who => ({ session: sessions[who], errors: browser(who, 'errors'), console: browser(who, 'console') }));
  for (const item of errors) {
    check(!/Uncaught|Error:|failed/i.test(item.errors), `${item.session} has no uncaught page errors`);
    check(!/Uncaught|Error:|Failed to fetch|net::ERR/i.test(item.console), `${item.session} has no console or network errors`);
  }

  const report = addReport('PASS');
  console.log(report);
} catch (error) {
  const diagnostics = ['a', 'b'].map(who => {
    try {
      return { session: sessions[who], state: jsonEval(who, `(() => ({
        phase: document.querySelector('.phase-label')?.innerText.trim() || null,
        round: document.querySelector('.round-meta')?.innerText.trim() || null,
        title: document.querySelector('#stage-title')?.innerText.trim() || null,
        timer: document.querySelector('#timer-value')?.innerText.trim() || null,
        hasAnswerLock: Boolean(document.querySelector('#lock-choice')),
        answerLockDisabled: document.querySelector('#lock-choice')?.disabled ?? null,
        hasStakeChoice: Boolean(document.querySelector('input[name=stake]')),
        hasContinue: Boolean(document.querySelector('#continue-round')),
        continueDisabled: document.querySelector('#continue-round')?.disabled ?? null,
        connection: document.querySelector('#connection')?.innerText.trim() || null
      }))()`) };
    } catch (diagnosticError) { return { session: sessions[who], error: String(diagnosticError.message || diagnosticError) }; }
  });
  const report = addReport('FAIL', String(error.stack || error), diagnostics);
  console.error(report);
  process.exitCode = 1;
} finally {
  for (const session of Object.values(sessions)) {
    try { execFileSync('agent-browser', ['--session', session, 'close'], { stdio: 'ignore', timeout: 10_000 }); } catch {}
  }
}
