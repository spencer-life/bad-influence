# Batch browser verification

Target: <https://bad-influence.spencer-8ec.workers.dev>
Date: 2026-10-04T15:01:58.058Z
Tool: agent-browser CLI, three independent named browser sessions.
Tested release: application commit `9fd5c846a48365cf9a4ad6289b99807076979a94`; Cloudflare Worker version `967c407f-baac-42d7-ab91-7acf59e2a5b0`. Target type: live Cloudflare Worker/SQLite.

## Result

- PASS home mascot artwork is local, loaded, and decorative
- PASS home has unique DOM ids
- PASS wordmark logo mascot artwork is local, loaded, and decorative
- PASS wordmark logo has unique DOM ids
- PASS fresh home honors reduced-motion preference before interaction
- PASS new room defaults to five questions and untimed phases
- PASS fresh home has unique DOM ids
- PASS fresh isolated session starts with independent audio preferences enabled
- PASS muting music leaves effects enabled without creating audio before explicit consent
- PASS explicit Enable audio gesture creates the real audio context
- PASS independent audio preferences persist through refresh
- PASS 320px home has no horizontal overflow ({"width":320,"scrollWidth":320})
- PASS host lobby mascot artwork is local, loaded, and decorative
- PASS host lobby has unique DOM ids
- PASS guest lobby mascot artwork is local, loaded, and decorative
- PASS guest lobby has unique DOM ids
- PASS refresh preserves both independent player seats
- PASS host answer screen mascot artwork is local, loaded, and decorative
- PASS host answer screen has unique DOM ids
- PASS guest answer screen mascot artwork is local, loaded, and decorative
- PASS guest answer screen has unique DOM ids
- PASS 320px answer screen has no horizontal overflow ({"width":320,"scrollWidth":320})
- PASS native answer radios respond to ArrowDown
- PASS locking an answer starts an effect sound while music is muted
- PASS read-only display question mascot artwork is local, loaded, and decorative
- PASS read-only display question has unique DOM ids
- PASS first answer locked: read-only display has no answer, prediction, or unpublished reveal controls
- PASS first answer locked: read-only display omits private choices
- PASS first answer locked: display scores match published verdicts only
- PASS music preference can be restored independently of effects
- PASS effects can be muted while music stays enabled
- PASS Avery’s device audio changes do not affect Blair’s independent preferences
- PASS Avery answer progress counts 1 completed cards
- PASS Avery answer progress counts 2 completed cards
- PASS Avery answer progress counts 3 completed cards
- PASS Avery answer progress counts 4 completed cards
- PASS Avery finishes all answers while Blair remains on the first question
- PASS Avery completed answers before Blair: read-only display has no answer, prediction, or unpublished reveal controls
- PASS Avery completed answers before Blair: read-only display omits private choices
- PASS Avery completed answers before Blair: display scores match published verdicts only
- PASS Blair answer progress counts 0 completed cards
- PASS Blair answer radios respond to ArrowDown
- PASS Blair answer progress counts 1 completed cards
- PASS Blair answer progress counts 2 completed cards
- PASS Blair answer progress counts 3 completed cards
- PASS Blair answer progress counts 4 completed cards
- PASS independent answer cursors see the same five unique questions in order
- PASS both players receive the same answer options on each card
- PASS prediction phase before first guess: read-only display has no answer, prediction, or unpublished reveal controls
- PASS prediction phase before first guess: read-only display omits private choices
- PASS prediction phase before first guess: display scores match published verdicts only
- PASS no standings are published before reveal
- PASS Avery prediction progress counts 0 completed cards
- PASS Avery prediction progress counts 1 completed cards
- PASS Avery prediction progress counts 2 completed cards
- PASS Avery prediction progress counts 3 completed cards
- PASS Avery prediction progress counts 4 completed cards
- PASS Avery sees no result or score change while Blair is still predicting
- PASS Avery predictions sealed before Blair: read-only display has no answer, prediction, or unpublished reveal controls
- PASS Avery predictions sealed before Blair: read-only display omits private choices
- PASS Avery predictions sealed before Blair: display scores match published verdicts only
- PASS Blair prediction progress counts 0 completed cards
- PASS Blair prediction progress counts 1 completed cards
- PASS Blair prediction progress counts 2 completed cards
- PASS Blair prediction progress counts 3 completed cards
- PASS Blair prediction progress counts 4 completed cards
- PASS both prediction cursors cover the same five questions in order
- PASS exposure before first verdict: read-only display has no answer, prediction, or unpublished reveal controls
- PASS exposure before first verdict: read-only display omits private choices
- PASS exposure before first verdict: display scores match published verdicts only
- PASS paused exposure has unique DOM ids
- PASS exposure advances after its paused server time resumes (2661ms, 3s remained)
- PASS first automatic spotlight publishes Avery’s correct +25 prediction
- PASS first verdict changes only Avery’s score
- PASS first verdict: read-only display has no answer, prediction, or unpublished reveal controls
- PASS first verdict: published display omits private-answer labels
- PASS first verdict: display scores match published verdicts only
- PASS 390px paused reveal has no horizontal overflow ({"width":390,"scrollWidth":390})
- PASS paused reveal has unique DOM ids
- PASS Blair refresh restores the same paused beat without resetting the deadline
- PASS spotlight advances on its resumed server deadline (7565ms, 8s remained)
- PASS second automatic spotlight publishes Blair’s current incorrect prediction only
- PASS second verdict changes only Blair’s score by −25
- Verdict 2/10: Blair incorrect −25.
- PASS verdict 3 serializes the expected predictor on the matching question
- PASS verdict 3 publishes only the current result and earlier verdict for its card
- PASS verdict 3 progresses automatically without a Continue click
- PASS verdict 3 applies exactly one Avery score change
- Verdict 3/10: Avery correct +25.
- PASS verdict 4 serializes the expected predictor on the matching question
- PASS verdict 4 publishes only the current result and earlier verdict for its card
- PASS verdict 4 progresses automatically without a Continue click
- PASS verdict 4 applies exactly one Blair score change
- Verdict 4/10: Blair incorrect −25.
- PASS verdict 5 serializes the expected predictor on the matching question
- PASS verdict 5 publishes only the current result and earlier verdict for its card
- PASS verdict 5 progresses automatically without a Continue click
- PASS verdict 5 applies exactly one Avery score change
- Verdict 5/10: Avery correct +25.
- PASS verdict 6 serializes the expected predictor on the matching question
- PASS verdict 6 publishes only the current result and earlier verdict for its card
- PASS verdict 6 progresses automatically without a Continue click
- PASS verdict 6 applies exactly one Blair score change
- Verdict 6/10: Blair incorrect −25.
- PASS verdict 7 serializes the expected predictor on the matching question
- PASS verdict 7 publishes only the current result and earlier verdict for its card
- PASS verdict 7 progresses automatically without a Continue click
- PASS verdict 7 applies exactly one Avery score change
- Verdict 7/10: Avery correct +25.
- PASS verdict 8 serializes the expected predictor on the matching question
- PASS verdict 8 publishes only the current result and earlier verdict for its card
- PASS verdict 8 progresses automatically without a Continue click
- PASS verdict 8 applies exactly one Blair score change
- Verdict 8/10: Blair incorrect −25.
- PASS verdict 9 serializes the expected predictor on the matching question
- PASS verdict 9 publishes only the current result and earlier verdict for its card
- PASS verdict 9 progresses automatically without a Continue click
- PASS verdict 9 applies exactly one Avery score change
- Verdict 9/10: Avery correct +25.
- PASS verdict 10 serializes the expected predictor on the matching question
- PASS verdict 10 publishes only the current result and earlier verdict for its card
- PASS verdict 10 progresses automatically without a Continue click
- PASS verdict 10 applies exactly one Blair score change
- Verdict 10/10: Blair incorrect −25.
- PASS final screen on Avery mascot artwork is local, loaded, and decorative
- PASS final screen on Avery has unique DOM ids
- PASS final screen on Blair mascot artwork is local, loaded, and decorative
- PASS final screen on Blair has unique DOM ids
- PASS final standings agree across independent sessions
- PASS Avery finishes 5/5 at 225 points
- PASS Blair finishes 0/5 at -25 points
- PASS bad-influence-batch15-a has no uncaught page errors
- PASS bad-influence-batch15-a has no console errors or failed requests
- PASS bad-influence-batch15-b has no uncaught page errors
- PASS bad-influence-batch15-b has no console errors or failed requests
- PASS bad-influence-batch15-display has no uncaught page errors
- PASS bad-influence-batch15-display has no console errors or failed requests

Screenshots: `screenshots/` (home at desktop and 320px, paused exposure, paused reveal at desktop and 390px, and final scores).

No room code, session credentials, private storage values, or private answer state are included in this report.

## Limits

- Browser console/error checks cover these three sessions and this five-question, two-player batch.
- Audio checks confirm AudioContext and oscillator creation and independent controls; they do not assess human-perceived sound quality.
