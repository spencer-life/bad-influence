# Motion implementation and guidance

The user explicitly requested GSAP, Motion and animation skills. GSAP 3.15.1
is the single animation engine for this vanilla-JavaScript game. Its timelines
coordinate phase entrances, staggered question/choice/result content, a finite
mascot crouch/hop/landing sequence, waiting-panel peeks and the final standings.
CSS retains simple hover, selection and press feedback. The countdown remains
server-driven ticking text, without urgency flashes or a decorative timer loop.

The user selected the Devil as host Overdrive direction. Existing poses get
distinct finite GSAP cues: invitation bow, curious prediction lean, exposure
summons, correct hop, incorrect double-take, skipped-card acknowledgement and
final bow/cheer. The `data-pose` key survives standalone image embedding.
Verdict reactions inspect only the published result's DOM class. The character
is animated as a whole illustration, not a rigged set of limbs.

Each rendered screen owns a GSAP context. Revert it before replacing the DOM,
when a real phase changes, when reduced motion is enabled and after completion.
Retain phase and lock keys through ordinary rerenders to avoid replaying effects.
Request-busy states update button text and disabled states in place, so an
acknowledgement cannot rebuild the screen and truncate its entrance.
Animation never defers game state, submissions or private-content replacement.
The moving mascot uses the approved three WebP poses; its limbs are not rigged.

Batch rooms key entrances by the personal card and published reveal beat as
well as the phase. A single exposure screen precedes five question reveals;
one prediction is published every eight seconds, with named verdicts and a
finite spotlight entrance. The exposure headline unfolds in two stages with a
brief mask reveal and a mascot summons. Each verdict introduces the prediction,
actual answer, point change and reaction in that order. A 220ms horizontal mask
uncovers the published actual choice, then clears its clip/transform/opacity
styles on completion or interruption. The main surface and
sticky playback toolbar stay stationary during exposure, verdicts and skips.
Question changes retain their quick horizontal slide; the finale settles in
with staggered standings. These finite sequences never extend server deadlines.
Pause/resume keeps the room's beat and remaining
duration without replaying an entrance. Native Web Audio in `public/audio.js`
provides original answer/prediction music, exposure tension, lock feedback,
correct/wrong cues and a finale. Separate saved music/effect controls and an
explicit Enable sound button support gesture unlock after refresh. Hidden tabs
go silent, delayed scheduling drops missed notes, and unavailable audio leaves
gameplay intact. No second animation runtime or audio package was added.

The audio mix holds each note before its release, repeats an upper melody line,
and uses shared bus levels consistently across phase and preference changes.
Lock feedback combines a bright attack with a longer descending body. Check
actual rendered and running browser signals with `tests/browser-audio.mjs` when
changing the mix; oscillator creation alone does not establish useful output.

## Dependency and offline delivery

`package.json` and `pnpm-lock.yaml` pin GSAP, and the Aube build policy denies its
dependency lifecycle scripts. `public/vendor/gsap.min.js` is an unchanged copy of
that package's `dist/gsap.min.js`, with the upstream copyright/license header.
GSAP is distributed under its [standard license](https://gsap.com/standard-license/),
not the repository's application license. The asset is 73,357 bytes before HTTP
compression. No CDN request is needed during play. The unchanged UMD distribution loads as a
classic script at the end of the HTML body, before the deferred application
module executes. Importing it as an ES module would invoke strict-mode rules
on its global initializer; the browser checks caught and corrected that path.

After changing the pinned version, run `aube install`, then `aube run vendor:gsap`.
The build checks that the committed browser asset matches the installed pinned
package before copying the shell. The app check/test/build tasks depend on one
`app:install` task with a frozen lockfile, so the existing template's CI entrypoint
also works on a clean checkout. The version-fourteen service-worker shell caches GSAP, audio and the reaction module,
and `scripts/make-preview.py` embeds it into the offline standalone HTML.

## Skills actually applied

Find-skills checked Skills.sh and found the official
[GreenSock skills](https://github.com/greensock/gsap-skills) (reviewed source
`aed9cfd3277740755f6bfc1155c7aa645403b760`): core, timeline and performance.
These local skills guided transform aliases, named sequence labels, stagger,
scoped cleanup and short finite effects. If unavailable in another environment,
use official [GSAP documentation](https://gsap.com/docs/v3/) for those APIs.

The local `motion` skill's vanilla-JavaScript and universal best-practice guides
were read for performance, reduced motion and restrained composable transforms.
Motion is guidance here, not a second installed engine. Public documentation is
at [Motion](https://motion.dev/docs/quick-start). Its account-based MCP tools are
not connected in this session; none were needed for these implementations.

The user requested the complete [Emil Kowalski skills](https://github.com/emilkowalski/skills)
package. All 14 skills were installed with the official Skills CLI into
`.agents/skills/`, retaining invocation settings and resources. The reviewed
source revision is `e8a175de22ae1e49370fc144c1f3bb9aeedf988d`; `skills-lock.json`
records content hashes, and `.agents/skills/EMIL-LICENSE.txt` preserves its MIT
license. Applicable `animate` and `emil-design-eng` guidance was read; unrelated
mobile-native, Swift and Expo skills do not imply those product features.
Use `review-animations` only on a stable motion change, with its standards.

Current Vercel Web Interface Guidelines and modern-web-guidance entry/exit and
directional-navigation guidance were consulted for semantics, focus, reduced
motion and transform/opacity rendering. The Figma plugin's motion capabilities
and skills were inspected: authored node timelines can be exported/translated,
but this interaction upgrade needs no intermediate Figma file. No Figma motion
prototype or animation export is claimed.
