import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameAudio } from '../public/audio.js';

function audioHarness({ unavailable = false, resumeRejects = false, constructorThrows = false } = {}) {
  const prior = {
    AudioContext: globalThis.AudioContext,
    webkitAudioContext: globalThis.webkitAudioContext,
    localStorage: globalThis.localStorage,
    document: globalThis.document,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
  };
  const values = new Map();
  const listeners = new Map();
  const intervals = new Map();
  const oscillators = [];
  const gains = [];
  let context;
  class FakeParam {
    value = 0;
    events = [];
    cancelScheduledValues(time) { this.events.push(['cancel', time]); }
    setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); }
    linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['linear', value, time]); }
    exponentialRampToValueAtTime(value, time) { this.value = value; this.events.push(['exponential', value, time]); }
  }
  class FakeGain {
    constructor() { this.gain = new FakeParam(); this.connections = []; this.disconnected = false; gains.push(this); }
    connect(target) { this.connections.push(target); }
    disconnect() { this.disconnected = true; }
  }
  class FakeOscillator {
    constructor() { this.frequency = new FakeParam(); this.started = null; this.stopped = null; this.disconnected = false; oscillators.push(this); }
    connect(target) { this.target = target; }
    start(time) { this.started = time; }
    stop(time) { this.stopped = time; }
    disconnect() { this.disconnected = true; }
  }
  class FakeContext {
    constructor() {
      if (constructorThrows) throw new Error('unavailable');
      context = this;
      this.currentTime = 0;
      this.state = 'suspended';
      this.destination = {};
      this.closed = false;
      this.suspends = 0;
      this.resumes = 0;
    }
    createGain() { return new FakeGain(); }
    createOscillator() { return new FakeOscillator(); }
    resume() {
      this.resumes += 1;
      if (resumeRejects) return Promise.reject(new Error('blocked'));
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() { this.suspends += 1; this.state = 'suspended'; return Promise.resolve(); }
    close() { this.closed = true; this.state = 'closed'; return Promise.resolve(); }
  }
  globalThis.AudioContext = unavailable ? undefined : FakeContext;
  globalThis.webkitAudioContext = undefined;
  globalThis.localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
  globalThis.document = {
    hidden: false,
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name, callback) { if (listeners.get(name) === callback) listeners.delete(name); },
  };
  let nextIntervalId = 1;
  globalThis.setInterval = callback => {
    const id = nextIntervalId++;
    intervals.set(id, callback);
    return id;
  };
  globalThis.clearInterval = id => intervals.delete(id);
  return {
    values, listeners, oscillators, gains, intervals,
    document: globalThis.document,
    get context() { return context; },
    restore() {
      globalThis.AudioContext = prior.AudioContext;
      globalThis.webkitAudioContext = prior.webkitAudioContext;
      globalThis.localStorage = prior.localStorage;
      globalThis.document = prior.document;
      globalThis.setInterval = prior.setInterval;
      globalThis.clearInterval = prior.clearInterval;
    },
  };
}

test('unavailable Web Audio and rejected gesture unlock fail without breaking the API', async () => {
  for (const options of [{ unavailable: true }, { constructorThrows: true }, { resumeRejects: true }]) {
    const harness = audioHarness(options);
    try {
      const audio = createGameAudio();
      audio.update({ code: 'ROOM', phase: 'answer', roundId: 'r1' });
      const state = await audio.unlock();
      assert.equal(state.unlocked, false);
      audio.cue('lock');
      audio.toggleMusic();
      audio.toggleEffects();
      audio.dispose();
      assert.equal(audio.getState().unlocked, false);
    } finally { harness.restore(); }
  }
});

test('music and effects preferences persist separately and audio waits for an explicit gesture', async () => {
  const harness = audioHarness();
  try {
    const audio = createGameAudio();
    assert.deepEqual(audio.getState(), { music: true, effects: true, unlocked: false, available: true });
    audio.update({ code: 'ROOM', phase: 'answer', roundId: 'r1' });
    assert.equal(harness.context, undefined);
    assert.equal(audio.toggleMusic(), false);
    assert.equal(audio.toggleEffects(), false);
    assert.deepEqual([...harness.values], [
      ['bad-influence:audio:music', 'false'],
      ['bad-influence:audio:effects', 'false'],
    ]);
    await audio.unlock();
    assert.equal(audio.getState().unlocked, true);
    assert.equal(harness.context.resumes, 1);
    assert.equal(harness.oscillators.length, 0);
    audio.dispose();
  } finally { harness.restore(); }
});

test('snapshot repeats do not replay stage or reveal cues; result cues use spotlight only', async () => {
  const harness = audioHarness();
  try {
    const audio = createGameAudio();
    await audio.unlock();
    const base = { code: 'ROOM', roundId: 'r1', phase: 'answer' };
    audio.update(base); // Catch-up snapshot is silent.
    audio.update({ ...base, phase: 'predict' });
    const beforeReveal = harness.oscillators.length;
    audio.update({ ...base, phase: 'reveal', revealStepId: 'step-1', spotlight: { correct: true }, results: [{ correct: false }] });
    assert.equal(harness.oscillators.length, beforeReveal + 2);
    audio.update({ ...base, phase: 'reveal', revealStepId: 'step-1', spotlight: { correct: true }, results: [{ correct: false }] });
    assert.equal(harness.oscillators.length, beforeReveal + 2);
    audio.update({ ...base, phase: 'reveal', revealStepId: 'step-2', spotlight: { correct: true } });
    assert.equal(harness.oscillators.length, beforeReveal + 4);
    audio.update({ ...base, phase: 'reveal', revealStepId: 'step-3', spotlight: { correct: false }, results: [{ correct: true }] });
    assert.equal(harness.oscillators.length, beforeReveal + 5);
    audio.dispose();
  } finally { harness.restore(); }
});

test('skips and finishing cue once, and hidden/disposed audio is stopped', async () => {
  const harness = audioHarness();
  try {
    const audio = createGameAudio();
    await audio.unlock();
    audio.update({ code: 'ROOM', roundId: 'r1', phase: 'answer' });
    audio.update({ code: 'ROOM', roundId: 'r1', phase: 'reveal', skipped: true });
    const afterSkip = harness.oscillators.length;
    audio.update({ code: 'ROOM', roundId: 'r1', phase: 'reveal', skipped: true });
    assert.equal(harness.oscillators.length, afterSkip);
    audio.update({ code: 'ROOM', phase: 'finished' });
    const afterFinal = harness.oscillators.length;
    audio.update({ code: 'ROOM', phase: 'finished' });
    assert.equal(harness.oscillators.length, afterFinal);
    harness.document.hidden = true;
    await harness.listeners.get('visibilitychange')();
    assert.equal(harness.context.state, 'suspended');
    assert.ok(harness.oscillators.every(node => node.disconnected));
    harness.document.hidden = false;
    await harness.listeners.get('visibilitychange')();
    assert.equal(harness.context.state, 'running');
    audio.dispose();
    assert.equal(harness.context.closed, true);
    assert.equal(harness.listeners.has('visibilitychange'), false);
  } finally { harness.restore(); }
});

test('exposure gets a quiet bed and paused reveal steps stay silent', async () => {
  const harness = audioHarness();
  try {
    const audio = createGameAudio();
    await audio.unlock();
    audio.update({ code: 'ROOM', phase: 'exposure', batchId: 'b1', revealStepId: 'exposure:c1' });
    assert.ok(harness.oscillators.length > 0);
    const beforePause = harness.oscillators.length;
    audio.update({ code: 'ROOM', phase: 'exposure', batchId: 'b1', revealStepId: 'c1:1', spotlight: { correct: true }, batchPaused: true });
    assert.equal(harness.oscillators.length, beforePause); // No result cue is queued while paused.
    const afterPause = harness.oscillators.length;
    audio.update({ code: 'ROOM', phase: 'exposure', batchId: 'b1', revealStepId: 'c1:1', spotlight: { correct: true }, batchPaused: false });
    assert.ok(harness.oscillators.length > afterPause); // The bed restarts from now without replaying the spotlight cue.
    audio.dispose();
  } finally { harness.restore(); }
});

test('a delayed music scheduler drops missed notes and bounds one catch-up tick', async () => {
  const harness = audioHarness();
  try {
    const audio = createGameAudio();
    await audio.unlock();
    audio.update({ code: 'ROOM', phase: 'answer', roundId: 'r1' });
    const tick = [...harness.intervals.values()][0];
    assert.equal(typeof tick, 'function');
    harness.context.currentTime = 60;
    const before = harness.oscillators.length;
    tick();
    const created = harness.oscillators.slice(before);
    assert.ok(created.length > 0);
    assert.ok(created.length <= 5, `one stalled tick created ${created.length} voices`);
    const starts = created.map(oscillator => oscillator.started);
    assert.ok(starts.every(time => time >= 60));
    assert.ok(Math.max(...starts) < 61);
    assert.ok(new Set(starts).size > 1, 'scheduled notes should retain spacing after the stall');
    audio.dispose();
    assert.equal(harness.intervals.size, 0);
  } finally { harness.restore(); }
});
