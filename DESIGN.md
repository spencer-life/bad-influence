# Design direction

## Thesis

A grown-up tabletop party game on a screen: clear type, warm paper, generous cherry-red and coral accents, dry game copy, and a mischievous cartoon devil. The user approved the three-pose devil concept and requested fuller screens and lively horizontal question transitions. The prompt remains the hero; answer choices are large, readable controls.

## Current proposal

Warm off-white background, charcoal text, burgundy, cherry and coral emphasis. The original generated devil holds a pitchfork by default, hops into phases, and peeks from waiting panels. Artwork is local, transparent WebP, decorative and excluded from accessibility announcements. No remote fonts. The sole browser animation dependency is the locally served GSAP core. Containers serve joining, waiting and reveal results; answer options have substantial boundaries.

The invitation headline now uses Georgia with system serif fallbacks, giving the home screen a tabletop/editorial voice without downloading fonts. Game prompts and controls retain Arial / Helvetica / system sans-serif for compact legibility. This remains a design proposal for human playtesting.

The desktop play screen uses two columns: prompt/context on the left, answer or prediction controls on the right. Phones use a single column with large touch targets. Each player's screen includes everything necessary to play; there is no “look at the TV” requirement. The optional display receives only public state and never includes interactive submission controls.

## Interaction commitments

Use native buttons, labels, radio groups, forms and tables. Keep keyboard focus obvious, allow zoom, wrap real text, preserve radio navigation and support reduced motion. Show connection state and locked-answer state in words. Never communicate correctness with color alone. Music and sound effects have separate visible per-device mute controls. Before gesture unlock, selected preferences read “Ready” beside one “Enable sound” action; they read “On” after unlock. A visible hint explains that sound is optional and how to activate it; the
controls form a named group. Audio goes silent in hidden tabs and never carries information absent from the screen.

Cherry remains the primary game color. A muted evergreen distinguishes correct
point gains, reactions and matched actual answers; misses retain burgundy/red.
Named verdicts and signed points convey the outcome independently of color.
Setup values must remain fully readable at intermediate desktop widths; answering
pace moves below Tone and Questions when the entry panel is narrow. The tablet
invitation uses a smaller headline and mascot so the name field appears sooner.

GSAP timelines mark a real change: horizontal question entrances, staggered choices,
mascot crouches, hops, landing bounces and peeks, acknowledged lock-in feedback, scored reveal cards and
a brief final-score celebration.
The devil hosts the primary game flow with distinct finite cues: a lobby bow,
curious prediction lean, exposure summons, correct-result hop, incorrect-result
double-take, skipped-question acknowledgement and finale bow/cheer. Outcomes
come only from the current published verdict; the character never predicts a
private or future result. Utility/error states keep their controls steady.
Use transform/opacity, short ease-out transitions and immediate access to
controls. Do not replay entrances on presence changes, repeated snapshots or
selection updates. Cancel stale effects when the phase changes, and respect
reduced motion at load and when the preference changes.

Players answer five private questions before predicting five choices. Progress
shows each player's batch counts. A bold red exposure screen stages its two headline lines and gives the approved
devil a finite entrance; timed reveals call out one person's guess at a time.
Prediction, truth, points and reaction arrive in order; a short horizontal mask
uncovers the actual answer after the prediction. The playback toolbar
stays stationary. The finale uses its own short entrance.
Keep the prompt and actual choice readable. Reveal playback sits above the result
in a sticky toolbar, keeping pause/resume and the countdown available while
scrolling. A compact mobile intro leads directly to the entry form. The phase tracker
wraps into its own row with readable labels at narrow widths. Pre-game copy
explains confidence stakes; lock controls state that submitted choices are final.
Compact mobile spacing preserves readable choices and touch targets;
final results remain available for review. Reaction copy uses confidence stakes
and earlier published verdicts, never information from an upcoming result.

Answering pace is a room choice: untimed by default, or pooled 30/60-second
budgets per question. Deadlines belong to the server and survive reloads; the
client renders elapsed time without re-rendering the whole screen. Expiry skips
incomplete questions privately without scoring. Reveals advance every eight
seconds but can be paused; final standings have no timer.
Do not announce the clock every second or pulse/flashing-animate urgency.

## Evidence actually consulted

The batch-flow extension has editable [private answer](https://www.figma.com/design/wKXiUX67nZYgJgAPR3MaXu?node-id=5-2)
and [exposure/reveal](https://www.figma.com/design/wKXiUX67nZYgJgAPR3MaXu?node-id=5-57)
reference frames. These cover only the new states and retain the existing
identity. Figma had no Arial/Georgia families available, so its canvas uses
documented Noto stand-ins; the app retains its original CSS font stacks. The
approved WebPs uploaded as editable image fills, but Figma's screenshot renderer
omitted those fills. Browser checks verify the actual local artwork. The Figma
frames are layout references; GSAP motion is authored in the app.

Native GPT Pages were not accessible through the exposed connectors. Do not claim to have read the user's current Pages. Relevant saved Library copies were found: `07-DESIGN-QUALITY-GUARDRAILS.md`, `08-TYPOGRAPHY-GUIDE.md`, and Web Design Lab routing material. They prioritize hierarchy before decoration, product-specific layout, restrained font counts and live rendered evidence. These copies may be older than the user's Pages.

The current official `vercel-labs/agent-skills` Web Design Guidelines skill and its `vercel-labs/web-interface-guidelines` source were read. The useful guidance here concerns semantics, focus, input labels, responsive content, reduced motion and lightweight rendering. Vercel's React-specific recommendations are not a reason to introduce React into this vanilla-JavaScript game.

## Review before calling this finished

Review the live lobby, answer, prediction, reveal, final-score and reconnect screens—not just the home page. Check short and long names, long options, keyboard-only interaction, 320px reflow, desktop zoom, every tone, dark-room legibility and phone safe areas. Check the display at actual TV distance. Compare this proposal with the user's current design Pages once accessible.

Generated screenshots in `docs/screenshots` show the original simulated game. Current target-specific QA screenshots show actual multiplayer rooms. The user approved the devil concept and requested the richer red direction; final human gameplay taste review remains useful.

## Continuation review

The local design-taste skill guided the home surface (variance 5, motion 2, density 3). Its marketing-page scope was not applied to multiplayer state logic. The included warm-paper brief governs the light theme. Vercel web-design-guidelines was installed through find-skills; its current primary guidelines were reviewed for semantics, focus, errors, wrapping and touch. Independent agent-browser runs now cover desktop and 320px home, lobby, answer, reveal, final scores and read-only display on the real durable backend. See `docs/qa-worker/` for fresh rendered evidence.
