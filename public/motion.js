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
  return 'transform,opacity,visibility';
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

function buildScreenEntrance(gsap, root, finish) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
  const finalScreen = root.querySelector('.summary');
  const question = root.querySelector('.question-side');
  const exposure = root.querySelector('.exposure-curtain');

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

  const spotlight = root.querySelector('.spotlight-result');
  if (spotlight) {
    tl.addLabel('spotlight', 'screen+=0.04')
      .from(spotlight, { y: 9, opacity: 0, duration: 0.22, ease: 'power3.out', clearProps: clearMotion() }, 'spotlight');
    const delta = spotlight.querySelector('.delta');
    if (delta) tl.from(delta, { scale: 0.94, opacity: 0, duration: 0.2, ease: 'back.out(1.5)', clearProps: clearMotion() }, 'spotlight+=0.07');
  }
  if (exposure) {
    const curtain = exposure.querySelectorAll('.overline, h1, .exposure-question, .exposure-footer');
    if (curtain.length) tl.from(curtain, { y: 10, opacity: 0, duration: 0.22, stagger: 0.055, ease: 'power3.out', clearProps: clearMotion() }, 'screen+=0.03');
  }

  if (finalScreen) {
    const rows = finalScreen.querySelectorAll('.standings tbody tr');
    if (rows.length) {
      tl.addLabel('standings', 'screen+=0.08')
        .from(rows, {
          y: 8, opacity: 0, duration: 0.2, stagger: 0.045,
          ease: 'power3.out', clearProps: clearMotion()
        }, 'standings');
    }
    const mark = finalScreen.querySelector('.finale-mark');
    if (mark) {
      tl.from(mark, {
        rotation: -14, scale: 0.94, opacity: 0, duration: 0.25,
        ease: 'back.out(1.5)', clearProps: clearMotion()
      }, 'screen+=0.08');
    }
  }

  const mascot = root.querySelector('.exposure-devil, .phase-devil, .lobby-devil, .result-devil, .final-devil');
  addMascotHop(tl, mascot, 'mascot', 'screen+=0.04');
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
