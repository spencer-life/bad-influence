// The pinned GSAP UMD core loads as a classic script before app.js.
// All motion is finite and scoped to the current DOM. Reverting the context
// before a render prevents an SSE update from animating detached/private UI.
let currentContext = null;
let currentPhase = '';
let currentLockStage = '';
let currentHomeIntro = false;
let mediaQuery;
let reduceMotion = false;

function gsapEngine() {
  return globalThis.gsap && typeof globalThis.gsap.context === 'function'
    ? globalThis.gsap
    : null;
}

function motionAllowed() {
  if (!mediaQuery && typeof matchMedia === 'function') {
    mediaQuery = matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = mediaQuery.matches;
    mediaQuery.addEventListener('change', event => {
      reduceMotion = event.matches;
      if (reduceMotion) stopMotion();
    });
  }
  return !reduceMotion;
}

export function stopMotion() {
  if (currentContext) currentContext.revert();
  currentContext = null;
}

export function resetMotion() {
  stopMotion();
  currentPhase = '';
  currentLockStage = '';
  currentHomeIntro = false;
}

function runInContext(root, build) {
  const gsap = gsapEngine();
  if (!gsap || !motionAllowed()) return;
  stopMotion();
  let context;
  const finish = () => {
    if (currentContext !== context) return;
    context.revert();
    currentContext = null;
  };
  context = gsap.context(() => build(gsap, finish), root);
  currentContext = context;
}

function clearMotion() {
  return 'transform,opacity,visibility,clipPath';
}

function addMascotHop(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position);
  timeline.fromTo(mascot,
    { y: 2, scaleX: 1.03, scaleY: 0.94, rotation: 0, transformOrigin: '50% 90%' },
    { y: 2, scaleX: 1.03, scaleY: 0.94, duration: 0.07, ease: 'power1.out' },
    label
  );
  timeline.to(mascot, { y: -13, scaleX: 0.96, scaleY: 1.06, rotation: -5, duration: 0.17, ease: 'power2.out' }, `${label}+=0.07`);
  timeline.to(mascot, { y: 2, scaleX: 1.08, scaleY: 0.9, rotation: 2, duration: 0.13, ease: 'power2.in' }, `${label}+=0.24`);
  timeline.to(mascot, { y: -8, scaleX: 0.97, scaleY: 1.04, rotation: -3, duration: 0.15, ease: 'power2.out' }, `${label}+=0.37`);
  timeline.to(mascot, { y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 0.15, ease: 'back.out(1.35)', clearProps: clearMotion() }, `${label}+=0.52`);
}

function addMascotBow(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position)
    .fromTo(mascot,
      { y: 0, rotation: 0, transformOrigin: '50% 90%' },
      { y: 3, rotation: 7, duration: 0.2, ease: 'power2.out' }, label)
    .to(mascot, {
      y: -1, rotation: -2, duration: 0.2, ease: 'power2.inOut'
    }, `${label}+=0.2`)
    .to(mascot, {
      y: 0, rotation: 0, duration: 0.17, ease: 'power2.out', clearProps: clearMotion()
    }, `${label}+=0.4`);
}

function addMascotCurious(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position)
    .fromTo(mascot,
      { x: 0, y: 0, rotation: 0, transformOrigin: '50% 90%' },
      { x: 4, y: -4, rotation: -5, duration: 0.2, ease: 'power2.out' }, label)
    .to(mascot, { x: -2, y: 1, rotation: 2, duration: 0.19, ease: 'power2.inOut' }, `${label}+=0.2`)
    .to(mascot, {
      x: 0, y: 0, rotation: 0, duration: 0.16, ease: 'power2.out', clearProps: clearMotion()
    }, `${label}+=0.39`);
}

function addMascotSummons(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position)
    .fromTo(mascot,
      { x: 16, y: -5, opacity: 0, rotation: 6, transformOrigin: '50% 90%' },
      { x: -2, y: 1, opacity: 1, rotation: -2, duration: 0.28, ease: 'power3.out' }, label)
    .to(mascot, { x: 0, y: -2, rotation: 1, duration: 0.15, ease: 'power2.inOut' }, `${label}+=0.28`)
    .to(mascot, {
      x: 0, y: 0, rotation: 0, duration: 0.16, ease: 'power2.out', clearProps: clearMotion()
    }, `${label}+=0.43`);
}

function addMascotCelebration(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position)
    .fromTo(mascot,
      { y: 1, scaleX: 1.02, scaleY: 0.96, rotation: 0, transformOrigin: '50% 90%' },
      { y: -8, scaleX: 0.98, scaleY: 1.03, rotation: -3, duration: 0.19, ease: 'power2.out' }, label)
    .to(mascot, {
      y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 0.18,
      ease: 'power2.inOut', clearProps: clearMotion()
    }, `${label}+=0.19`);
}

function addMascotDoubletake(timeline, mascot, label = 'mascot', position = label) {
  if (!mascot) return;
  timeline.addLabel(label, position)
    .fromTo(mascot,
      { x: 0, y: 0, rotation: 0, transformOrigin: '50% 90%' },
      { x: -4, y: -1, rotation: -6, duration: 0.15, ease: 'power2.out' }, label)
    .to(mascot, { x: 3, y: 1, rotation: 4, duration: 0.16, ease: 'power2.inOut' }, `${label}+=0.15`)
    .to(mascot, {
      x: 0, y: 0, rotation: 0, duration: 0.17, ease: 'power2.out', clearProps: clearMotion()
    }, `${label}+=0.31`);
}

function buildExposureEntrance(gsap, panel, finish) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
  const lines = panel.querySelectorAll('.exposure-line');
  const headline = lines.length ? lines : panel.querySelector('h1');
  // The sealed-to-exposed moment gets its own short curtain reveal. Playback
  // controls live outside this panel and never move or wait for the sequence.
  tl.addLabel('curtain')
    .from(panel, { opacity: 0, duration: 0.18, clearProps: 'opacity' }, 'curtain');
  tl.addLabel('challenge', 'curtain+=0.08')
    .from(headline, {
      yPercent: 16, clipPath: 'inset(0 0 100% 0)', opacity: 0,
      duration: 0.3, stagger: 0.14, clearProps: clearMotion()
    }, 'challenge');
  const context = panel.querySelectorAll('.overline, .exposure-question, .exposure-footer');
  tl.from(context, { y: 6, opacity: 0, duration: 0.2, stagger: 0.06, clearProps: clearMotion() }, 'challenge+=0.34');
  addMascotSummons(tl, panel.querySelector('.exposure-devil'), 'mascot', 'challenge+=0.4');
}

function buildVerdictEntrance(gsap, panel, finish) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
  const comparison = panel.querySelectorAll('.guess-versus > div');
  // Stage one published result, rather than sliding the entire main surface
  // (and its sticky pause button) every eight seconds.
  tl.addLabel('verdict')
    .from(panel, { opacity: 0, duration: 0.15, clearProps: 'opacity' }, 'verdict');
  tl.from(panel.querySelectorAll('.reveal-kicker, .reveal-question-row'), {
    y: 5, opacity: 0, duration: 0.18, stagger: 0.035, clearProps: clearMotion()
  }, 'verdict');
  tl.from(panel.querySelector('#stage-title'), {
    y: 8, opacity: 0, duration: 0.24, clearProps: clearMotion()
  }, 'verdict+=0.06');
  tl.from(panel.querySelectorAll('.spotlight-player .avatar, .spotlight-player > strong'), {
    y: 4, opacity: 0, duration: 0.16, stagger: 0.03, clearProps: clearMotion()
  }, 'verdict+=0.1');
  tl.addLabel('prediction', 'verdict+=0.16');
  if (comparison[0]) tl.from(comparison[0], {
    y: 6, opacity: 0, duration: 0.19, clearProps: clearMotion()
  }, 'prediction');
  const versus = panel.querySelector('.versus-mark');
  if (versus) tl.from(versus, { opacity: 0, duration: 0.12, clearProps: 'opacity' }, 'verdict+=0.27');
  tl.addLabel('truth', 'verdict+=0.3');
  if (comparison[1]) tl.from(comparison[1], {
    // Unseal the actual choice after the prediction. The short mask is scoped
    // to published content; controls and the server's eight-second beat stay put.
    x: 8, clipPath: 'inset(0 100% 0 0)', opacity: 0,
    duration: 0.22, clearProps: clearMotion()
  }, 'truth');
  tl.addLabel('consequence', 'verdict+=0.46');
  const delta = panel.querySelector('.spotlight-result .delta');
  if (delta) tl.from(delta, {
    scale: 0.94, opacity: 0, duration: 0.2, ease: 'back.out(1.3)', clearProps: clearMotion()
  }, 'consequence');
  const reaction = panel.querySelector('.verdict');
  if (reaction) tl.from(reaction, {
    y: 5, opacity: 0, duration: 0.2, clearProps: clearMotion()
  }, 'consequence+=0.05');
  const mascot = panel.querySelector('.result-devil');
  if (panel.querySelector('.verdict.correct')) {
    addMascotCelebration(tl, mascot, 'mascot', 'verdict+=0.08');
  } else if (panel.querySelector('.verdict.incorrect')) {
    addMascotDoubletake(tl, mascot, 'mascot', 'verdict+=0.08');
  }
}

function buildFinaleEntrance(gsap, panel, finish) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
  tl.addLabel('finale')
    .from(panel, { y: 12, opacity: 0, duration: 0.24, clearProps: clearMotion() }, 'finale');
  tl.from(panel.querySelector('#stage-title'), {
    y: 8, opacity: 0, duration: 0.22, clearProps: clearMotion()
  }, 'finale+=0.06');
  const rows = panel.querySelectorAll('.standings tbody tr');
  tl.addLabel('standings', 'finale+=0.18');
  if (rows.length) tl.from(rows, {
    y: 6, opacity: 0, duration: 0.2, stagger: 0.04, clearProps: clearMotion()
  }, 'standings');
  const mark = panel.querySelector('.finale-mark');
  if (mark) tl.from(mark, {
    rotation: -14, scale: 0.94, opacity: 0, duration: 0.24,
    ease: 'back.out(1.5)', clearProps: clearMotion()
  }, 'finale+=0.16');
  addMascotBow(tl, panel.querySelector('.final-devil'), 'mascot-bow', 'finale+=0.08');
  addMascotCelebration(tl, panel.querySelector('.final-devil'), 'mascot-cheer', 'finale+=0.65');
}

function buildScreenEntrance(gsap, root, finish) {
  const exposure = root.querySelector('.exposure-curtain');
  if (exposure) return buildExposureEntrance(gsap, exposure, finish);
  const verdict = root.querySelector('.batch-reveal');
  if (verdict) return buildVerdictEntrance(gsap, verdict, finish);
  const skipped = root.querySelector('.batch-skipped');
  if (skipped) {
    const tl = gsap.timeline({ onComplete: finish });
    tl.from(skipped, { y: 6, opacity: 0, duration: 0.2, ease: 'power3.out', clearProps: clearMotion() });
    addMascotBow(tl, skipped.querySelector('.result-devil'), 'mascot', '+=0.04');
    return;
  }
  const finalScreen = root.querySelector('.summary');
  if (finalScreen) return buildFinaleEntrance(gsap, finalScreen, finish);

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
  const question = root.querySelector('.question-side');

  // Keep the established 290ms screen travel so question changes feel spatial
  // without holding up the first useful controls.
  tl.addLabel('screen')
    .fromTo(root, { xPercent: 100 }, {
      xPercent: 0, duration: 0.29, ease: 'power3.out', clearProps: 'transform'
    }, 'screen');

  if (question) {
    const intro = question.querySelectorAll('.overline, h1, .question-help, .own-answer, #skip-prompt');
    if (intro.length) {
      tl.addLabel('question', 'screen+=0.025')
        .from(intro, {
          y: 7, opacity: 0, duration: 0.19, stagger: 0.03,
          ease: 'power3.out', clearProps: clearMotion()
        }, 'question');
    }
  } else {
    const title = root.querySelector('#stage-title');
    if (title) {
      tl.addLabel('title', 'screen+=0.035')
        .from(title, {
          y: 8, opacity: 0, duration: 0.2,
          ease: 'power3.out', clearProps: clearMotion()
        }, 'title');
    }
  }

  const choices = root.querySelectorAll('.choice');
  const stakes = root.querySelectorAll('.stake');
  if (choices.length) {
    tl.addLabel('choices', 'screen+=0.04')
      .from(choices, {
        y: 8, opacity: 0, duration: 0.19, stagger: 0.035,
        ease: 'power3.out', clearProps: clearMotion()
      }, 'choices');
  }
  if (stakes.length) {
    tl.addLabel('stakes', 'screen+=0.07')
      .from(stakes, {
        y: 7, opacity: 0, duration: 0.18, stagger: 0.035,
        ease: 'power3.out', clearProps: clearMotion()
      }, 'stakes');
  }

  const waiting = root.querySelector('.waiting');
  if (waiting) {
    tl.addLabel('waiting', 'screen+=0.04')
      .from(waiting, {
        y: 8, opacity: 0, duration: 0.2,
        ease: 'power3.out', clearProps: clearMotion()
      }, 'waiting');
  }

  const results = root.querySelectorAll('.result');
  if (results.length) {
    tl.addLabel('results', 'screen+=0.04')
      .from(results, {
        y: 8, opacity: 0, duration: 0.2, stagger: 0.045,
        ease: 'power3.out', clearProps: clearMotion()
      }, 'results');
    const deltas = root.querySelectorAll('.result .delta');
    if (deltas.length) {
      tl.from(deltas, {
        scale: 0.94, opacity: 0, duration: 0.22, stagger: 0.05,
        ease: 'back.out(1.6)', clearProps: clearMotion()
      }, 'results+=0.1');
    }
  }

  const lobbyMascot = root.querySelector('.lobby-devil');
  const phaseMascot = root.querySelector('.phase-devil');
  const phasePose = phaseMascot?.getAttribute('data-pose');
  if (lobbyMascot) addMascotBow(tl, lobbyMascot, 'mascot-welcome', 'screen+=0.04');
  else if (phaseMascot && phasePose === 'peek') {
    addMascotCurious(tl, phaseMascot, 'mascot-curious', 'screen+=0.04');
  } else addMascotHop(tl, phaseMascot || root.querySelector('.result-devil'), 'mascot', 'screen+=0.04');
}

export function animateHome(root) {
  const mascot = root.querySelector('.hero-devil-enter');
  if (!mascot || currentHomeIntro) return;
  currentHomeIntro = true;
  runInContext(root, (gsap, finish) => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
    const copy = root.querySelectorAll('.home-copy > .overline, .home-copy > h1, .home-copy > .lede, .home-copy > .how, .home-mascot-line > span:not(.mascot-art)');
    const entry = root.querySelector('.entry');
    tl.addLabel('welcome')
      .from(copy, {
        y: 8, opacity: 0, duration: 0.2, stagger: 0.035,
        clearProps: clearMotion()
      }, 'welcome');
    if (entry) {
      tl.from(entry, {
        y: 10, opacity: 0, duration: 0.22,
        clearProps: clearMotion()
      }, 'welcome+=0.04');
    }
    addMascotHop(tl, mascot, 'mascot', 'welcome+=0.08');
  });
}

export function animatePhase(root, phaseKey) {
  if (phaseKey === currentPhase) return;
  currentPhase = phaseKey;
  runInContext(root, (gsap, finish) => buildScreenEntrance(gsap, root, finish));
}

export function animateLock(root, phaseKey) {
  if (phaseKey === currentLockStage) return;
  const panel = root.querySelector('.waiting');
  if (!panel) return;
  currentLockStage = phaseKey;
  runInContext(root, (gsap, finish) => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
    tl.addLabel('locked')
      .from(panel, {
        y: 5, opacity: 0, duration: 0.19,
        clearProps: clearMotion()
      }, 'locked');
    const peek = panel.querySelector('.lock-devil');
    if (peek) {
      tl.fromTo(peek,
        { y: 12, rotation: 0, transformOrigin: '50% 90%' },
        { y: -5, rotation: -3, duration: 0.2, ease: 'back.out(1.5)' },
        'locked+=0.04'
      ).to(peek, {
        y: 0, rotation: 0, duration: 0.14,
        ease: 'power2.out', clearProps: clearMotion()
      });
    }
  });
}
