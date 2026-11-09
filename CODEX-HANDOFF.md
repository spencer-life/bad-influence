# Bad Influence continuation

The starter is imported into `spencer-life/bad-influence`, a private repository
created from `spencer-life/project-template`. Template initialization was merged
in PR #3. Build/release work was tracked in issue #2; motion/timers in issue #5.
The approved devil, richer reds and full screen motion are tracked in issue #7.
The supplied 30-question situation batch is tracked in issue #9. The deck now
has 90 questions, with 30 written for each tone and cumulative pools of 30/60/90.
The original q001–q060 remain unchanged for persisted games; reviewed additions
are q061–q090. See `docs/question-batch-review.md` for the fourteen tightened items.

The main use case remains two adults on two separate computers, each with a
complete playable screen. Phones and a shared display are optional. Retain the
plain browser app, original prompt deck, consent, skip flow and private state
projection. No runtime AI, accounts or separate controller app is needed.

Production uses `worker.mjs`: one SQLite-backed Durable Object per room,
serialized mutations and durable acknowledgement. `shared/engine.mjs` remains
the authoritative rules engine. The local Node `server.mjs` is an inherited
in-memory reference server, not production storage. The client retries an
ambiguous network action with the same action ID and reconciles from state.

New rooms default to five-question batches, with optional 10/15-question games.
Players seal their own five answers, then five predictions, before a single
3.2-second exposure interlude. The server publishes one prediction every eight
seconds and applies only its points at that moment. Any player can pause/resume;
displays are read-only. Refresh and durable restart preserve the same beat and
remaining time. Published results remain available for review at the end.
See `docs/game-flow.md` for private cursors, timeout/skip/departure behavior.

Answer and prediction phases are untimed by default. Optional 30/60-second
per-question budgets pool into 150/300 seconds for each five-question phase.
Incomplete cards expire privately without scoring; fully sealed cards survive.
Classic clients and stored rooms retain the original 4/8/12-round rules, clocks
and Continue controls. The additive room schema remains version 1.

Locally served GSAP 3.15.1 is still the sole animation engine. Finite timelines
run once per personal question, exposure or published verdict, with scoped
cleanup and live reduced-motion cancellation. CSS handles simple control feedback.
Native Web Audio adds original synthesized music during answer/prediction,
exposure tension and lock/correct/wrong/skip/final cues. Per-device Music/Effects
preferences are separate; gesture unlock and hidden-tab silence keep audio from
blocking play. See `docs/motion-implementation.md`.

The design keeps warm paper and charcoal with richer cherry, burgundy and coral,
plus the user-approved cartoon devil. Three transparent local WebP poses cover
the default pitchfork stance, jump and peek. Question entrances slide horizontally; exposure, verdicts and final scores
have distinct finite timelines with stationary reveal playback controls; decorative effects respect live reduced-motion changes.
Final prompts and asset paths are recorded in `docs/mascot-assets.md`.
The interface uses Georgia invitation
headlines and system sans-serif game controls. Local design-taste guidance was
applied to the home surface, and the Vercel web-design-guidelines skill is
installed in `.agents/skills`. Game controls retain native semantics, keyboard
access, reduced motion and 320px reflow. Human gameplay taste review remains open.

Run `mise run ci`, `mise run security`, `mise run app:runtime`, and
`BASE_URL=<running-worker> mise run app:browser` plus `mise run app:motion`
against that same `BASE_URL` for relevant verification.
See `docs/QA.md` and target-specific reports for current evidence.
Do not treat prior screenshots or old test summaries as present validation.

The original handoff and QA boundary are preserved in `docs/starter/`.
The archive's original screenshots and test reports remain historical evidence.
Follow `AGENTS.md` and the inherited Git workflow for further work.

## Impeccable refinement and devil-host release

Issue #25 records a complete local review of the nine requested refinement
playbooks, with explicit project hook activation before UI edits. Setup values
fit at narrow desktop boundaries, the tablet introduction reaches the name
field sooner, and the exposure headline has a cleaner desktop composition.
Correct gains/actual answers use muted evergreen while red remains the identity.
A 220ms GSAP truth mask extends the existing ordered verdict entrance. The user
selected Devil as host for Overdrive: invitation bow, curious prediction lean,
exposure summons, distinct published win/loss reactions and final bow/cheer.
The shell cache is v12; no dependency, backend, deck or audio change was made.
See [the pass record](docs/qa-refine-local/refinement-review.md) and
[QA](docs/QA.md) for current local evidence and retained choices.

The two untracked Secretlint files were removed at the user's request; existing
security checks and unrelated Codex configuration were preserved. Application
commit `ceb0ae0dbc4f074a0b4b215246f20300daebf7e1` is deployed as Cloudflare version
`151e8882-3df8-43fc-907b-8fb2ce4037db`. See
[release identity and asset hashes](docs/qa-refine-deployed/release.md).
Complete local and live independent-player games pass 184 checks each; timed
motion games pass 83 each. CI, security and independent review passed.
The audio release below remains the previous verified mix checkpoint.

## Delivered audio mix correction

Issue #23 addresses an Edge playtest reporting inaudible music and faint lock
feedback despite enabled controls. Native Web Audio retains the original motif
with stronger shared music levels, held note bodies and a more frequent upper
line. Lock feedback has a bright attack and longer descending body. Separate
preferences, gesture unlock, hidden-tab silence and pause behavior are retained.
No rules, deck, visual design, backend, bindings or dependencies changed.

Application commit `95132c83cdf8b908cd1a6bebab8857369ed90e2e` is deployed as
Cloudflare version `ab332249-f413-43e9-b44d-16de69287778`. The version-eleven
service-worker cache keeps old game tabs coherent; refresh once, close game
tabs, then reopen to pick up the mix. Do not clear seat-recovery storage.
Both changed assets match the verified build. All 73 application tests,
27 repository tests, CI, security and real SQLite restart/alarm checks pass.
Complete local and live two-player games each pass 173 assertions; actual
rendered and running-browser audio signals pass 21 checks on both targets.
The pre-fix deployed module fails the new output floor as an expected control.
See [QA](docs/QA.md) and `docs/qa-audio-local/`, `docs/qa-audio-deployed/` and
`docs/qa-audio-baseline/`. Physical Edge listening remains a user playtest;
oscillator-creation checks alone did not establish useful output levels.

## Delivered Impeccable refinements

Issue #19 follows the independent Impeccable audit/critique with mobile phase
tracker reflow, compact entry, visible optional sound guidance and semantic
sound grouping. Lobby stakes and final-lock consequences are explained before
play/submission. Exposure, each verdict and final scores have distinct finite
GSAP timelines; sticky reveal controls stay stationary. Backend rules, deck,
artwork, dependencies and deployment settings are preserved.

Application commit `d7551854f25144a67f4b96cc9684a60e926da6b6` is released as
Cloudflare version `33e49aec-94d7-4435-b441-7999972b1ea7` at
<https://bad-influence.spencer-8ec.workers.dev>. The version-ten shell preserves
coherent waiting upgrades and private API exclusions. Public assets match the
verified build byte for byte. Later commits record tests and evidence only.

All 71 application tests, 27 repository tests, CI/security and actual SQLite
restart/alarm checks passed. Complete two-player batch and classic motion games
passed locally and on live HTTPS. Reports are in `docs/qa-impeccable-local/`,
`docs/qa-impeccable-motion-local/`, `docs/qa-impeccable-deployed/` and
`docs/qa-impeccable-motion-deployed/`. The live batch test waits for acknowledged
card counters, and its revised cleanup check inspects original animated nodes.
See `docs/QA.md` for evidence boundaries. Human audio quality, physical devices
and screen-reader behavior remain open.

## Delivered compact reveal controls

The side-chat application commit `60140c1951341cb9d97337bc2d0fe52b7eb5cec1`
is released as Cloudflare version `3aa4c64b-9363-49ca-8417-45c6a6931728` at
<https://bad-influence.spencer-8ec.workers.dev>. Issue #17 tracks routine delivery.
The existing implementation was preserved: sticky reveal countdown/pause,
compact mobile results, a single Enable sound action with Ready preferences,
timed-only pace help and reactions based on stakes and published results.
The version-nine shell caches its new reaction module. Backend rules, storage,
GSAP, prompt content, dependencies and deployment settings are unchanged.

All 71 application tests, 27 repository tests and security checks passed.
Independent code/visual review found no material issues. Full five-question,
ten-verdict games passed against local SQLite and live HTTPS, with matching
225/−25 scores, future-result privacy, refresh, independent audio preferences,
and sticky controls during mobile scrolling. See `docs/qa-ui-refinements-worker/`
and `docs/qa-ui-refinements-deployed/`; the original Node checkpoint remains in
`docs/qa-ui-refinements/`. Public assets match the verified build byte for byte.
Physical devices, human listening quality and screen-reader review remain open.
Later delivery commits record documentation/evidence only.

## Delivered batch playtest

Issue #15 owns branch `feat/batch-exposure-audio`. Local verification passed
67 application tests, 27 template tests, security checks and actual SQLite
restart/alarm checks. Two independent player profiles plus a read-only display
completed all five private answers/predictions and ten automatic verdicts, with
matching 225/−25 scores. Pause, refresh, per-device audio, keyboard controls,
reduced motion and 320px reflow passed. See `docs/qa-batch-local/` and the classic
compatibility motion game in `docs/qa-batch-classic-local/`. The five-question
standalone demo and skip screen passed (`docs/qa-batch-preview/`); the pause-name
escaping regression passed on the SQLite Worker. No human listening review has
been performed.
Cloudflare version `967c407f-baac-42d7-ab91-7acf59e2a5b0` is deployed from
application commit `9fd5c846a48365cf9a4ad6289b99807076979a94` at
<https://bad-influence.spencer-8ec.workers.dev>. The complete batch game and
hostile-nickname regression passed again on live HTTPS (`docs/qa-batch-deployed/`),
with matching 225/−25 standings. The classic four-round timed game also passed
at 70/110 (`docs/qa-batch-classic-deployed/`). Served public assets match the
verified candidate byte for byte, with the existing self-only security policy.
PR #16 delivers issue #15. The final evidence commit changes documentation only;
it does not require another deployment. Physical computers remain untested.

## Earlier delivered playtests

HTTPS URL: <https://bad-influence.spencer-8ec.workers.dev>. The earlier GSAP Cloudflare
version `b41cefaf-7332-4278-852b-1e5dac6877fe` is deployed from application commit
`e218f7b99f7dd1d58aa7240e7449f7ce52f04424`. The GSAP release passes 49 application
tests and 27 template tests, security checks, dependency audit and independent
code review. Both complete four-round browser suites passed locally and on the
live HTTPS URL: untimed 210/-10, timed 70/110 with one private no-penalty timeout.
The live local-vendor GSAP asset matches the reviewed dependency byte-for-byte.
Reports are in `docs/qa-gsap-game-local/`, `docs/qa-gsap-motion-local/`,
`docs/qa-gsap-game-deployed/` and `docs/qa-gsap-motion-deployed/`.
The regenerated standalone preview also completed four rounds without errors.
PR #12 delivers issue #11; all fourteen requested Emil skills and their resources
are installed in `.agents/skills/`. GSAP is the sole installed animation engine;
Motion/animate/Emil guidance was applied. Request-busy buttons update in place,
preserving phase entrances; real state replacement and reduced motion revert
the active context. A local 24-second multiplayer recording is
`artifacts/bad-influence-gsap.mp4`. Physical devices remain untested.

The prior content version `cc7dd8b8-54a7-4066-9672-43d47311bd03`, from application
commit `625c3aa3f1d349fb527d7abd72196313afbc4e7b`, added the reviewed questions. It
passed all 76 automated checks and a complete four-round game in two independent
browsers locally and on the live URL. Private answers, refreshed seats, keyboard
controls, 320px layouts and matching 210/-10 standings passed. The deployed
question module is byte-for-byte identical to the reviewed source. Reports are
in `docs/qa-questions-local/` and `docs/qa-questions-deployed/`; PR #10 delivers
issue #9. The original 60 questions remain unchanged and still need their own
editorial pass if their wording is to be improved.

The prior mascot release `4d0503e7-b057-4cf0-b9ad-47920003f95d`, from application
commit `6f091a837f7c3163f7723f7fdde7eb6a0726ef32`, completed both untimed and timed
four-round games on that URL. A real timeout kept answers private and scores
unchanged; evidence is in `docs/qa-devil-game-deployed/` and
`docs/qa-devil-motion-deployed/`. PR #8 delivered issue #7. A local
multiplayer recording is `artifacts/bad-influence-devil-final.mp4`. Physical
devices remain untested. Earlier release evidence remains in QA.

Mise npm tool locks require the tracked `.mise/locks/` dependency sidecars as
well as `mise.lock`; these are reproducibility inputs, not caches. GitHub CI
initially caught the missing sidecars, which were then included.
