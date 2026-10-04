# Timed multiplayer and motion browser verification

Target: <https://bad-influence.spencer-8ec.workers.dev>
Date: 2026-10-04T07:33:23.230Z
Tool: agent-browser CLI with two separately named Chromium sessions; no Playwright.
Tested code state: working tree at execution time. Target type: deployed Cloudflare 4d0503e7, source 6f091a8.

## Result

- PASS new room defaults to untimed play (0)
- PASS phase entry safely falls back when Element.animate is unavailable
- PASS solo demo has no visible phase timer
- PASS player B browser honors reduced-motion preference
- PASS B remains in the same live lobby before start
- PASS player A browser wall clock is intentionally five minutes ahead
- PASS both sessions render an accessible countdown (30, 30)
- PASS both players see the same phase time (30s and 30s)
- PASS countdown starts near the configured 30 seconds (30s)
- PASS reduced-motion preference suppresses question animations on player B
- PASS a five-minute local clock offset does not change the shared countdown (30s and 30s)
- PASS player A receives a live reduced-motion preference change
- PASS changing reduced-motion during an active transition cancels the running effects
- PASS 320px timed question has no horizontal overflow ({"width":320,"scrollWidth":320})
- PASS question transition invokes Element.animate ([{"marker":"question-round-1","target":"main","duration":290,"keyframes":2,"firstTransform":"translateX(100%)","lastTransform":"translateX(0)"},{"marker":"question-round-1","target":"mascot-art phase-devil","duration":410,"keyframes":5,"firstTransform":"translateY(2px) rotate(0deg)","lastTransform":"translateY(0) rotate(0deg)"},{"marker":"question-round-1","target":"overline","duration":190,"keyframes":2,"firstTransform":"translateY(5px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"stage-title","duration":190,"keyframes":2,"firstTransform":"translateY(5px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"question-help","duration":190,"keyframes":2,"firstTransform":"translateY(5px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"skip-prompt","duration":190,"keyframes":2,"firstTransform":"translateY(5px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"choice","duration":200,"keyframes":2,"firstTransform":"translateY(6px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"choice","duration":200,"keyframes":2,"firstTransform":"translateY(6px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"choice","duration":200,"keyframes":2,"firstTransform":"translateY(6px)","lastTransform":"translateY(0)"},{"marker":"question-round-1","target":"choice","duration":200,"keyframes":2,"firstTransform":"translateY(6px)","lastTransform":"translateY(0)"}])
- PASS question enters with a full-width 290ms horizontal slide ({"marker":"question-round-1","target":"main","duration":290,"keyframes":2,"firstTransform":"translateX(100%)","lastTransform":"translateX(0)"})
- PASS the question transition animates the mascot pose
- PASS refresh keeps the original deadline (before 29s, after 28s)
- PASS refreshed player clock remains aligned despite five-minute browser clock skew (28s)
- PASS refresh restores the current game screen
- PASS changing the selected answer does not replay the entrance animation
- PASS locking an answer animates the waiting confirmation once
- PASS locking an answer does not replay the question entrance over the waiting state
- PASS unanswered player does not see the private choice
- PASS answer status updates do not desynchronize the phase clock (27s and 27s)
- PASS selecting an answer and receiving presence updates do not replay the question entrance
- PASS server timeout voids an unfinished round without revealing private choices
- PASS timeout changes neither player score (["Avery (you)100 ptsTaking it in","Blair100 ptsTaking it in"])
- PASS expired reveal omits all private answers
- PASS reduced-motion preference also suppresses the timeout reveal effect
- PASS round 2 starts a synchronized fresh countdown (30s, 30s)
- PASS round 2 question transition runs its entrance animation
- PASS round 2 incoming screen slides horizontally
- PASS reduced-motion suppresses round 2 question animations on player B
- PASS keyboard focus reaches a timed answer choice
- PASS answer-to-prediction transition starts a shared fresh countdown (30s, 30s)
- PASS reduced-motion player reaches the prediction screen
- PASS reduced-motion suppresses prediction-phase animations on player B
- PASS round 2 reveal transition invokes its animation
- PASS reduced-motion suppresses the round 2 reveal effect on player B
- PASS round 2 phase transitions preserve the selected keyboard answer
- PASS round 2 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS round 3 starts a synchronized fresh countdown (30s, 30s)
- PASS round 3 question transition runs its entrance animation
- PASS round 3 incoming screen slides horizontally
- PASS reduced-motion suppresses round 3 question animations on player B
- PASS round 3 reveal transition invokes its animation
- PASS reduced-motion suppresses the round 3 reveal effect on player B
- PASS round 3 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS round 4 starts a synchronized fresh countdown (30s, 30s)
- PASS round 4 question transition runs its entrance animation
- PASS round 4 incoming screen slides horizontally
- PASS reduced-motion suppresses round 4 question animations on player B
- PASS round 4 reveal transition invokes its animation
- PASS reduced-motion suppresses the round 4 reveal effect on player B
- PASS round 4 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS final-score transition invokes its celebration animation
- PASS reduced-motion suppresses the final-score effect on player B
- PASS both independent sessions finish on the same scores (["1\tBlair\t2 / 3\t110","2\tAvery\t0 / 3\t70"])
- PASS Avery completes three scored rounds for 70 points (["1\tBlair\t2 / 3\t110","2\tAvery\t0 / 3\t70"])
- PASS Blair completes three scored rounds for 110 points (["1\tBlair\t2 / 3\t110","2\tAvery\t0 / 3\t70"])
- PASS bad-influence-motion-a has no uncaught page errors
- PASS bad-influence-motion-a has no console or network errors
- PASS bad-influence-motion-b has no uncaught page errors
- PASS bad-influence-motion-b has no console or network errors

Screenshots: `screenshots/` contains the untimed demo, 320px timed question, and expired-round reveal when those steps were reached.
No room credentials, session tokens, or private local-storage values are recorded.

## Limits

- The timed game uses two independent headless sessions on one runner; it does not measure latency between separate physical computers.
- A single expired answer phase checks the no-penalty timeout path; late-action race behavior remains covered by Worker integration tests.
- The first player’s motion duration is extended by the test wrapper only long enough to verify that a live reduced-motion change cancels active effects; logged durations show the app’s requested values.
- Reduced-motion preference is enabled in player B and checked in the live browser context.
