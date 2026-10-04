# Design direction

## Thesis

A grown-up tabletop party game on a screen: clear type, a warm paper surface, a restrained red accent, and dry game copy. Most of the visual hierarchy comes from scale, spacing and alignment. The prompt is the hero; answer choices are large, readable controls. The UI should feel specific to a prediction game, not like a SaaS dashboard.

## Current proposal

Warm off-white background, charcoal text, muted neutral surfaces and brick-red emphasis. No gradients, glass panels, stock illustrations, decorative charts, endless cards, remote fonts or heavy animation dependencies. A few real containers have a job: joining, waiting and reveal results. Answer options have substantial boundaries rather than decorative hairlines.

The invitation headline now uses Georgia with system serif fallbacks, giving the home screen a tabletop/editorial voice without downloading fonts. Game prompts and controls retain Arial / Helvetica / system sans-serif for compact legibility. This remains a design proposal for human playtesting.

The desktop play screen uses two columns: prompt/context on the left, answer or prediction controls on the right. Phones use a single column with large touch targets. Each player's screen includes everything necessary to play; there is no “look at the TV” requirement. The optional display receives only public state and never includes interactive submission controls.

## Interaction commitments

Use native buttons, labels, radio groups, forms and tables. Keep keyboard focus obvious, allow zoom, wrap real text, preserve radio navigation and support reduced motion. Show connection state and locked-answer state in words. Never communicate correctness with color alone. Do not add sound until there is a mute control and desktop-only games avoid duplicated audio.

Motion marks a real change: staggered question/choice entrances, acknowledged
lock-in feedback, scored reveal cards and a brief final-score celebration.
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

The current official `vercel-labs/agent-skills` Web Design Guidelines skill and its `vercel-labs/web-interface-guidelines` source were read. The useful guidance here concerns semantics, focus, input labels, responsive content, reduced motion and lightweight rendering. Vercel's React-specific recommendations are not a reason to introduce React into this dependency-free starter.

## Review before calling this finished

Review the live lobby, answer, prediction, reveal, final-score and reconnect screens—not just the home page. Check short and long names, long options, keyboard-only interaction, 320px reflow, desktop zoom, every tone, dark-room legibility and phone safe areas. Check the display at actual TV distance. Compare this proposal with the user's current design Pages once accessible.

Generated screenshots in `docs/screenshots` show a simulated game, not a live room. The warm/light direction is proposed; the user has not approved it yet.

## Continuation review

The local design-taste skill guided the home surface (variance 5, motion 2, density 3). Its marketing-page scope was not applied to multiplayer state logic. The included warm-paper brief governs the light theme. Vercel web-design-guidelines was installed through find-skills; its current primary guidelines were reviewed for semantics, focus, errors, wrapping and touch. Independent agent-browser runs now cover desktop and 320px home, lobby, answer, reveal, final scores and read-only display on the real durable backend. See `docs/qa-worker/` for fresh rendered evidence.
