import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const base = process.env.BASE_URL || 'http://127.0.0.1:8790';
const out = resolve(process.env.QA_OUT || 'docs/qa-current');
const shots = resolve(out, 'screenshots');
const sessions = { a: 'bad-influence-qa-a', b: 'bad-influence-qa-b', display: 'bad-influence-qa-display' };
const log = [];
let localServer;
const recording = process.env.QA_RECORD ? resolve(process.env.QA_RECORD) : null;
let recordingStarted = false;
mkdirSync(shots, { recursive: true });
if (recording) mkdirSync(dirname(recording), { recursive: true });

function browser(who, ...args) {
  const session = sessions[who];
  try {
    // agent-browser computes pointer clicks at the viewport center. A partly
    // clipped button can therefore report success without receiving the click.
    if (['click', 'check'].includes(args[0]) && args[1]) {
      execFileSync('agent-browser', ['--session', session, 'wait', '--fn',
        "document.getAnimations().every(a=>a.playState!=='running') && (!globalThis.gsap || !gsap.globalTimeline.getChildren(true,true,true).some(a=>a.isActive()))"], {
        encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
      });
      execFileSync('agent-browser', ['--session', session, 'scrollintoview', args[1]], {
        encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    return execFileSync('agent-browser', ['--session', session, ...args], {
      encoding: 'utf8', timeout: 45_000, stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`agent-browser ${session} ${args.join(' ')} failed${detail ? `:\n${detail}` : ''}`, { cause: error });
  }
}

function check(condition, message) {
  assert.ok(condition, message);
  log.push(`PASS ${message}`);
}

function evaluate(who, script) {
  return browser(who, 'eval', script);
}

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

function snapshotScores(who) {
  return jsonEval(who, `[...document.querySelectorAll('tbody tr')].map(row => row.innerText.trim())`);
}

function saveScreenshot(who, name, full = false) {
  browser(who, 'screenshot', ...(full ? ['--full'] : []), resolve(shots, name));
}

function checkStructure(who, label) {
  const state = jsonEval(who, `(() => {
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
    return { duplicates: ids.filter((id, index) => ids.indexOf(id) !== index) };
  })()`);
  check(state.duplicates.length === 0, `${label} has unique DOM ids${state.duplicates.length ? ` (${state.duplicates.join(', ')})` : ''}`);
}

function checkMascot(who, label, selector = 'main') {
  waitFor(who, `(() => {
    const root = document.querySelector(${JSON.stringify(selector)});
    const images = [...(root?.querySelectorAll('.mascot-art img') || [])];
    return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0);
  })()`, `${label} mascot artwork to load`);
  const state = jsonEval(who, `(() => {
    const root = document.querySelector(${JSON.stringify(selector)});
    const art = [...(root?.querySelectorAll('.mascot-art') || [])];
    const images = art.flatMap(wrapper => [...wrapper.querySelectorAll('img')].map(image => ({
      src: new URL(image.getAttribute('src'), location.href).pathname,
      alt: image.getAttribute('alt'),
      hidden: wrapper.getAttribute('aria-hidden') === 'true',
      loaded: image.complete && image.naturalWidth > 0,
      width: image.naturalWidth
    })));
    return { images };
  })()`);
  check(state.images.length > 0, `${label} contains the illustrated mascot`);
  check(state.images.every(image => /^\/assets\/devil-(stand|jump|peek)\.webp$/.test(image.src) && image.loaded && image.width > 0), `${label} mascot artwork loads from the local pose assets`);
  check(state.images.every(image => image.alt === '' && image.hidden), `${label} mascot art is decorative and has empty alternative text`);
  checkStructure(who, label);
}

try {
  if (!process.env.BASE_URL) {
    localServer = spawn(process.execPath, ['server.mjs'], {
      env: { ...process.env, HOST: '127.0.0.1', PORT: '8790' },
      stdio: 'ignore',
    });
    const until = Date.now() + 10_000;
    let ready = false;
    while (Date.now() < until && !ready) {
      if (localServer.exitCode !== null) throw new Error(`Local server exited with ${localServer.exitCode}`);
      try { ready = (await fetch(base)).ok; } catch {}
      if (!ready) await new Promise(resolve => setTimeout(resolve, 150));
    }
    assert.ok(ready, `Local server did not become available at ${base}`);
  }
  browser('a', 'open', base);
  browser('a', 'wait', '#entry-form');
  browser('a', 'set', 'viewport', '1440', '900');
  if (recording) {
    browser('a', 'record', 'start', recording);
    recordingStarted = true;
  }
  checkMascot('a', 'home');
  checkMascot('a', 'wordmark logo', '#brand-home');
  browser('a', 'set', 'viewport', '320', '800');
  const mobile = jsonEval('a', `({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,mainWidth:document.querySelector('main').getBoundingClientRect().width})`);
  saveScreenshot('a', 'home-320px.png', true);
  check(mobile.width === 320 && mobile.scrollWidth <= 320, `320px home has no horizontal overflow (${JSON.stringify(mobile)})`);
  browser('a', 'set', 'viewport', '1440', '900');
  saveScreenshot('a', 'home-desktop.png', true);

  browser('a', 'fill', '#player-name', 'Avery');
  browser('a', 'select', '#pack', 'mild');
  browser('a', 'select', '#rounds', '4');
  browser('a', 'click', '#enter-room');
  waitFor('a', `document.querySelector('#start-game')`, 'host lobby');
  const code = jsonEval('a', `document.querySelector('.join-code').textContent.trim()`);
  assert.match(code, /^[A-Z2-9]{6}$/);
  log.push(`Room created with code ${code}.`);

  browser('b', 'open', base);
  browser('b', 'set', 'viewport', '1440', '900');
  browser('b', 'wait', '#tab-join');
  browser('b', 'click', '#tab-join');
  browser('b', 'fill', '#player-name', 'Blair');
  browser('b', 'fill', '#room-code', code);
  browser('b', 'click', '#enter-room');
  waitFor('b', `document.querySelector('#accept-tone')`, 'second player lobby');
  checkMascot('a', 'host lobby');
  checkMascot('b', 'guest lobby');

  browser('a', 'reload');
  browser('b', 'reload');
  waitFor('a', `document.querySelector('#start-game')`, 'host seat after refresh');
  waitFor('b', `document.querySelector('#accept-tone')`, 'guest seat after refresh');
  check(jsonEval('a', `document.querySelectorAll('.person').length`) === 2, 'refresh preserves two distinct player seats');
  saveScreenshot('a', 'lobby-after-refresh.png', true);

  browser('a', 'check', '#accept-tone');
  browser('b', 'check', '#accept-tone');
  waitFor('a', `document.querySelectorAll('.person')[1]?.innerText.includes('Ready')`, 'both players accepted tone');
  browser('a', 'click', '#start-game');
  waitFor('a', `document.querySelector('#lock-choice')`, 'first answer screen');
  waitFor('b', `document.querySelector('#lock-choice')`, 'first answer screen on player B');
  checkMascot('a', 'host answer screen');
  checkMascot('b', 'guest answer screen');
  browser('a', 'set', 'viewport', '320', '800');
  const gameMobile = jsonEval('a', `({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,mainWidth:document.querySelector('main').getBoundingClientRect().width})`);
  saveScreenshot('a', 'answer-320px.png', true);
  check(gameMobile.width === 320 && gameMobile.scrollWidth <= 320, `320px answer screen has no horizontal overflow (${JSON.stringify(gameMobile)})`);
  browser('a', 'set', 'viewport', '1440', '900');
  saveScreenshot('a', 'answer-desktop.png', true);

  // Round 1: exercise native radio keyboard navigation with an actual ArrowDown key.
  browser('a', 'focus', '#choice-0');
  browser('a', 'press', 'ArrowDown');
  let keyboardChoice = jsonEval('a', `document.querySelector('input[name=choice]:checked')?.value ?? null`);
  check(keyboardChoice === '1', `native radio ArrowDown selects the next option (selected ${keyboardChoice})`);
  if (keyboardChoice !== '1') browser('a', 'click', '#choice-1');
  browser('a', 'click', '#lock-choice');
  waitFor('a', `document.querySelector('.waiting')`, 'Avery answer locked');

  // The display is an independent session and receives public game state only.
  browser('display', 'open', `${base}/?room=${code}&display=1`);
  browser('display', 'set', 'viewport', '1440', '900');
  waitFor('display', `document.querySelector('.display-label')`, 'read-only display');
  const displayPrivacy = jsonEval('display', `({lock:!!document.querySelector('#lock-choice'),skip:!!document.querySelector('#skip-prompt'),own:!!document.querySelector('.own-answer'),enabledChoices:[...document.querySelectorAll('input[name=choice]')].some(x=>!x.disabled),displayText:document.querySelector('main').innerText})`);
  check(!displayPrivacy.lock && !displayPrivacy.skip && !displayPrivacy.own && !displayPrivacy.enabledChoices,
    'display has disabled choices and no answer, prediction, or skip controls');
  check(!/Avery chose|Blair chose|Your answer:/i.test(displayPrivacy.displayText), 'display does not render a private answer label');
  checkMascot('display', 'read-only display question');
  saveScreenshot('display', 'display-answer-private.png', true);

  const stakes = [10, 25, 50, 25];
  const answersA = [1, 0, 1, 2];
  const answersB = [1, 1, 2, 3];
  for (let round = 0; round < 4; round++) {
    if (round > 0) {
      browser('a', 'click', '#continue-round');
      browser('b', 'click', '#continue-round');
      waitFor('a', `document.querySelector('#lock-choice')`, `round ${round + 1} answer for A`);
      waitFor('b', `document.querySelector('#lock-choice')`, `round ${round + 1} answer for B`);
      checkStructure('a', `round ${round + 1} answer on A`);
      checkStructure('b', `round ${round + 1} answer on B`);
    }
    const aAnswer = answersA[round];
    const bAnswer = answersB[round];
    if (round > 0 || keyboardChoice !== String(aAnswer)) browser('a', 'click', `#choice-${aAnswer}`);
    if (round === 0) browser('b', 'click', `#choice-${bAnswer}`);
    else browser('b', 'click', `#choice-${bAnswer}`);
    if (round > 0) browser('a', 'click', '#lock-choice');
    browser('b', 'click', '#lock-choice');
    waitFor('a', `document.querySelector('input[name=stake]')`, `round ${round + 1} prediction for A`);
    waitFor('b', `document.querySelector('input[name=stake]')`, `round ${round + 1} prediction for B`);
    browser('a', 'click', `#choice-${bAnswer}`);
    browser('a', 'click', `#stake-${stakes[round]}`);
    browser('b', 'click', `#choice-${(aAnswer + 1) % 4}`);
    browser('b', 'click', `#stake-${stakes[round]}`);
    browser('a', 'click', '#lock-choice');
    browser('b', 'click', '#lock-choice');
    waitFor('a', `document.querySelector('#continue-round')`, `round ${round + 1} reveal on A`);
    waitFor('b', `document.querySelector('#continue-round')`, `round ${round + 1} reveal on B`);
    if (round === 0) {
      checkMascot('a', 'reveal screen');
      checkMascot('b', 'reveal screen on player B');
    }
    const revealA = jsonEval('a', `({round:document.querySelector('.round-meta').innerText,results:[...document.querySelectorAll('.result')].map(x=>x.innerText),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
    const revealB = jsonEval('b', `({round:document.querySelector('.round-meta').innerText,results:[...document.querySelectorAll('.result')].map(x=>x.innerText),scores:[...document.querySelectorAll('.mini-player')].map(x=>x.innerText)})`);
    const normalize = value => value.replaceAll(' (you)', '');
    check(revealA.round === revealB.round && JSON.stringify(revealA.results.map(normalize)) === JSON.stringify(revealB.results.map(normalize)), `round ${round + 1} reveals agree in both browser sessions`);
    check(revealA.results.length === 2 && revealA.results.some(x => x.includes(`+${stakes[round]}`)) && revealA.results.some(x => x.includes(`−${stakes[round]}`)), `round ${round + 1} scores one correct and one incorrect prediction`);
    if (round === 0) saveScreenshot('a', 'round-1-reveal.png', true);
    log.push(`Round ${round + 1}: Avery predicts Blair correctly for +${stakes[round]}; Blair misses Avery for −${stakes[round]}.`);
  }

  browser('a', 'click', '#continue-round');
  browser('b', 'click', '#continue-round');
  waitFor('a', `document.querySelector('.standings tbody tr')`, 'final scores in A');
  waitFor('b', `document.querySelector('.standings tbody tr')`, 'final scores in B');
  checkMascot('a', 'final screen on player A');
  checkMascot('b', 'final screen on player B');
  const finalA = snapshotScores('a');
  const finalB = snapshotScores('b');
  const normalize = value => value.replaceAll(' (you)', '');
  check(JSON.stringify(finalA.map(normalize)) === JSON.stringify(finalB.map(normalize)), `final standings agree between independent sessions (${JSON.stringify(finalA.map(normalize))})`);
  check(finalA.some(row => /Avery/.test(row) && /4 \/ 4/.test(row) && /210/.test(row)), 'Avery finishes 4/4 at 210 points');
  check(finalA.some(row => /Blair/.test(row) && /0 \/ 4/.test(row) && /-10/.test(row)), 'Blair finishes 0/4 at -10 points');
  saveScreenshot('a', 'final-scores-a.png', true);
  saveScreenshot('b', 'final-scores-b.png', true);

  for (const who of ['a', 'b', 'display']) {
    const errors = browser(who, 'errors');
    const console = browser(who, 'console');
    check(!/Uncaught|Error:|failed/i.test(errors), `${sessions[who]} has no uncaught page errors`);
    check(!/Uncaught|Error:|Failed to fetch|net::ERR/i.test(console), `${sessions[who]} has no console errors or failed network requests`);
  }

  const report = [
    '# Current browser verification', '',
    `Target: <${base}>`, `Date: ${new Date().toISOString()}`, 'Tool: agent-browser CLI 0.38.1, independent named headless sessions.',
    ...(recording ? [`Gameplay recording: \`${recording}\`.`] : []),
    `Tested code state: current working tree at execution time. Target type: ${process.env.QA_TARGET_LABEL || process.env.TARGET_KIND || base}.`, '',
    '## Result', '', ...log.map(item => `- ${item}`), '',
    'Screenshots: `screenshots/` (home and game at desktop and 320px, refreshed lobby, read-only display, round 1 reveal, final scores from both sessions).', '',
    'No session credentials or private local storage values are recorded.', '',
    '## Limits', '',
    ...(process.env.BASE_URL ? [] : ['- This verifies the single-process in-memory Node server over loopback; it does not verify Cloudflare, deployed hosting, cross-network browser access, or server restart persistence.']),
    '- Browser console/error checks are scoped to these three sessions and this completed four-round run.',
    '- The optional display was checked during a private-answer interval for disabled answer choices and absent submission/skip/answer UI.', '',
  ].join('\n');
  writeFileSync(resolve(out, 'browser-game.md'), report);
  console.log(report);
} catch (error) {
  const report = [
    '# Current browser verification', '', `Target: <${base}>`, `Date: ${new Date().toISOString()}`,
    'Result: FAIL', '', 'Checks reached:', ...log.map(item => `- ${item}`), '',
    'Failure:', '```', String(error.stack || error), '```', '',
    'Screenshots already collected remain in `screenshots/`. No session credentials or private storage values are recorded.', '',
  ].join('\n');
  writeFileSync(resolve(out, 'browser-game.md'), report);
  console.error(report);
  process.exitCode = 1;
} finally {
  if (recordingStarted) {
    try { browser('a', 'record', 'stop'); } catch {}
  }
  for (const session of Object.values(sessions)) {
    try { execFileSync('agent-browser', ['--session', session, 'close'], { stdio: 'ignore', timeout: 10_000 }); } catch {}
  }
  if (localServer && localServer.exitCode === null) localServer.kill('SIGTERM');
}
