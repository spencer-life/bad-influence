// Motion stays local and short: no library, sound, or persistent animation loop.
const enterEase = 'cubic-bezier(0.23, 1, 0.32, 1)';
let currentPhase = '';
let currentLockStage = '';
let activeAnimations = [];
let reduceMotion;
let mediaQuery;

function cancelAnimations() {
  for (const animation of activeAnimations) animation.cancel();
  activeAnimations = [];
}

function playMotion(element, frames, options) {
  const animation = element.animate(frames, { ...options, fill: 'both' });
  activeAnimations.push(animation);
  animation.addEventListener('finish', () => {
    animation.cancel();
    activeAnimations = activeAnimations.filter(item => item !== animation);
  }, { once: true });
}

function motionAllowed() {
  if (!mediaQuery) {
    mediaQuery = matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = mediaQuery.matches;
    mediaQuery.addEventListener('change', event => {
      reduceMotion = event.matches;
      if (reduceMotion) cancelAnimations();
    });
  }
  return !reduceMotion;
}

export function resetMotion() {
  currentPhase = '';
  currentLockStage = '';
  cancelAnimations();
}

export function animatePhase(root, phaseKey) {
  if (phaseKey === currentPhase) return;
  currentPhase = phaseKey;
  cancelAnimations();
  if (!motionAllowed() || typeof Element.prototype.animate !== 'function') return;

  const finalScreen = root.querySelector('.summary');
  const question = root.querySelector('.question-side');
  const target = finalScreen?.querySelector('#stage-title') || (question ? null : root.querySelector('#stage-title'));
  if (target) {
    playMotion(target, [
      { opacity: 0, transform: 'translateY(7px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 220, easing: enterEase });
  }

  if (question) {
    for (const [index, element] of [...question.querySelectorAll('.overline, .question-side h1, .question-help, .question-side > .own-answer, #skip-prompt')].entries()) {
      playMotion(element, [
        { opacity: 0, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 190, delay: index * 45, easing: enterEase });
    }
  }

  const options = root.querySelectorAll('.choice, .stake, .waiting, .result');
  for (const [index, element] of [...options].entries()) {
    playMotion(element, [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 200, delay: Math.min(index, 5) * 50, easing: enterEase });
  }

  for (const [index, delta] of [...root.querySelectorAll('.result .delta')].entries()) {
    playMotion(delta, [
      { opacity: 0.8, transform: 'scale(.94)' },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 180, delay: 100 + index * 45, easing: enterEase });
  }

  if (finalScreen) {
    const mark = finalScreen.querySelector('.finale-mark');
    if (mark) playMotion(mark, [
      { opacity: 0, transform: 'rotate(-14deg) scale(.92)' },
      { opacity: 1, transform: 'rotate(0) scale(1)' }
    ], { duration: 260, delay: 100, easing: enterEase });
  }
}

export function animateLock(root, phaseKey) {
  if (phaseKey === currentLockStage) return;
  const panel = root.querySelector('.waiting');
  if (!panel || !motionAllowed() || typeof Element.prototype.animate !== 'function') return;
  currentLockStage = phaseKey;
  playMotion(panel, [
    { opacity: 0.8, transform: 'translateY(4px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 180, easing: enterEase });
}
