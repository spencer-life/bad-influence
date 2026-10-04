# Timed multiplayer and motion browser verification

Target: <https://bad-influence.spencer-8ec.workers.dev>
Date: 2026-10-04T21:17:21.655Z
Tool: agent-browser CLI with two separately named Chromium sessions; no Playwright.
Tested code state: working tree at execution time. Target type: live Cloudflare HTTPS release 33e49aec-94d7-4435-b441-7999972b1ea7.

Application source: `d7551854f25144a67f4b96cc9684a60e926da6b6`.
Cloudflare release: `33e49aec-94d7-4435-b441-7999972b1ea7`.
Browser test changes were present in the working tree during execution.

## Result

- PASS pinned local GSAP 3.15.0 engine and timeline API load ({"version":"3.15.0","timeline":"function","asset":true})
- PASS GSAP is served from the app-local vendor asset
- PASS home welcome and mascot motion finish without a repeating animation
- PASS new room defaults to untimed play (0)
- PASS solo phase entry works when Element.animate is unavailable
- PASS phase entry safely skips motion when GSAP is unavailable (no error)
- PASS solo demo has no visible phase timer
- PASS player B browser honors reduced-motion preference
- PASS B remains in the same live lobby before start
- PASS player A browser wall clock is intentionally five minutes ahead
- PASS phase entry moves keyboard focus to its heading
- PASS classic answer phase explains that locking is final and private until reveal
- PASS both sessions render an accessible countdown (30, 30)
- PASS both players see the same phase time (30s and 30s)
- PASS countdown starts near the configured 30 seconds (30s)
- PASS reduced-motion preference suppresses question animations on player B
- PASS a five-minute local clock offset does not change the shared countdown (30s and 30s)
- PASS player A screen entrance remains active until the controlled same-phase update
- PASS question transition creates GSAP timeline tweens ([{"method":"fromTo","targets":["main"],"from":{"xPercent":100},"vars":{"xPercent":0,"duration":0.29,"ease":"power3.out","clearProps":"transform"},"position":"screen","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"from","targets":["overline","stage-title","question-help","skip-prompt"],"from":null,"vars":{"y":7,"opacity":0,"duration":0.19,"stagger":0.03,"ease":"power3.out","clearProps":"transform,opacity,visibility,clipPath"},"position":"question","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"from","targets":["choice","choice","choice","choice"],"from":null,"vars":{"y":8,"opacity":0,"duration":0.19,"stagger":0.035,"ease":"power3.out","clearProps":"transform,opacity,visibility,clipPath"},"position":"choices","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"fromTo","targets":["mascot-art phase-devil"],"from":{"y":2,"scaleX":1.03,"scaleY":0.94,"rotation":0,"transformOrigin":"50% 90%"},"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"to","targets":["mascot-art phase-devil"],"from":null,"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"to","targets":["mascot-art phase-devil"],"from":null,"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"to","targets":["mascot-art phase-devil"],"from":null,"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]},{"method":"to","targets":["mascot-art phase-devil"],"from":null,"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]}])
- PASS question enters with a full-width 290ms GSAP slide ({"method":"fromTo","targets":["main"],"from":{"xPercent":100},"vars":{"xPercent":0,"duration":0.29,"ease":"power3.out","clearProps":"transform"},"position":"screen","labels":[{"name":"screen","position":null},{"name":"question","position":"screen+=0.025"},{"name":"choices","position":"screen+=0.04"},{"name":"mascot","position":"screen+=0.04"}]})
- PASS the question timeline animates the mascot pose
- PASS question timeline has named screen and question sequence labels
- PASS question copy and choices use GSAP stagger timing
- PASS mascot timeline has a crouch, hop and landing sequence
- PASS same-phase partner update during the slowed entrance does not replay its GSAP timeline
- PASS same-phase replacement restores root, mascot and question inline styles
- PASS partner lock update leaves their private answer hidden
- PASS 320px timed question has no horizontal overflow ({"width":320,"scrollWidth":320})
- PASS refresh keeps the original deadline (before 28s, after 28s)
- PASS refreshed player clock remains aligned despite five-minute browser clock skew (28s)
- PASS refresh restores the current game screen
- PASS A still cannot see Blair’s locked answer
- PASS answer status updates do not desynchronize the phase clock (27s and 27s)
- PASS server timeout voids an unfinished round without revealing private choices
- PASS timeout changes neither player score (["Avery (you)100 ptsTaking it in","Blair100 ptsTaking it in"])
- PASS expired reveal omits all private answers
- PASS reduced-motion preference also suppresses the timeout reveal effect
- PASS round 2 starts a synchronized fresh countdown (30s, 30s)
- PASS round 2 question transition runs its entrance animation
- PASS round 2 incoming screen has the 290ms GSAP slide
- PASS reduced-motion suppresses round 2 question animations on player B
- PASS player A has a live GSAP timeline for the reduced-motion interruption check
- PASS player A receives a live reduced-motion preference change
- PASS live reduced motion reverts the running GSAP context
- PASS live reduced-motion cancellation removes the active screen timeline and restores inline transforms
- PASS turning reduced motion off does not replay the current phase entrance
- PASS keyboard focus reaches a timed answer choice
- PASS locking an answer animates the waiting confirmation once
- PASS lock feedback uses a labelled timeline with the peeking mascot
- PASS B cannot see A’s locked private answer
- PASS classic prediction phase explains the final lock and point risk ("Final when locked: no undo. Right +25, wrong −25 points.")
- PASS answer-to-prediction transition starts a shared fresh countdown (30s, 30s)
- PASS reduced-motion player reaches the prediction screen
- PASS reduced-motion suppresses prediction-phase animations on player B
- PASS round 2 reveal transition invokes its animation
- PASS reveal timeline labels its result sequence
- PASS reduced-motion suppresses the round 2 reveal effect on player B
- PASS round 2 phase transitions preserve the selected keyboard answer
- PASS round 2 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS round 3 starts a synchronized fresh countdown (30s, 30s)
- PASS round 3 question transition runs its entrance animation
- PASS round 3 incoming screen has the 290ms GSAP slide
- PASS reduced-motion suppresses round 3 question animations on player B
- PASS round 3 reveal transition invokes its animation
- PASS reduced-motion suppresses the round 3 reveal effect on player B
- PASS round 3 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS round 4 starts a synchronized fresh countdown (30s, 30s)
- PASS round 4 question transition runs its entrance animation
- PASS round 4 incoming screen has the 290ms GSAP slide
- PASS reduced-motion suppresses round 4 question animations on player B
- PASS round 4 reveal transition invokes its animation
- PASS reduced-motion suppresses the round 4 reveal effect on player B
- PASS round 4 reveal, mascot, and screen entrance do not replay on same-phase presence update
- PASS final-score transition invokes its celebration animation
- PASS final screen staggers standings from a named timeline label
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
- The first player’s GSAP timelines use a reduced `timeScale()` in the test wrapper only long enough to verify live reduced-motion cancellation and same-phase re-render cleanup; recorded values retain the app’s requested durations.
- Reduced-motion preference is enabled in player B and checked in the live browser context.
