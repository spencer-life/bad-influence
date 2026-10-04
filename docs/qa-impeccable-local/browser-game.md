# Batch browser verification

Target: <http://127.0.0.1:8787>
Date: 2026-10-04T21:14:52.427Z
Tool: agent-browser CLI, three independent named browser sessions.
Tested code state: current working tree at execution time. Target type: durable-worker.

Application source: `d7551854f25144a67f4b96cc9684a60e926da6b6`.
Browser test changes were present in the working tree during execution.
A later review found that this run's exposure-style snapshot reads replacement
DOM after Pause. The revised live check retains the original animated nodes;
this local snapshot alone does not prove completion cleanup.

## Result

- PASS home mascot artwork is local, loaded, and decorative
- PASS home has unique DOM ids
- PASS wordmark logo mascot artwork is local, loaded, and decorative
- PASS wordmark logo has unique DOM ids
- PASS fresh home honors reduced-motion preference before interaction
- PASS new room defaults to five questions and untimed phases
- PASS fresh home has unique DOM ids
- PASS sound controls expose a named group ({"role":"group","label":"Sound controls","hint":"Sound optional · Ready; select Enable sound to play","hintVisible":true,"hintRole":"status"})
- PASS visible sound guidance explains that audio is optional and ready ({"role":"group","label":"Sound controls","hint":"Sound optional · Ready; select Enable sound to play","hintVisible":true,"hintRole":"status"})
- PASS untimed setup hides irrelevant clock instructions
- PASS 30-second pace shows the correct pooled batch budget
- PASS 60-second pace updates its instructions without a page replacement
- PASS locked audio shows visible optional/Ready guidance and one Enable sound action
- PASS fresh isolated session starts with independent audio preferences enabled
- PASS muting music leaves effects enabled without creating audio before explicit consent
- PASS explicit Enable audio gesture creates the real audio context
- PASS independent audio preferences persist through refresh
- PASS 320px home has no horizontal overflow ({"width":320,"height":800,"scrollWidth":320,"formTop":597.484375,"nameBottom":680.515625,"submitBottom":1104.171875})
- PASS 320px entry form and name field begin within the first fold ({"width":320,"height":800,"scrollWidth":320,"formTop":597.484375,"nameBottom":680.515625,"submitBottom":1104.171875})
- PASS short 320px entry view has no horizontal overflow ({"width":320,"height":600,"scrollWidth":320,"submitBottom":1104.171875})
- PASS primary entry action remains reachable by ordinary scrolling on the short mobile view
- PASS 390px entry form and name field begin within the first fold ({"width":390,"height":844,"scrollWidth":390,"formTop":591.4375,"nameBottom":674.46875,"submitBottom":1073.328125})
- PASS 390px primary entry action remains reachable by ordinary scrolling
- PASS host lobby mascot artwork is local, loaded, and decorative
- PASS host lobby has unique DOM ids
- PASS guest lobby mascot artwork is local, loaded, and decorative
- PASS guest lobby has unique DOM ids
- PASS reduced-motion preference is active after guest seat restoration
- PASS refresh preserves both independent player seats
- PASS reduced-motion guest enters the answer phase without GSAP timelines
- PASS answer phase explains that locking is final and stays private until reveal
- PASS host answer screen mascot artwork is local, loaded, and decorative
- PASS host answer screen has unique DOM ids
- PASS guest answer screen mascot artwork is local, loaded, and decorative
- PASS guest answer screen has unique DOM ids
- PASS 320px answer screen has no horizontal overflow ({"width":320,"scrollWidth":320,"track":{"left":35,"right":285},"items":[{"left":35,"right":117.65625,"fontSize":12,"current":"step"},{"left":117.65625,"right":201.328125,"fontSize":12,"current":null},{"left":201.328125,"right":285,"fontSize":12,"current":null}],"active":1})
- PASS all 320px phase tracker pills fit within the tracker ({"width":320,"scrollWidth":320,"track":{"left":35,"right":285},"items":[{"left":35,"right":117.65625,"fontSize":12,"current":"step"},{"left":117.65625,"right":201.328125,"fontSize":12,"current":null},{"left":201.328125,"right":285,"fontSize":12,"current":null}],"active":1})
- PASS 320px phase tracker labels remain readable ([{"left":35,"right":117.65625,"fontSize":12,"current":"step"},{"left":117.65625,"right":201.328125,"fontSize":12,"current":null},{"left":201.328125,"right":285,"fontSize":12,"current":null}])
- PASS 390px phase tracker fits and stays readable ({"width":390,"scrollWidth":390,"track":{"left":35,"right":355},"items":[{"left":35,"right":141,"fontSize":12,"current":"step"},{"left":141,"right":248,"fontSize":12,"current":null},{"left":248,"right":355,"fontSize":12,"current":null}],"active":1})
- PASS 768px phase tracker fits and stays readable ({"width":768,"scrollWidth":768,"track":{"left":498.53125,"right":708.609375},"items":[{"left":498.53125,"right":574.5625,"fontSize":12,"current":"step"},{"left":574.5625,"right":648.921875,"fontSize":12,"current":null},{"left":648.921875,"right":708.609375,"fontSize":12,"current":null}],"active":1})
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
- PASS prediction phase updates its final-lock point risk when the stake changes ("Final when locked: no undo. Right +50, wrong −50 points.")
- PASS prediction guidance follows the selected stake before commitment ("Final when locked: no undo. Right +25, wrong −25 points.")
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
- PASS pausing exposure does not replay its entrance
- PASS exposure before first verdict: read-only display has no answer, prediction, or unpublished reveal controls
- PASS exposure before first verdict: read-only display omits private choices
- PASS exposure before first verdict: display scores match published verdicts only
- PASS exposure headline reveals its separate text lines
- PASS exposure entrance uses finite motion timelines ([{"tweens":[{"method":"from","targets":["exposure-curtain"],"vars":{"opacity":0,"duration":0.18,"clearProps":"opacity"},"position":"curtain","startTime":0},{"method":"from","targets":["exposure-line","exposure-line"],"vars":{"yPercent":16,"clipPath":"inset(0 0 100% 0)","opacity":0,"duration":0.3,"stagger":0.14,"clearProps":"transform,opacity,visibility,clipPath"},"position":"challenge","startTime":0.08},{"method":"from","targets":["overline","exposure-question","exposure-footer"],"vars":{"y":6,"opacity":0,"duration":0.2,"stagger":0.06,"clearProps":"transform,opacity,visibility,clipPath"},"position":"challenge+=0.34","startTime":0.42000000000000004},{"method":"fromTo","targets":["mascot-art exposure-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot","startTime":0.48000000000000004},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07","startTime":0.55},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24","startTime":0.72},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37","startTime":0.8500000000000001},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52","startTime":1}],"repeat":0,"duration":1.15}])
- PASS exposure entrance leaves the main screen and sticky playback bar stationary ([{"method":"from","targets":["exposure-curtain"],"vars":{"opacity":0,"duration":0.18,"clearProps":"opacity"},"position":"curtain"},{"method":"from","targets":["exposure-line","exposure-line"],"vars":{"yPercent":16,"clipPath":"inset(0 0 100% 0)","opacity":0,"duration":0.3,"stagger":0.14,"clearProps":"transform,opacity,visibility,clipPath"},"position":"challenge"},{"method":"from","targets":["overline","exposure-question","exposure-footer"],"vars":{"y":6,"opacity":0,"duration":0.2,"stagger":0.06,"clearProps":"transform,opacity,visibility,clipPath"},"position":"challenge+=0.34"},{"method":"fromTo","targets":["mascot-art exposure-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot"},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07"},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24"},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37"},{"method":"to","targets":["mascot-art exposure-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52"}])
- PASS reduced-motion guest enters the exposure phase without GSAP timelines
- PASS completed exposure entrance clears panel opacity and headline clip/transform styles ({"panelOpacity":"","lines":[{"opacity":"","transform":"","clipPath":""},{"opacity":"","transform":"","clipPath":""}]})
- PASS paused exposure has unique DOM ids
- PASS exposure advances after its paused server time resumes (2028ms, 2s remained)
- PASS pausing the current verdict does not replay its entrance
- PASS reduced-motion guest receives the first result without GSAP timelines
- PASS verdict stages its headline and answer comparison ([{"method":"from","targets":["batch-reveal"],"vars":{"opacity":0,"duration":0.15,"clearProps":"opacity"},"position":"verdict"},{"method":"from","targets":["reveal-kicker","reveal-question-row"],"vars":{"y":5,"opacity":0,"duration":0.18,"stagger":0.035,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict"},{"method":"from","targets":["stage-title"],"vars":{"y":8,"opacity":0,"duration":0.24,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.06"},{"method":"from","targets":["avatar","strong"],"vars":{"y":4,"opacity":0,"duration":0.16,"stagger":0.03,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.1"},{"method":"from","targets":["guess-versus-child-1"],"vars":{"y":6,"opacity":0,"duration":0.19,"clearProps":"transform,opacity,visibility,clipPath"},"position":"prediction"},{"method":"from","targets":["versus-mark"],"vars":{"opacity":0,"duration":0.12,"clearProps":"opacity"},"position":"verdict+=0.27"},{"method":"from","targets":["guess-versus-child-3"],"vars":{"y":6,"opacity":0,"duration":0.22,"clearProps":"transform,opacity,visibility,clipPath"},"position":"truth"},{"method":"from","targets":["delta "],"vars":{"scale":0.94,"opacity":0,"duration":0.2,"ease":"back.out(1.3)","clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence"},{"method":"from","targets":["verdict correct"],"vars":{"y":5,"opacity":0,"duration":0.2,"clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence+=0.05"},{"method":"fromTo","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52"}])
- PASS verdict separately reveals points and reaction copy ([{"method":"from","targets":["batch-reveal"],"vars":{"opacity":0,"duration":0.15,"clearProps":"opacity"},"position":"verdict"},{"method":"from","targets":["reveal-kicker","reveal-question-row"],"vars":{"y":5,"opacity":0,"duration":0.18,"stagger":0.035,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict"},{"method":"from","targets":["stage-title"],"vars":{"y":8,"opacity":0,"duration":0.24,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.06"},{"method":"from","targets":["avatar","strong"],"vars":{"y":4,"opacity":0,"duration":0.16,"stagger":0.03,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.1"},{"method":"from","targets":["guess-versus-child-1"],"vars":{"y":6,"opacity":0,"duration":0.19,"clearProps":"transform,opacity,visibility,clipPath"},"position":"prediction"},{"method":"from","targets":["versus-mark"],"vars":{"opacity":0,"duration":0.12,"clearProps":"opacity"},"position":"verdict+=0.27"},{"method":"from","targets":["guess-versus-child-3"],"vars":{"y":6,"opacity":0,"duration":0.22,"clearProps":"transform,opacity,visibility,clipPath"},"position":"truth"},{"method":"from","targets":["delta "],"vars":{"scale":0.94,"opacity":0,"duration":0.2,"ease":"back.out(1.3)","clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence"},{"method":"from","targets":["verdict correct"],"vars":{"y":5,"opacity":0,"duration":0.2,"clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence+=0.05"},{"method":"fromTo","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52"}])
- PASS verdict reveals headline, prediction, actual choice, points, and reaction at distinct ordered times ([0.06,0.16,0.3,0.46,0.51])
- PASS verdict entrance leaves the main screen and sticky playback bar stationary ([{"method":"from","targets":["batch-reveal"],"vars":{"opacity":0,"duration":0.15,"clearProps":"opacity"},"position":"verdict"},{"method":"from","targets":["reveal-kicker","reveal-question-row"],"vars":{"y":5,"opacity":0,"duration":0.18,"stagger":0.035,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict"},{"method":"from","targets":["stage-title"],"vars":{"y":8,"opacity":0,"duration":0.24,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.06"},{"method":"from","targets":["avatar","strong"],"vars":{"y":4,"opacity":0,"duration":0.16,"stagger":0.03,"clearProps":"transform,opacity,visibility,clipPath"},"position":"verdict+=0.1"},{"method":"from","targets":["guess-versus-child-1"],"vars":{"y":6,"opacity":0,"duration":0.19,"clearProps":"transform,opacity,visibility,clipPath"},"position":"prediction"},{"method":"from","targets":["versus-mark"],"vars":{"opacity":0,"duration":0.12,"clearProps":"opacity"},"position":"verdict+=0.27"},{"method":"from","targets":["guess-versus-child-3"],"vars":{"y":6,"opacity":0,"duration":0.22,"clearProps":"transform,opacity,visibility,clipPath"},"position":"truth"},{"method":"from","targets":["delta "],"vars":{"scale":0.94,"opacity":0,"duration":0.2,"ease":"back.out(1.3)","clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence"},{"method":"from","targets":["verdict correct"],"vars":{"y":5,"opacity":0,"duration":0.2,"clearProps":"transform,opacity,visibility,clipPath"},"position":"consequence+=0.05"},{"method":"fromTo","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37"},{"method":"to","targets":["mascot-art result-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52"}])
- PASS verdict animation never transforms main or the sticky playback bar ([])
- PASS verdict entrance uses finite motion timelines
- PASS first automatic spotlight publishes Avery’s correct +25 prediction
- PASS first verdict changes only Avery’s score
- PASS first verdict: read-only display has no answer, prediction, or unpublished reveal controls
- PASS first verdict: published display omits private-answer labels
- PASS first verdict: display scores match published verdicts only
- PASS 390px paused reveal has no horizontal overflow ({"width":390,"scrollWidth":390})
- PASS mobile pause and countdown are visible before scrolling
- PASS mobile pause and countdown remain visible while reading lower content
- PASS 320px compact reveal has no horizontal overflow
- PASS 320px pause and countdown remain visible
- PASS paused reveal has unique DOM ids
- PASS Blair refresh restores the same paused beat without resetting the deadline
- PASS resuming the same verdict does not replay its entrance
- PASS spotlight advances on its resumed server deadline (7279ms, 8s remained)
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
- PASS main and sticky playback bar keep stationary transforms throughout exposure and result playback ({"active":false,"samples":5115,"violations":[]})
- PASS final scores animate into view through the summary container ([{"method":"from","targets":["summary"],"vars":{"y":12,"opacity":0,"duration":0.24,"clearProps":"transform,opacity,visibility,clipPath"},"position":"finale"},{"method":"from","targets":["stage-title"],"vars":{"y":8,"opacity":0,"duration":0.22,"clearProps":"transform,opacity,visibility,clipPath"},"position":"finale+=0.06"},{"method":"from","targets":["tr","tr"],"vars":{"y":6,"opacity":0,"duration":0.2,"stagger":0.04,"clearProps":"transform,opacity,visibility,clipPath"},"position":"standings"},{"method":"from","targets":["finale-mark"],"vars":{"rotation":-14,"scale":0.94,"opacity":0,"duration":0.24,"ease":"back.out(1.5)","clearProps":"transform,opacity,visibility,clipPath"},"position":"finale+=0.16"},{"method":"fromTo","targets":["mascot-art final-devil"],"vars":{"y":2,"scaleX":1.03,"scaleY":0.94,"duration":0.07,"ease":"power1.out"},"position":"mascot"},{"method":"to","targets":["mascot-art final-devil"],"vars":{"y":-13,"scaleX":0.96,"scaleY":1.06,"rotation":-5,"duration":0.17,"ease":"power2.out"},"position":"mascot+=0.07"},{"method":"to","targets":["mascot-art final-devil"],"vars":{"y":2,"scaleX":1.08,"scaleY":0.9,"rotation":2,"duration":0.13,"ease":"power2.in"},"position":"mascot+=0.24"},{"method":"to","targets":["mascot-art final-devil"],"vars":{"y":-8,"scaleX":0.97,"scaleY":1.04,"rotation":-3,"duration":0.15,"ease":"power2.out"},"position":"mascot+=0.37"},{"method":"to","targets":["mascot-art final-devil"],"vars":{"y":0,"scaleX":1,"scaleY":1,"rotation":0,"duration":0.15,"ease":"back.out(1.35)","clearProps":"transform,opacity,visibility,clipPath"},"position":"mascot+=0.52"}])
- PASS final score entrance uses finite motion timelines
- PASS final screen on Avery mascot artwork is local, loaded, and decorative
- PASS final screen on Avery has unique DOM ids
- PASS final screen on Blair mascot artwork is local, loaded, and decorative
- PASS final screen on Blair has unique DOM ids
- PASS final standings agree across independent sessions
- PASS Avery finishes 5/5 at 225 points
- PASS Blair finishes 0/5 at -25 points
- PASS 390px mobile final history fits the viewport and retains all five question summaries ({"width":390,"height":700,"scrollWidth":390,"summaryLeft":22,"summaryRight":368,"cardCount":5,"open":0})
- PASS keyboard opens the first mobile history item and exposes its verdict details
- PASS short 320px final history remains within the viewport ({"width":320,"height":600,"scrollWidth":320,"reviewRight":276})
- PASS bad-influence-impeccable-a has no uncaught page errors
- PASS bad-influence-impeccable-a has no console errors or failed requests
- PASS bad-influence-impeccable-b has no uncaught page errors
- PASS bad-influence-impeccable-b has no console errors or failed requests
- PASS bad-influence-impeccable-display has no uncaught page errors
- PASS bad-influence-impeccable-display has no console errors or failed requests

Screenshots: `screenshots/` (home at desktop and 320px; phase tracker at 320, 390, and 768px; paused exposure/reveal at desktop and 390px; mobile final history and final scores).

No room code, session credentials, private storage values, or private answer state are included in this report.

## Limits

- Browser console/error checks cover these three sessions and this five-question, two-player batch.
- Audio checks confirm AudioContext and oscillator creation and independent controls; they do not assess human-perceived sound quality.
- Automated browser checks do not replace testing with a physical screen reader or listening to the rendered audio.
