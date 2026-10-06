# QA evidence

Current continuation checks use the actual implementation, rather than the
archive's previous results. The original evidence is preserved in `starter/`.

## Complete local Impeccable refinement review

Issue #25 covers all nine requested refinement playbooks. The
[pass-by-pass review](qa-refine-local/refinement-review.md) records implemented
changes, intentionally retained Bolder treatments, and the user-selected Devil
as host Overdrive direction.
Project hooks were explicitly enabled before editing; the CSS callback and
Stop pass produced no remaining deterministic findings. Existing narrow
exceptions were preserved and no new suppression was added.

Setup controls retain their full values at 768, 851, 1024 and 1440px. The tablet
name field begins within the first viewport, and the exposure headline composes
in two lines on desktop. Correct results have distinct evergreen emphasis;
the actual answer gets a short GSAP mask after the prediction. The host bows into
the lobby, leans into predictions, summons exposure, reacts differently to right
and wrong guesses, and takes a final bow. Native controls,
privacy, sticky playback, reduced motion and the previous audio mix are retained.

The [complete local game](qa-refine-local/browser-game.md) passes 184 checks and
the [timed motion suite](qa-refine-motion-local/browser-motion.md) passes 83, alongside
73 application tests, 27 repository tests, CI and security. Independent source
and rendered reviews are recorded with the evidence.
[Release identity and asset hashes](qa-refine-deployed/release.md) record the
matching Cloudflare build and preserved audio module.
The [complete live game](qa-refine-deployed/browser-game.md) repeats all 184
checks, and the [live motion suite](qa-refine-motion-deployed/browser-motion.md)
repeats all 83. Independent player/display error checks are clean. The final
standings agree at 225/−25; no private or future outcome reaches the display.

## Game audio levels

Issue #23 follows an Edge playtest that heard faint lock feedback and no music
despite enabled controls. The [pre-fix signal test](qa-audio-baseline/browser-audio.md)
reproduced a very weak answer-music output: contiguous rendered RMS 0.001286.
The revised native mix raises the music output, holds notes before release,
repeats its upper melody and strengthens the lock attack and body.

The [local signal checks](qa-audio-local/browser-audio.md) measure actual browser
oscillator/gain output: answer/prediction RMS about 0.0249 and exposure 0.0168.
Separate running-demo analyser checks exercise the app's unlock, answering,
prediction and lock paths. Tests isolate preferences between scenarios and
render music before a real offline suspension boundary to verify pause silence.
The [complete local game](qa-audio-local/browser-game.md) passes 173 assertions
with independent player profiles and scores of 225/−25. All 73 application tests,
27 repository tests, CI, security and real SQLite restart/alarm checks passed;
final CI also passed after the exposure-level adjustment.

The [deployed signal suite](qa-audio-deployed/browser-audio.md) passes all 21
checks on Cloudflare version `ab332249-f413-43e9-b44d-16de69287778`, including
the app's running answer/prediction music, isolated cues, mute and pause behavior.
[Release identity and hashes](qa-audio-deployed/release.md) match both changed
public assets to application commit `95132c83cdf8b908cd1a6bebab8857369ed90e2e`.
The [complete live game](qa-audio-deployed/browser-game.md) repeats all 173
assertions on that release, including ten automatic verdicts, pause/reload,
private projections, per-device sound controls and matching 225/−25 scores.

These measurements establish signal output and headroom, rather than physical
speaker volume or perceived musical quality. Final physical Edge listening
remains a user playtest; older oscillator-creation checks alone did not establish
audible music.

## Impeccable mobile clarity and motion

Application source `d7551854f25144a67f4b96cc9684a60e926da6b6` implements the
review's mobile tracker, entry, sound semantics/readiness and pre-lock guidance
fixes. Exposure, published verdicts and final standings now use distinct finite
GSAP entrances; question slides and game rules are retained. See the
[design follow-through](qa-impeccable-local/design-review.md).

All 71 application tests, 27 repository tests, CI and security checks passed.
Actual local SQLite restart/alarm checks passed. The complete
[local batch game](qa-impeccable-local/browser-game.md) passed 173 assertions
with independent player profiles and a read-only display, five answers and five
predictions each, ten automatic verdicts and matching 225/−25 final scores.
The [classic motion game](qa-impeccable-motion-local/browser-motion.md) passed
83 assertions, preserving timed expiry, keyboard behavior, refresh, clock skew,
missing-GSAP fallback and live reduced-motion cancellation.

New checks cover visible sound grouping/Ready instructions, live confidence-risk
copy, 320/390/768px phase labels, scroll-reachable mobile entry, ordered verdict
starts, cleared exposure clip/transform styles, pause/resume without replay and
mobile final-history keyboard expansion. During exposure and results, 5,115
animation-frame samples found no transform on the main surface or sticky
playback toolbar. The [live batch game](qa-impeccable-deployed/browser-game.md) and
[live classic motion game](qa-impeccable-motion-deployed/browser-motion.md)
repeat gameplay on Cloudflare version `33e49aec-94d7-4435-b441-7999972b1ea7`.
[Release hashes](qa-impeccable-deployed/release.md) match the served assets to the
verified build. The revised live exposure cleanup check retains original animated
nodes before Pause replaces the panel; the earlier local post-pause style
snapshot alone does not prove completion cleanup. These headless checks do not
measure human-perceived audio,
physical screen readers or latency between separate physical computers.

## Compact mobile reveals and sound setup

Application commit `60140c1951341cb9d97337bc2d0fe52b7eb5cec1` preserves the
side-chat UI refinements. All 71 application tests, 27 repository tests,
local CI checks and security checks passed; independent code/visual review found no
material issues. No backend rules or dependencies changed.

The full game passed on the [local SQLite Worker](qa-ui-refinements-worker/browser-game.md)
and [live HTTPS game](qa-ui-refinements-deployed/browser-game.md): five answers
and five predictions per player, ten automatic verdicts and matching 225/−25
scores. Tests verify visible sticky pause/countdown controls before and after
mobile scrolling, compact 390px results, a single Enable sound action, Ready
preferences before unlock, timed-only pace help, future-answer/score privacy,
refresh, native radios, reduced motion, unique IDs and clean browser logs.
The original [Node checkpoint](qa-ui-refinements/browser-game.md) is retained.

Cloudflare version `3aa4c64b-9363-49ca-8417-45c6a6931728` serves the verified
code. [Release identity and hashes](qa-ui-refinements-deployed/release.md) record
byte-for-byte public asset verification. Version-nine caching includes the
reaction module while preserving private API exclusions and coherent upgrades.
Issue #17 tracks delivery; later commits add documentation/evidence only.
Audio API tests do not judge perceived sound quality; physical devices and
screen-reader behavior remain separate checks.

## Five-question batches, timed exposure and audio

The local candidate passes 67 application tests and 27 template tests, syntax,
build, formatting, Markdown and security checks. Engine/DO coverage includes
private per-player cursors, pooled phase expiry, published-only scoring/history,
late alarms, skipped cards, lineup changes, deduplication and pause/resume.
The real workerd/SQLite test restores private batch choices and paused exposure
and reveal positions after abrupt runtime restarts. Actual Durable Object alarms
publish successive scores without polling, preserving remaining reveal time.

Two independent player profiles and a read-only display completed the entire
five-question game on local workerd/SQLite: five answers, then five predictions,
a 3.2-second exposure and ten automatic eight-second verdicts, ending at matching
225/−25 scores. The [batch game report](qa-batch-local/browser-game.md) covers
future-answer/score privacy, independent progress, pause/resume by either player,
refresh without deadline reset, keyboard radios, reduced motion, 320px home and
answer reflow, 390px reveal reflow, unique IDs and clean browser logs.
A local recording is `artifacts/bad-influence-batch.webm`.

Audio checks observe actual browser AudioContext/oscillator starts, gesture
unlock, separate music/effects controls and per-device preference isolation and
persistence. Unit tests cover cue deduplication, hidden-tab silence, rejected API
fallback, cleanup and bounded scheduling after a delayed timer. These checks do
not assess human-perceived sound quality.

The [classic compatibility motion report](qa-batch-classic-local/browser-motion.md)
also completes the original four-round timed game at 70/110, with private expiry,
GSAP interruption/reduced-motion behavior, clock skew and refresh recovery.
The existing deck, original prompt IDs, production account, SQLite binding,
rate limits and GSAP dependency are preserved. The version-eight app-shell cache
includes the new audio module; private API state is never cached.

Independent visual review found no material design changes needed. Its pause
notice nickname-injection finding was fixed by escaping the name before HTML
rendering. The [hostile-nickname regression](qa-batch-local/browser-nickname.md)
passes against the rebuilt SQLite Worker: literal nickname text, no injected tag
and paused state preserved. The [standalone preview](qa-batch-preview/preview.md)
completed five answers/predictions and ten automatic verdicts; a separate skip
probe verified explicit privacy copy, unchanged scores and automatic advance.
Cloudflare version `967c407f-baac-42d7-ab91-7acf59e2a5b0` is deployed from
application commit `9fd5c846a48365cf9a4ad6289b99807076979a94`. The complete
[five-question live game](qa-batch-deployed/browser-game.md) passed with matching
225/−25 standings, private future answers/scores, ten automatic verdicts,
paused refresh recovery and independent audio controls. The
[live nickname regression](qa-batch-deployed/browser-nickname.md) passed too.
The [live classic timed game](qa-batch-classic-deployed/browser-motion.md) retained
70/110 standings and its interruption/expiry behavior. All observed browser
sessions had clean error checks. [Release identity and public asset hashes](qa-batch-deployed/release.md)
confirm the served assets match the candidate byte for byte. PR #16 delivers
issue #15. The final evidence commit contains no application changes.

## GSAP and installed animation skills

GSAP 3.15.0 now coordinates the real phase slides, staggered question/choice
entrances, mascot crouch/hop/landing, locked-answer peeks, result scores and final
standings. It loads from the local app shell, including the standalone preview.
All fourteen requested Emil Kowalski skills are installed and locked in the
project. Applicable GSAP, Motion, animate, Emil and Vercel guidance informed this
change; Motion is guidance rather than a second installed animation engine.
See [implementation and skill provenance](motion-implementation.md).

The final candidate passes 49 application tests and 27 template tests, syntax,
formatting, Markdown, the verified local-vendor build, workflow security checks
and the dependency audit. The offline shell test follows HTML scripts and their
module dependencies, including GSAP. The multiplayer backend and 90-question
deck are unchanged by this release.
Clean-runner CI exposed the inherited absence of a dependency-install step;
the app check/test/build tasks now share a frozen-lockfile install prerequisite.

The final local four-round game passed in two independent browser profiles,
including matching 210/-10 standings, private answers, refreshed seats, native
keyboard controls, read-only display controls, 320px reflow and clean browser
logs. See the [local game report](qa-gsap-game-local/browser-game.md).
The regenerated standalone HTML also completed its four-round simulated-opponent
demo without page errors; see the [preview report](qa-gsap-preview/preview.md).
The local multiplayer recording is `artifacts/bad-influence-gsap.mp4`.

The separate four-round timed game also passed: both sessions finished with
matching 70/110 scores after one private, no-penalty timeout. The browser test
verifies GSAP labels and staggers, the 290ms slide, mascot hop and lock peek,
active-context restoration on a real partner update, live reduced-motion
cancellation without replay, server countdowns under clock skew and refresh,
and operation without `Element.animate` or the optional GSAP global. See the
[timed motion report](qa-gsap-motion-local/browser-motion.md). Only the focused
interruption probes slow the test player's timeline; normal gameplay uses the
requested durations. Both sessions run on one machine, so physical cross-network
latency remains unmeasured.

Request-busy buttons now update in place, so clearing pending state cannot
truncate a new phase entrance. Real state changes still replace private content
immediately and revert the old animation context. An independent code review
found no material issues in that change and the interruption test.

Cloudflare version `b41cefaf-7332-4278-852b-1e5dac6877fe` is deployed from
application commit `e218f7b99f7dd1d58aa7240e7449f7ce52f04424`. Both four-round
suites passed again on live HTTPS: untimed 210/-10 and timed 70/110 after the
private timeout. See the [live game report](qa-gsap-game-deployed/browser-game.md)
and [live timed motion report](qa-gsap-motion-deployed/browser-motion.md).
The served GSAP file returns HTTPS 200 with the existing self-only script policy
and matches the local vendor asset's SHA-256:
`92bb9a96476f983d212a2bc4f54c889039c1696dd4461d40a736860938570fbb`.
PR #12 delivers issue #11.

## Supplied situation questions

The 90-question candidate passes 49 application tests and 27 template tests.
It has 30 questions written for each tone, with cumulative selectable pools of
30 Mild, 60 After hours and 90 Couples. A compatibility test verifies that all
original 60 question IDs, text, choices, packs and order remain unchanged for
persisted rooms. The appended q061–q090 include fourteen editorial adjustments
for distinct responses and feasible premises; see the [review](question-batch-review.md).
This does not constitute an editorial review of the original starter deck.

An independent tester completed a 12-round Couples game in separate browser
profiles with both players at 12/12 and 220 points. Five newly added questions
appeared, and every rendered prompt matched the canonical source and the
browser-imported served module. This supplemental run preceded the final copy
changes to q063, q066 and q073; see the [content report](qa-questions-local/question-content.md).
The final rebuilt candidate also completed the full four-round browser suite,
including privacy, refresh recovery, keyboard controls, 320px layout and clean
browser logs. Both players saw matching 210/-10 standings. See the
[final local game report](qa-questions-local/browser-game.md).

The version-six app-shell cache includes the expanded deck and waits for old
tabs to close before activating. Existing game decks keep their saved questions.
The standalone preview was regenerated with the same 90-question source.

Cloudflare version `cc7dd8b8-54a7-4066-9672-43d47311bd03` is deployed from
application commit `625c3aa3f1d349fb527d7abd72196313afbc4e7b`. The complete
four-round suite passed on the live HTTPS game with matching 210/-10 standings,
private answers, refreshed seats, keyboard controls, narrow layouts and clean
browser logs. See the [live game report](qa-questions-deployed/browser-game.md).
The live question module matches the reviewed source byte-for-byte, with SHA-256
`260fe269751b665e8f12709b89b2018bc870a5fa5f72e52235da64d29a8e725a`.

## Approved devil and fuller game screens

The release candidate passes all 48 application tests and 27 template tests,
plus security checks. The independent review's red-panel keyboard focus finding
was fixed with a cream focus outline. Phase labels and small muted text were
darkened, and the scores/status strip now has an explicit accessible group.
New phases reset page scroll so a mobile player sees the next question heading.

Two independent browsers completed all four rounds on the local durable Worker
with matching 210/-10 scores. The final run includes the accessibility and scroll
fixes. Mascot images load locally with empty alternative text and hidden
decorative wrappers; home, lobby, questions, display, reveal and final screens
have unique IDs. Refresh recovery, keyboard navigation, 320px reflow, display
privacy and browser logs pass. See [full game report](qa-devil-game/browser-game.md).

The timed suite verifies full-width 290ms horizontal entrances, mascot motion,
same-phase deduplication, live reduced-motion cancellation and unavailable
animation-API fallback, alongside shared deadlines, refresh recovery and a real
private no-penalty timeout. See [motion report](qa-devil-motion/browser-motion.md).

The regenerated offline HTML embeds all three WebP poses and completes the
four-round solo demo without page errors. Settled home, answer, prediction,
reveal and final screens have no axe WCAG A/AA violations. Gradient contrast
checks remain manual/incomplete in axe; this is not a full accessibility audit.
Keyboard navigation confirmed the skip control's cream focus outline on red.
The complete multiplayer recording is local at
`artifacts/bad-influence-devil-final.webm` and its MP4 counterpart.

The three local transparent WebP assets total about 440 KB. Their generation
mode, final prompts and paths are recorded in [mascot assets](mascot-assets.md).
They are included in the version-five app-shell cache and standalone preview.
Backend room storage, private projections and scoring remain unchanged.

Cloudflare version `4d0503e7-b057-4cf0-b9ad-47920003f95d` is deployed from
application commit `6f091a837f7c3163f7723f7fdde7eb6a0726ef32`. Both complete browser
suites passed on the actual HTTPS game: untimed scores 210/-10, and timed scores
70/110 after a private no-penalty timeout. See the [deployed game report](qa-devil-game-deployed/browser-game.md)
and [deployed motion report](qa-devil-motion-deployed/browser-motion.md). Local
mascot assets return HTTPS 200 with the application's self-only security policy.

## Motion and timed play continuation

The updated implementation passes 48 application tests and 27 template tests,
plus the security checks. New coverage includes phase-only deadline changes,
exact-boundary expiry, no-penalty private voids, restored deadlines, host-grace
alarm coexistence, accepted retries across expiry and offline module caching.

The real workerd/SQLite restart test also restores a running 30-second phase
after abrupt process loss, then observes the alarm's reveal over SSE without
polling. The original four-round persistence/scoring checks still pass.

Two independent browsers completed the updated untimed game on the local
durable Worker, matching all reveals and final scores (210/-10). See
[full game report](qa-motion-game/browser-game.md). A separate four-round timed
game passed 59 assertions, including a real timeout, score/answer privacy,
refresh without timer reset, a five-minute client clock skew, new deadlines
per phase, 320px layout, lock-in feedback, question/reveal/final motion,
same-phase animation deduplication and live reduced-motion cancellation.
Both players finished with 70/110 points and three scored attempts. See
[motion and timer report](qa-motion-local/browser-motion.md).

The regenerated standalone preview was also played through all four rounds.
Its question animations execute, answer/prediction/reveal/skip/final screens
work, and the browser reports no page errors. A labeled solo-demo recording
is available locally at `artifacts/bad-influence-motion.webm`, with its idle
lead-in removed in `artifacts/bad-influence-motion.mp4`. It demonstrates the
motion flow; network multiplayer is covered by the independent browser runs.

Cloudflare version `70e1f5c6-5dbd-4432-be8f-38c24cd47886` is now deployed from
application commit `90e0177f0c8731834fd635d79e98908d192e2ecd`. Both complete-game
browser suites passed again on the live HTTPS URL: untimed scores 210/-10 and
timed scores 70/110 after one private no-penalty timeout. See the
[deployed full game report](qa-motion-game-deployed/browser-game.md) and
[deployed motion/timer report](qa-motion-deployed/browser-motion.md). The new
animation module returns HTTPS 200 with the same self-only security policy.

## Verified locally

- The inherited 29 Node tests passed again: game rules, HTTP privacy,
  authorization, concurrent scoring, reconnects and app-shell cache contracts.
- Durable Object tests cover restoring state after object recreation, failed
  writes leaving state unchanged, concurrent join idempotency, expiry, method
  and payload validation, cross-origin rejection, host grace preservation,
  stream backpressure transfer, safe request IDs and rejoining an empty room.
- Template infrastructure checks and its security workflow audits pass locally.
- Wrangler 4.143.0 bundles the actual Worker and parses SQLite DO, assets and
  rate-limit bindings successfully in deployment dry runs.
- `node tests/worker-runtime.mjs` completed all four rounds on actual local
  workerd/SQLite storage. It forcibly killed the runtime after a private answer
  and after concurrent predictions, restarted against the same storage, and
  verified unchanged seats, choices, privacy, action deduplication and scores.
- `BASE_URL=http://127.0.0.1:8787 QA_OUT=docs/qa-worker node tests/browser-game.mjs`
  completed all four rounds in two independent headless browser sessions on
  the durable Worker. Each reveal and final scores matched: Avery 210 (4/4),
  Blair -10 (0/4). Both players refreshed into their seats. Native radio keyboard
  navigation, read-only display controls, 320px reflow and error-free browser
  consoles passed. See [Worker browser report](qa-worker/browser-game.md).

The same browser suite passed on the inherited Node transport; that reference
run is in [Node browser report](qa-current/browser-game.md). Screenshots in
these target-specific directories show real rooms, rather than the solo demo.

## Initial deployed HTTPS verification

[Bad Influence](https://bad-influence.spencer-8ec.workers.dev) is deployed to
Cloudflare, version `0002339e-4a77-445a-88f9-ada4a4224ec9`, from application
commit `3bdb34972fefe1da813e4d7d3bc3d08ffbf6cbd6`. The same complete four-round
browser suite passed on that actual HTTPS URL with two independent sessions,
matching reveals/final scores, fresh seat reloads, keyboard controls, display
privacy and 320px reflow. See [deployed report](qa-deployed/browser-game.md).
The shell returns HTTPS 200 with security headers, and the service worker has
`Cache-Control: no-cache`. No API state or credentials enter app-shell caches.

The initial delivery suites passed 39 application tests and 27 template tests;
security checks and real SQLite restart verification passed. GitHub CI initially
identified a missing mise npm dependency sidecar; the lock sidecars are tracked
so a clean runner can reproduce the pinned toolchain.

## Remaining limits

- The independent browser sessions represent two separate computers, but no
  physical computers on separate home networks have been operated here.
- Physical iPhone/Android installation, device sleep/resume, actual smart TV
  distance and native TV browser compatibility remain untested.
- Service-worker cache contracts are automated; a physical installed-app
  upgrade lifecycle has not been verified.
- Larger-party device play, screen-reader review and adversarial load testing
  remain separate checks. Rate limits provide bounded abuse protection, not
  comprehensive mitigation.
- Human fun, tone, prompt quality and final visual approval require a playtest.

No session credentials or raw private room state are included in reports.
