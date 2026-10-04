# Bad Influence continuation

The starter is imported into `spencer-life/bad-influence`, a private repository
created from `spencer-life/project-template`. Template initialization was merged
in PR #3. Build/release work was tracked in issue #2; motion/timers in issue #5.
The approved devil, richer reds and full screen motion are tracked in issue #7.

The main use case remains two adults on two separate computers, each with a
complete playable screen. Phones and a shared display are optional. Retain the
plain browser app, original prompt deck, consent, skip flow and private state
projection. No runtime AI, accounts or separate controller app is needed.

Production uses `worker.mjs`: one SQLite-backed Durable Object per room,
serialized mutations and durable acknowledgement. `shared/engine.mjs` remains
the authoritative rules engine. The local Node `server.mjs` is an inherited
in-memory reference server, not production storage. The client retries an
ambiguous network action with the same action ID and reconciles from state.

Rooms optionally use 30/60 seconds per answer and prediction phase; the default
is untimed. `phaseDeadline` is persisted and the alarm schedules the earliest
phase, host-grace or room-expiry deadline. Timeout voids a round privately
without scoring. Accepted command retries stay acknowledged across expiry.
Native CSS/WAAPI motion runs once per real phase or locked-choice transition,
with live reduced-motion cancellation. Countdown updates avoid full rendering.

The design keeps warm paper and charcoal with richer cherry, burgundy and coral,
plus the user-approved cartoon devil. Three transparent local WebP poses cover
the default pitchfork stance, jump and peek. Screen entrances slide horizontally
on real phase changes; decorative effects respect live reduced-motion changes.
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

## Delivered playtest

HTTPS URL: <https://bad-influence.spencer-8ec.workers.dev>. Cloudflare version
`70e1f5c6-5dbd-4432-be8f-38c24cd47886` deployed from application commit
`90e0177f0c8731834fd635d79e98908d192e2ecd`. Two independent browsers completed
both untimed and timed four-round games on that URL, refreshed seats without
resetting deadlines, and agreed on final scores. The real timeout kept answers
private and scores unchanged. Evidence is in `docs/qa-motion-game-deployed/`
and `docs/qa-motion-deployed/`. Physical devices remain untested.

Mise npm tool locks require the tracked `.mise/locks/` dependency sidecars as
well as `mise.lock`; these are reproducibility inputs, not caches. GitHub CI
initially caught the missing sidecars, which were then included.
