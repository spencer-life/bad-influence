# Design direction

## Thesis

A grown-up tabletop party game on a screen: clear type, warm paper, generous cherry-red and coral accents, dry game copy, and a mischievous cartoon devil. The user approved the three-pose devil concept and requested fuller screens and lively horizontal question transitions. The prompt remains the hero; answer choices are large, readable controls.

## Current proposal

Warm off-white background, charcoal text, burgundy, cherry and coral emphasis. The original generated devil holds a pitchfork by default, hops into phases, and peeks from waiting panels. Artwork is local, transparent WebP, decorative and excluded from accessibility announcements. No remote fonts. The sole browser animation dependency is the locally served GSAP core. Containers serve joining, waiting and reveal results; answer options have substantial boundaries.

The invitation headline now uses Georgia with system serif fallbacks, giving the home screen a tabletop/editorial voice without downloading fonts. Game prompts and controls retain Arial / Helvetica / system sans-serif for compact legibility. This remains a design proposal for human playtesting.

The desktop play screen uses two columns: prompt/context on the left, answer or prediction controls on the right. Phones use a single column with large touch targets. Each player's screen includes everything necessary to play; there is no “look at the TV” requirement. The optional display receives only public state and never includes interactive submission controls.

## Interaction commitments

Use native buttons, labels, radio groups, forms and tables. Keep keyboard focus obvious, allow zoom, wrap real text, preserve radio navigation and support reduced motion. Show connection state and locked-answer state in words. Never communicate correctness with color alone. Do not add sound until there is a mute control and desktop-only games avoid duplicated audio.

GSAP timelines mark a real change: horizontal screen entrances, staggered choices,
mascot crouches, hops, landing bounces and peeks, acknowledged lock-in feedback, scored reveal cards and
a brief final-score celebration.
Use transform/opacity, short ease-out transitions and immediate access to
controls. Do not replay entrances on presence changes, repeated snapshots or
selection updates. Cancel stale effects when the phase changes, and respect
reduced motion at load and when the preference changes.

Pace is a room choice: untimed by default, or 30/60 seconds per answer and
prediction phase. Deadlines belong to the server and survive reloads; the
client renders elapsed time without re-rendering the whole screen. Expiry skips
privately without scoring. Reveals and final standings remain unhurried.
Do not announce the clock every second or pulse/flashing-animate urgency.

## Evidence actually consulted

Native GPT Pages were not accessible through the exposed connectors. Do not claim to have read the user's current Pages. Relevant saved Library copies were found: `07-DESIGN-QUALITY-GUARDRAILS.md`, `08-TYPOGRAPHY-GUIDE.md`, and Web Design Lab routing material. They prioritize hierarchy before decoration, product-specific layout, restrained font counts and live rendered evidence. These copies may be older than the user's Pages.

The current official `vercel-labs/agent-skills` Web Design Guidelines skill and its `vercel-labs/web-interface-guidelines` source were read. The useful guidance here concerns semantics, focus, input labels, responsive content, reduced motion and lightweight rendering. Vercel's React-specific recommendations are not a reason to introduce React into this vanilla-JavaScript game.

## Review before calling this finished

Review the live lobby, answer, prediction, reveal, final-score and reconnect screens—not just the home page. Check short and long names, long options, keyboard-only interaction, 320px reflow, desktop zoom, every tone, dark-room legibility and phone safe areas. Check the display at actual TV distance. Compare this proposal with the user's current design Pages once accessible.

Generated screenshots in `docs/screenshots` show the original simulated game. Current target-specific QA screenshots show actual multiplayer rooms. The user approved the devil concept and requested the richer red direction; final human gameplay taste review remains useful.

## Continuation review

The local design-taste skill guided the home surface (variance 5, motion 2, density 3). Its marketing-page scope was not applied to multiplayer state logic. The included warm-paper brief governs the light theme. Vercel web-design-guidelines was installed through find-skills; its current primary guidelines were reviewed for semantics, focus, errors, wrapping and touch. Independent agent-browser runs now cover desktop and 320px home, lobby, answer, reveal, final scores and read-only display on the real durable backend. See `docs/qa-worker/` for fresh rendered evidence.
