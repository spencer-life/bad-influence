const MUSIC_KEY = 'bad-influence:audio:music';
const EFFECTS_KEY = 'bad-influence:audio:effects';
const STEP_SECONDS = 0.36;
const LOOKAHEAD_SECONDS = 0.82;
const MAX_NOTES_PER_TICK = 5;
const SCHEDULER_MS = 220;
const MUSIC_BUS_LEVEL = 0.42;
const EFFECTS_BUS_LEVEL = 0.72;

const GROOVE = [
  [0, 0.5], [3, 0.25], [5, 0.5], [7, 0.25],
  [4, 0.5], [2, 0.25], [5, 0.5], [9, 0.25],
  [0, 0.5], [3, 0.25], [7, 0.5], [5, 0.25],
  [2, 0.5], [4, 0.25], [7, 0.5], [9, 0.25],
];
const TENSION = [0, 1, 4, 2];

function readPreference(key, fallback) {
  try {
    const value = globalThis.localStorage?.getItem(key);
    return value === null || value === undefined ? fallback : value === 'true';
  } catch {
    return fallback;
  }
}

function savePreference(key, value) {
  try { globalThis.localStorage?.setItem(key, String(value)); } catch {}
}

function audioConstructor() {
  return globalThis.AudioContext || globalThis.webkitAudioContext || null;
}

export function createGameAudio({ onChange } = {}) {
  let music = readPreference(MUSIC_KEY, true);
  let effects = readPreference(EFFECTS_KEY, true);
  let context = null;
  let musicBus = null;
  let effectsBus = null;
  let available = Boolean(audioConstructor());
  let unlocked = false;
  let disposed = false;
  let hidden = Boolean(globalThis.document?.hidden);
  let mode = 'off';
  let scheduler = 0;
  let nextStepAt = 0;
  let stepIndex = 0;
  let latestView = null;
  let previousStage = '';
  let previousRevealStepId = null;
  let previousFinished = false;
  const musicVoices = new Set();
  const effectVoices = new Set();

  const notify = () => { try { onChange?.(getState()); } catch {} };

  function getState() {
    return {
      music,
      effects,
      unlocked,
      available: available && !disposed,
    };
  }

  function makeContext() {
    if (context || !available || disposed) return context;
    const Constructor = audioConstructor();
    if (!Constructor) {
      available = false;
      return null;
    }
    try {
      context = new Constructor();
      musicBus = context.createGain();
      effectsBus = context.createGain();
      musicBus.gain.value = 0;
      effectsBus.gain.value = 0;
      musicBus.connect(context.destination);
      effectsBus.connect(context.destination);
      return context;
    } catch {
      context = null;
      musicBus = null;
      effectsBus = null;
      available = false;
      return null;
    }
  }

  function ramp(param, value, duration = 0.18) {
    if (!context || !param) return;
    const now = context.currentTime;
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(value, now + duration);
    } catch {}
  }

  function stopVoices(voices) {
    for (const voice of [...voices]) {
      try { voice.oscillator.stop(context?.currentTime || 0); } catch {}
      try { voice.oscillator.disconnect(); } catch {}
      try { voice.gain.disconnect(); } catch {}
      voices.delete(voice);
    }
  }

  function stopMusic() {
    if (scheduler) globalThis.clearInterval(scheduler);
    scheduler = 0;
    mode = 'off';
    if (musicBus) ramp(musicBus.gain, 0, 0.16);
    stopVoices(musicVoices);
  }

  function hush() {
    stopMusic();
    if (effectsBus) ramp(effectsBus.gain, 0, 0.035);
    stopVoices(effectVoices);
  }

  function voice({ frequency, start, duration, volume, bus, voices, type = 'sine', endFrequency }) {
    if (!context || context.state !== 'running' || hidden || disposed) return;
    let oscillator;
    let gain;
    try {
      oscillator = context.createOscillator();
      gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      const attackEnd = start + Math.min(0.025, duration * 0.18);
      const releaseStart = start + Math.max(attackEnd - start, duration * 0.68);
      gain.gain.linearRampToValueAtTime(volume, attackEnd);
      gain.gain.setValueAtTime(volume, releaseStart);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(bus);
      const item = { oscillator, gain };
      voices.add(item);
      oscillator.onended = () => {
        voices.delete(item);
        try { oscillator.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
    } catch {
      try { oscillator?.stop(); } catch {}
      try { oscillator?.disconnect(); } catch {}
      try { gain?.disconnect(); } catch {}
    }
  }

  function scheduleGroove() {
    if (!context || context.state !== 'running' || hidden || !music || !['answer', 'predict', 'exposure'].includes(mode)) return;
    const now = context.currentTime;
    if (nextStepAt < now) nextStepAt = now + 0.025;
    const notes = mode === 'exposure' ? TENSION : mode === 'predict' ? [0, 2, 5, 7, 9, 7, 5, 2] : GROOVE.map(([degree]) => degree);
    let scheduledNotes = 0;
    while (nextStepAt < now + LOOKAHEAD_SECONDS && scheduledNotes < MAX_NOTES_PER_TICK) {
      const degree = notes[stepIndex % notes.length];
      const start = Math.max(nextStepAt, now + 0.025);
      const root = mode === 'exposure' ? 110 : mode === 'predict' ? 130.81 : 146.83;
      const frequency = root * (2 ** (degree / 12));
      voice({ frequency, start, duration: mode === 'exposure' ? 0.38 : 0.24, volume: mode === 'exposure' ? 0.11 : 0.14, bus: musicBus, voices: musicVoices, type: 'triangle' });
      if (mode !== 'exposure' && stepIndex % 2 === 0) {
        voice({ frequency: frequency * 2, start, duration: 0.2, volume: 0.095, bus: musicBus, voices: musicVoices, type: 'sine' });
      }
      nextStepAt += mode === 'exposure' ? STEP_SECONDS * 1.7 : STEP_SECONDS;
      stepIndex += 1;
      scheduledNotes += 1;
    }
  }

  function setMode(nextMode) {
    if (!unlocked || !context || hidden || disposed || !music || mode === nextMode) return;
    stopMusic();
    if (!['answer', 'predict', 'exposure'].includes(nextMode)) return;
    mode = nextMode;
    stepIndex = 0;
    nextStepAt = context.currentTime + 0.06;
    ramp(musicBus.gain, MUSIC_BUS_LEVEL, 0.35);
    scheduleGroove();
    scheduler = globalThis.setInterval(scheduleGroove, SCHEDULER_MS);
  }

  function playCue(name) {
    if (!unlocked || !context || context.state !== 'running' || hidden || disposed || !effects) return;
    ramp(effectsBus.gain, effects ? EFFECTS_BUS_LEVEL : 0, 0.025);
    const now = context.currentTime + 0.015;
    if (name === 'correct') {
      voice({ frequency: 784, start: now, duration: 0.18, volume: 0.18, bus: effectsBus, voices: effectVoices, type: 'sine' });
      voice({ frequency: 1046.5, start: now + 0.07, duration: 0.24, volume: 0.14, bus: effectsBus, voices: effectVoices, type: 'sine' });
    } else if (name === 'wrong') {
      voice({ frequency: 205, endFrequency: 130, start: now, duration: 0.25, volume: 0.15, bus: effectsBus, voices: effectVoices, type: 'triangle' });
    } else if (name === 'skipped') {
      voice({ frequency: 520, endFrequency: 420, start: now, duration: 0.2, volume: 0.13, bus: effectsBus, voices: effectVoices, type: 'sine' });
    } else if (name === 'final') {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        voice({ frequency, start: now + index * 0.095, duration: 0.42, volume: 0.12, bus: effectsBus, voices: effectVoices, type: 'sine' });
      });
    } else if (name === 'lock') {
      // A short bright attack sits over the descending body so the lock reads
      // clearly on laptop speakers without pushing the effects bus near clipping.
      voice({ frequency: 1046.5, start: now, duration: 0.075, volume: 0.11, bus: effectsBus, voices: effectVoices, type: 'sine' });
      voice({ frequency: 523.25, endFrequency: 392, start: now, duration: 0.19, volume: 0.24, bus: effectsBus, voices: effectVoices, type: 'triangle' });
    }
  }

  function unlock() {
    if (disposed || hidden) return Promise.resolve(getState());
    const ctx = makeContext();
    if (!ctx) {
      notify();
      return Promise.resolve(getState());
    }
    let resumed;
    try {
      // Invoke resume immediately while the caller's user-gesture activation is active.
      resumed = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
    } catch {
      available = false;
      notify();
      return Promise.resolve(getState());
    }
    return Promise.resolve(resumed).then(() => {
      if (disposed) return getState();
      unlocked = ctx.state === 'running' || ctx.state === undefined;
      if (unlocked) {
        updateBuses();
        applyView(latestView, false);
      }
      notify();
      return getState();
    }).catch(() => {
      available = false;
      unlocked = false;
      notify();
      return getState();
    });
  }

  function updateBuses() {
    if (!unlocked || hidden || !context) return;
    ramp(musicBus.gain, music ? MUSIC_BUS_LEVEL : 0, 0.2);
    ramp(effectsBus.gain, effects ? EFFECTS_BUS_LEVEL : 0, 0.08);
  }

  function applyView(view, cues = true) {
    if (!view || disposed) return;
    const phase = view.phase || '';
    const paused = Boolean(view.paused || view.batchPaused);
    if (paused) stopMusic();
    else setMode(['answer', 'predict', 'exposure'].includes(phase) ? phase : 'off');
    const revealStepId = view.revealStepId ?? null;
    if (cues && !paused && revealStepId && revealStepId !== previousRevealStepId) {
      const correct = view.spotlight?.correct;
      if (typeof correct === 'boolean') playCue(correct ? 'correct' : 'wrong');
    }
    if (cues && !paused && phase === 'reveal' && view.skipped && previousStage !== `${view.code || ''}:reveal:${view.roundId || ''}`) {
      playCue('skipped');
    }
    const isFinished = phase === 'finished';
    if (cues && !paused && isFinished && !previousFinished) playCue('final');
    previousFinished = isFinished;
    if (revealStepId) previousRevealStepId = revealStepId;
    previousStage = `${view.code || ''}:${phase}:${view.batchId || view.roundId || ''}:${revealStepId || ''}`;
  }

  function update(view) {
    if (disposed || !view) return;
    latestView = view;
    if (previousStage === '') {
      applyView(view, false);
      previousRevealStepId = view.revealStepId ?? null;
      previousFinished = view.phase === 'finished';
      previousStage = `${view.code || ''}:${view.phase || ''}:${view.batchId || view.roundId || ''}:${view.revealStepId || ''}`;
      if (unlocked) applyView(view, false);
      return;
    }
    const nextStage = `${view.code || ''}:${view.phase || ''}:${view.batchId || view.roundId || ''}:${view.revealStepId || ''}`;
    const changed = nextStage !== previousStage;
    applyView(view, changed);
  }

  function cue(name) {
    if (name === 'lock') playCue(name);
  }

  function toggleMusic() {
    music = !music;
    savePreference(MUSIC_KEY, music);
    updateBuses();
    if (!music) stopMusic();
    else if (latestView && unlocked) applyView(latestView, false);
    notify();
    return music;
  }

  function toggleEffects() {
    effects = !effects;
    savePreference(EFFECTS_KEY, effects);
    updateBuses();
    if (!effects) stopVoices(effectVoices);
    notify();
    return effects;
  }

  async function onVisibilityChange() {
    hidden = Boolean(globalThis.document?.hidden);
    if (hidden) {
      hush();
      if (unlocked && context?.state === 'running') {
        try { await context.suspend(); } catch {}
      }
      return;
    }
    if (unlocked && context && !disposed) {
      try {
        await context.resume();
        if (context.state === 'running') {
          updateBuses();
          applyView(latestView, false);
        }
      } catch {
        // Audio is optional; gameplay continues if a browser declines to resume.
      }
    }
  }

  globalThis.document?.addEventListener?.('visibilitychange', onVisibilityChange);

  function dispose() {
    if (disposed) return;
    disposed = true;
    globalThis.document?.removeEventListener?.('visibilitychange', onVisibilityChange);
    hush();
    unlocked = false;
    if (context) {
      try { Promise.resolve(context.close()).catch(() => {}); } catch {}
    }
    context = null;
    musicBus = null;
    effectsBus = null;
    notify();
  }

  return { unlock, update, cue, toggleMusic, toggleEffects, getState, dispose };
}
