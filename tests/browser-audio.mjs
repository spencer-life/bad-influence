import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const base = process.env.BASE_URL;
if (!base) throw new Error('Set BASE_URL to the local preview or deployed site.');
const target = process.env.QA_TARGET_LABEL || process.env.TARGET_KIND || base;
const out = resolve(process.env.QA_OUT || 'docs/qa-audio-local');
const prefix = `bad-influence-audio-${process.pid}`;
const sessions = { offline: `${prefix}-offline`, live: `${prefix}-realtime` };
const initFile = resolve('/tmp', `${prefix}-probe.js`);
const log = [];
const metrics = {};
const failedChecks = [];
let failure = null;
mkdirSync(out, { recursive: true });

function browser(who, ...args) {
  try {
    const options = { encoding: 'utf8', timeout: 60_000, stdio: ['pipe', 'pipe', 'pipe'] };
    const input = args[0] === 'eval' && args[1] === '--stdin' ? args.pop() : undefined;
    return execFileSync('agent-browser', ['--session', sessions[who], ...args], { ...options, input }).trim();
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`agent-browser ${sessions[who]} ${args.join(' ')} failed${detail ? `:\n${detail}` : ''}`, { cause: error });
  }
}

function evaluate(who, script) { return browser(who, 'eval', '--stdin', script); }
function jsonEval(who, expression) {
  const value = evaluate(who, `JSON.stringify(${expression})`);
  const parsed = JSON.parse(value);
  return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
}
function check(condition, message) {
  const item = `${condition ? 'PASS' : 'FAIL'} ${message}`;
  log.push(item);
  if (!condition) failedChecks.push(item);
}
function waitFor(who, expression, message, timeout = 18_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if (evaluate(who, `Boolean(${expression})`) === 'true') return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120);
  }
  throw new Error(`Timed out waiting for ${message}`);
}
function pause(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

const initScript = `(() => {
  try {
    localStorage.setItem('bad-influence:audio:music', 'true');
    localStorage.setItem('bad-influence:audio:effects', 'true');
  } catch {}
  const native = globalThis.AudioContext;
  const probe = globalThis.__audioSignalQA = { contexts: [], capture: {}, supported: Boolean(native) };
  if (!native) return;
  globalThis.AudioContext = new Proxy(native, {
    construct(target, args) {
      const context = Reflect.construct(target, args, target);
      const record = { context, buses: [], gainCount: 0 };
      probe.contexts.push(record);
      const createGain = context.createGain.bind(context);
      context.createGain = () => {
        const gain = createGain();
        if (record.gainCount++ < 2) {
          const analyser = context.createAnalyser();
          analyser.fftSize = 2048;
          const connect = gain.connect.bind(gain);
          let routed = false;
          gain.connect = (destination) => {
            if (destination !== context.destination) return connect(destination);
            connect(analyser);
            if (!routed) { analyser.connect(context.destination); routed = true; }
          };
          record.buses.push({ gain, analyser });
        }
        return gain;
      };
      return context;
    },
  });
  probe.sample = (name, duration = 4000, busIndex = 0) => {
    const record = probe.contexts.at(-1);
    const bus = record?.buses[busIndex];
    if (!record || !bus) throw new Error('AudioContext bus analyser was not attached');
    const samples = probe.capture[name] = { done: false, duration, busIndex, windows: [] };
    const data = new Float32Array(bus.analyser.fftSize);
    const started = performance.now();
    const loop = () => {
      bus.analyser.getFloatTimeDomainData(data);
      let sum = 0, peak = 0;
      for (const value of data) { sum += value * value; peak = Math.max(peak, Math.abs(value)); }
      samples.windows.push({ atMs: performance.now() - started, rms: Math.sqrt(sum / data.length), peak });
      if (performance.now() - started >= duration) { samples.done = true; return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
})()`;
writeFileSync(initFile, initScript);

const offlineHarness = `(() => {
  if (!globalThis.OfflineAudioContext) throw new Error('OfflineAudioContext is unavailable');
  const saved = { AudioContext: globalThis.AudioContext, setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
  const results = {};
  const running = [];
  let nextFrames = 5 * 48000;
  const timers = new Map();
  let nextTimer = 1;
  class ControlledAudioContext {
    constructor() {
      this.raw = new OfflineAudioContext(1, nextFrames, 48000);
      this.state = 'running';
      this.currentTime = 0;
      this.destination = this.raw.destination;
      this.gains = [];
      running.push(this);
    }
    createGain() { const gain = this.raw.createGain(); this.gains.push(gain); return gain; }
    createOscillator() { return this.raw.createOscillator(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
  }
  const oldMusic = localStorage.getItem('bad-influence:audio:music');
  const oldEffects = localStorage.getItem('bad-influence:audio:effects');
  function resetPreferences() {
    localStorage.setItem('bad-influence:audio:music', 'true');
    localStorage.setItem('bad-influence:audio:effects', 'true');
  }
  resetPreferences();
  globalThis.AudioContext = ControlledAudioContext;
  globalThis.setInterval = callback => { const id = nextTimer++; timers.set(id, callback); return id; };
  globalThis.clearInterval = id => timers.delete(id);

  async function moduleFor() {
    return import('/audio.js?audio-signal-qa=' + Date.now() + Math.random());
  }
  function pump(context, until, from = 0.22) {
    const ids = [...timers.keys()];
    for (let t = from; t <= until; t += 0.22) {
      context.currentTime = t;
      for (const id of ids) if (timers.has(id)) timers.get(id)();
    }
  }
  function summarize(buffer, start, end) {
    const channel = buffer.getChannelData(0);
    const lo = Math.max(0, Math.floor(start * buffer.sampleRate));
    const hi = Math.min(channel.length, Math.floor(end * buffer.sampleRate));
    let sum = 0, peak = 0;
    for (let i = lo; i < hi; i++) { const n = channel[i]; sum += n * n; peak = Math.max(peak, Math.abs(n)); }
    return { startSeconds: start, endSeconds: end, rms: Math.sqrt(sum / Math.max(1, hi - lo)), peak, frames: hi - lo };
  }
  async function finish(context, bands) {
    const rendered = await context.raw.startRendering();
    const result = Object.fromEntries(Object.entries(bands).map(([key, band]) => [key, summarize(rendered, ...band)]));
    for (const id of [...timers.keys()]) timers.delete(id);
    return result;
  }
  async function music(phase) {
    timers.clear(); nextFrames = 5 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase, roundId: 'r1' });
    await audio.unlock();
    const context = running.at(-1);
    pump(context, 4.62);
    const result = await finish(context, { steady: [1, 4.5], start: [0, 0.9], tail: [4.5, 5] });
    audio.dispose();
    return result;
  }
  async function cue(name) {
    timers.clear(); nextFrames = 1.4 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'lobby', roundId: 'r1' });
    await audio.unlock();
    if (name === 'lock') audio.cue('lock');
    else if (name === 'correct' || name === 'wrong') audio.update({ code: 'AUDIO', phase: 'reveal', roundId: 'r1', revealStepId: 'one', spotlight: { correct: name === 'correct' } });
    else audio.update({ code: 'AUDIO', phase: 'finished', roundId: 'r1' });
    const context = running.at(-1);
    const result = await finish(context, { body: [0.015, 0.8], attack: [0.015, 0.12], tail: [0.12, 0.65] });
    audio.dispose();
    return result;
  }
  async function mutedMusicWithLock() {
    timers.clear(); nextFrames = 1.4 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1' });
    await audio.unlock();
    audio.toggleMusic();
    audio.cue('lock');
    const context = running.at(-1);
    const output = await finish(context, { effects: [0.015, 0.8] });
    const result = { state: audio.getState(), musicBusGain: context.gains[0]?.gain.value, output };
    audio.dispose();
    return result;
  }
  async function overlapLock() {
    timers.clear(); nextFrames = 5 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1' });
    await audio.unlock();
    const context = running.at(-1);
    pump(context, 1.32);
    context.currentTime = 1.32;
    audio.cue('lock');
    pump(context, 4.62, 1.54);
    const result = await finish(context, { combined: [1.25, 1.95], lockAttack: [1.32, 1.42] });
    audio.dispose();
    return result;
  }
  async function musicMuted() {
    timers.clear(); nextFrames = 5 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1' });
    await audio.unlock();
    audio.toggleMusic();
    const context = running.at(-1);
    pump(context, 4.62);
    const output = await finish(context, { quiet: [1, 4.5] });
    const result = { state: audio.getState(), musicBusGain: context.gains[0]?.gain.value, output };
    audio.dispose();
    return result;
  }
  async function effectsMuted() {
    timers.clear(); nextFrames = 1.4 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1' });
    await audio.unlock();
    audio.toggleMusic();
    audio.toggleEffects();
    audio.cue('lock');
    const context = running.at(-1);
    const output = await finish(context, { quiet: [0.015, 0.8] });
    const result = { state: audio.getState(), musicBusGain: context.gains[0]?.gain.value, effectsBusGain: context.gains[1]?.gain.value, output };
    audio.dispose();
    return result;
  }
  async function pausedMusic() {
    timers.clear(); nextFrames = 5 * 48000;
    resetPreferences();
    const { createGameAudio } = await moduleFor();
    const audio = createGameAudio();
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1' });
    await audio.unlock();
    const context = running.at(-1);
    pump(context, 2.2);
    const pause = context.raw.suspend(2.4);
    const rendering = context.raw.startRendering();
    await pause;
    context.currentTime = context.raw.currentTime;
    audio.update({ code: 'AUDIO', phase: 'answer', roundId: 'r1', paused: true });
    await context.raw.resume();
    const rendered = await rendering;
    const result = {
      state: audio.getState(),
      musicBusGain: context.gains[0]?.gain.value,
      beforePause: summarize(rendered, 0.5, 2.2),
      afterPause: summarize(rendered, 3.1, 4.8),
    };
    audio.dispose();
    return result;
  }

  return (async () => {
    try {
      results.music = {};
      for (const phase of ['answer', 'predict', 'exposure']) results.music[phase] = await music(phase);
      results.cues = {};
      for (const cueName of ['lock', 'correct', 'wrong', 'final']) results.cues[cueName] = await cue(cueName);
      results.mutedMusic = await musicMuted();
      results.effectsWithMusicMuted = await mutedMusicWithLock();
      results.overlapLock = await overlapLock();
      results.mutedEffects = await effectsMuted();
      results.pausedMusic = await pausedMusic();
      return results;
    } finally {
      globalThis.AudioContext = saved.AudioContext;
      globalThis.setInterval = saved.setInterval;
      globalThis.clearInterval = saved.clearInterval;
      if (oldMusic === null) localStorage.removeItem('bad-influence:audio:music'); else localStorage.setItem('bad-influence:audio:music', oldMusic);
      if (oldEffects === null) localStorage.removeItem('bad-influence:audio:effects'); else localStorage.setItem('bad-influence:audio:effects', oldEffects);
    }
  })();
})()`;

function report(result, failed) {
  const reportText = [
    '# Browser audio signal verification', '',
    `Target: <${base}>`, `Target label: ${target}`, `Date: ${new Date().toISOString()}`,
    `Repository HEAD: ${execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}`,
    `Working-tree audio.js SHA-256: ${createHash('sha256').update(readFileSync('public/audio.js')).digest('hex')}`,
    `Served audio.js SHA-256: ${metrics.servedAudioSha256 || 'not measured'}`,
    'Tool: agent-browser named headless Chromium sessions. Signal samples come from browser Web Audio nodes; they do not measure speaker hardware or human perception.', '',
    '## Result', '', ...(result === 'PASS' ? log.map(item => `- ${item}`) : ['FAIL', '', ...log.map(item => `- ${item}`)]),
    '', '## Measurements', '', '```json', JSON.stringify(metrics, null, 2), '```',
    ...(failed ? ['', 'Failure:', '', '```text', failed, '```'] : []),
    '', '## Method and limits', '',
    '- `OfflineAudioContext` renders the same-origin served `audio.js` oscillator/gain graph at 48 kHz. A controlled clock advances the existing interval scheduler; phase beds render for five seconds. Cue cases start in lobby with no music voices, while a separate lock-overlap case starts the cue at 1.32 seconds on an already playing answer bed. Pause uses an actual offline render suspension at 2.4 seconds, then resumes after the app receives the paused view.',
    '- A separately instrumented live demo captures the real `AudioContext` music/effects buses through `AnalyserNode` during answer and prediction after the Try solo demo click invokes the app’s audio unlock path, and captures a lock cue. The analyser tap replaces the same bus-to-destination connection, so it does not add a parallel gain path.',
    '- Offline RMS is computed over contiguous rendered samples. Realtime RMS is the arithmetic mean of overlapping 2048-sample analyser windows collected on animation frames. Thresholds: steady music RMS 0.015–0.10, peak below 0.65; isolated cue peak above 0.08 with signal in its tail window; mute and pause residual RMS below 0.001.',
    '- Browser: agent-browser Chromium. This does not exercise Microsoft Edge itself, device speaker/headphone volume, OS mixer settings, or human listening. No claim of subjective loudness or musical quality is made.',
    '- The solo demo is local simulation. No room credentials or private game state are recorded.', '',
  ].join('\n');
  writeFileSync(resolve(out, 'browser-audio.md'), reportText);
  return reportText;
}

try {
  browser('offline', 'open', `${base}/?audio-signal-offline=${Date.now()}`);
  browser('offline', 'wait', 'body');
  evaluate('offline', `void fetch('/audio.js?audio-signal-hash='+Date.now()).then(async response=>{const bytes=await response.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);window.__audioSignalServedHash=[...new Uint8Array(digest)].map(value=>value.toString(16).padStart(2,'0')).join('')}).catch(error=>{window.__audioSignalHashError=String(error)})`);
  waitFor('offline', 'window.__audioSignalServedHash || window.__audioSignalHashError', 'served module digest');
  metrics.servedAudioSha256 = jsonEval('offline', 'window.__audioSignalServedHash || null');
  check(Boolean(metrics.servedAudioSha256), `served audio.js digest is available (${metrics.servedAudioSha256 || 'unavailable'})`);
  evaluate('offline', `void (${offlineHarness}).then(value=>{window.__audioSignalOfflineResult=value},error=>{window.__audioSignalOfflineError=String(error?.stack||error)}); 'started'`);
  waitFor('offline', 'window.__audioSignalOfflineResult || window.__audioSignalOfflineError', 'offline signal renders', 30_000);
  const offline = jsonEval('offline', 'window.__audioSignalOfflineResult');
  metrics.offline = offline;
  check(!jsonEval('offline', 'window.__audioSignalOfflineError || null'), 'offline browser rendered the module without an error');
  for (const phase of ['answer', 'predict', 'exposure']) {
    const { steady } = offline.music[phase];
    check(steady.rms >= 0.015 && steady.rms <= 0.10 && steady.peak < 0.65,
      `${phase} music steady output meets the signal floor and peak cap (RMS ${steady.rms.toFixed(4)}, peak ${steady.peak.toFixed(4)})`);
  }
  for (const cueName of ['lock', 'correct', 'wrong', 'final']) {
    const cue = offline.cues[cueName];
    check(cue.body.peak > 0.08 && cue.tail.rms > 0.0001,
      `${cueName} cue clears the rendered level floor and tail sample threshold (peak ${cue.body.peak.toFixed(4)}, tail RMS ${cue.tail.rms.toFixed(4)})`);
  }
  check(offline.overlapLock.combined.rms >= 0.015
    && offline.overlapLock.combined.peak > offline.music.answer.steady.peak * 1.5
    && offline.overlapLock.combined.peak < 0.65,
    `lock cue overlaps steady answer music above the floor and below clipping (RMS ${offline.overlapLock.combined.rms.toFixed(4)}, peak ${offline.overlapLock.combined.peak.toFixed(4)})`);
  check(offline.cues.final.body.peak < 0.65,
    `finale cue stays below clipping (peak ${offline.cues.final.body.peak.toFixed(4)})`);
  check(!offline.mutedMusic.state.music && offline.mutedMusic.musicBusGain === 0 && offline.mutedMusic.output.quiet.rms < 0.001,
    `music mute drives its gain to zero and silences its phase bed (RMS ${offline.mutedMusic.output.quiet.rms.toFixed(6)})`);
  check(!offline.effectsWithMusicMuted.state.music && offline.effectsWithMusicMuted.musicBusGain === 0 && offline.effectsWithMusicMuted.output.effects.peak > 0.08,
    `effects remain audible while the music bus is muted (music gain ${offline.effectsWithMusicMuted.musicBusGain}, effects peak ${offline.effectsWithMusicMuted.output.effects.peak.toFixed(4)})`);
  check(!offline.mutedEffects.state.effects && offline.mutedEffects.musicBusGain === 0 && offline.mutedEffects.effectsBusGain === 0 && offline.mutedEffects.output.quiet.rms < 0.001,
    `effects mute suppresses cues with both buses at zero (RMS ${offline.mutedEffects.output.quiet.rms.toFixed(6)})`);
  check(offline.pausedMusic.state.music && offline.pausedMusic.beforePause.rms >= 0.015 && offline.pausedMusic.afterPause.rms < 0.001,
    `pause transitions from measured playing music to silence (before RMS ${offline.pausedMusic.beforePause.rms.toFixed(4)}, after ${offline.pausedMusic.afterPause.rms.toFixed(6)})`);

  browser('live', 'open', `${base}/?audio-signal-realtime=${Date.now()}`, '--init-script', initFile);
  browser('live', 'wait', '#try-demo');
  browser('live', 'set', 'viewport', '1280', '900');
  browser('live', 'click', '#try-demo');
  waitFor('live', `document.querySelector('#lock-choice') && __audioSignalQA.contexts.length > 0 && __audioSignalQA.contexts[0].context.state === 'running'`, 'enabled demo answer phase');
  check(jsonEval('live', `({available:__audioSignalQA.supported,contexts:__audioSignalQA.contexts.length,buses:__audioSignalQA.contexts[0]?.buses.length})`).available,
    'real AudioContext and analyser probes are available in this Chromium run');
  const answerBus = jsonEval('live', `__audioSignalQA.contexts[0].buses.length`);
  check(answerBus === 2, `live app audio context exposes the separate music/effects buses (${answerBus})`);
  evaluate('live', `__audioSignalQA.sample('answer', 4200, 0)`);
  waitFor('live', '__audioSignalQA.capture.answer?.done', 'four-second live answer bus capture', 10_000);
  const liveAnswer = jsonEval('live', `__audioSignalQA.capture.answer.windows`);
  const answerWindows = liveAnswer.filter(item => item.atMs > 500);
  const answerMean = answerWindows.reduce((sum, item) => sum + item.rms, 0) / Math.max(1, answerWindows.length);
  const answerPeak = Math.max(0, ...answerWindows.map(item => item.peak));
  metrics.realtime = { answer: { sampledWindows: answerWindows.length, meanRms: answerMean, maxPeak: answerPeak } };
  check(answerWindows.length > 40 && answerMean >= 0.015 && answerMean <= 0.10 && answerPeak < 0.65,
    `live answer music mean clears the signal floor and peak cap (RMS ${answerMean.toFixed(4)}, peak ${answerPeak.toFixed(4)})`);

  browser('live', 'click', '#choice-0');
  const beforeLockTitle = jsonEval('live', `document.querySelector('#stage-title')?.innerText`);
  const lockScript = `(() => {const start=performance.now();const output={done:false,windows:[]};__audioSignalQA.capture.lock=output;const analyser=__audioSignalQA.contexts[0].buses[1].analyser;const data=new Float32Array(analyser.fftSize);function tick(){analyser.getFloatTimeDomainData(data);let sum=0,peak=0;for(const value of data){sum+=value*value;peak=Math.max(peak,Math.abs(value))}output.windows.push({atMs:performance.now()-start,rms:Math.sqrt(sum/data.length),peak});if(performance.now()-start>1800){output.done=true;return}requestAnimationFrame(tick)}requestAnimationFrame(tick)})()`;
  evaluate('live', lockScript);
  browser('live', 'click', '#lock-choice');
  waitFor('live', `document.querySelector('#stage-title')?.innerText !== ${JSON.stringify(beforeLockTitle)}`, 'demo advances after locking answer');
  waitFor('live', '__audioSignalQA.capture.lock?.done', 'live lock cue capture', 5000);
  const lockWindows = jsonEval('live', '__audioSignalQA.capture.lock.windows');
  const lockPeak = Math.max(0, ...lockWindows.map(item => item.peak));
  const lockMean = lockWindows.reduce((sum, item) => sum + item.rms, 0) / Math.max(1, lockWindows.length);
  metrics.realtime.lock = { sampledWindows: lockWindows.length, meanRms: lockMean, maxPeak: lockPeak };
  check(lockPeak > 0.08, `live lock effect peak clears the rendered signal floor (${lockPeak.toFixed(4)})`);

  for (let i = 0; i < 4; i++) {
    const oldTitle = jsonEval('live', `document.querySelector('#stage-title')?.innerText`);
    browser('live', 'click', '#choice-0');
    browser('live', 'click', '#lock-choice');
    if (i < 3) waitFor('live', `document.querySelector('#stage-title')?.innerText !== ${JSON.stringify(oldTitle)}`, `demo answer ${i + 3}`);
  }
  waitFor('live', 'document.querySelector("#stake-10")', 'demo prediction phase');
  evaluate('live', `__audioSignalQA.sample('predict', 4200, 0)`);
  waitFor('live', '__audioSignalQA.capture.predict?.done', 'four-second live prediction bus capture', 10_000);
  const livePredict = jsonEval('live', '__audioSignalQA.capture.predict.windows');
  const predictWindows = livePredict.filter(item => item.atMs > 500);
  const predictMean = predictWindows.reduce((sum, item) => sum + item.rms, 0) / Math.max(1, predictWindows.length);
  const predictPeak = Math.max(0, ...predictWindows.map(item => item.peak));
  metrics.realtime.predict = { sampledWindows: predictWindows.length, meanRms: predictMean, maxPeak: predictPeak };
  check(predictWindows.length > 40 && predictMean >= 0.015 && predictMean <= 0.10 && predictPeak < 0.65,
    `live prediction music mean clears the signal floor and peak cap (RMS ${predictMean.toFixed(4)}, peak ${predictPeak.toFixed(4)})`);
  check(!/Uncaught|TypeError|NotAllowedError/i.test(browser('live', 'errors')), 'no browser-side audio or application errors were reported');
} catch (error) {
  failure = error.stack || String(error);
} finally {
  for (const who of Object.keys(sessions)) {
    try { browser(who, 'close'); } catch {}
  }
  try { rmSync(initFile, { force: true }); } catch {}
  if (failedChecks.length) failure = [...failedChecks, failure].filter(Boolean).join('\n');
  const result = failure ? 'FAIL' : 'PASS';
  const reportText = report(result, failure);
  process.stdout.write(`${reportText}\n`);
  if (failure) process.exitCode = 1;
}
