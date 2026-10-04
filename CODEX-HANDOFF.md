# Bad Influence continuation

The starter is imported into `spencer-life/bad-influence`, a private repository
created from `spencer-life/project-template`. Template initialization was merged
in PR #3. Build/release work is tracked in issue #2.

The main use case remains two adults on two separate computers, each with a
complete playable screen. Phones and a shared display are optional. Retain the
plain browser app, original prompt deck, consent, skip flow and private state
projection. No runtime AI, accounts or separate controller app is needed.

Production uses `worker.mjs`: one SQLite-backed Durable Object per room,
serialized mutations and durable acknowledgement. `shared/engine.mjs` remains
the authoritative rules engine. The local Node `server.mjs` is an inherited
in-memory reference server, not production storage. The client retries an
ambiguous network action with the same action ID and reconciles from state.

The design keeps warm paper, charcoal and brick red, with Georgia invitation
headlines and system sans-serif game controls. Local design-taste guidance was
applied to the home surface, and the Vercel web-design-guidelines skill is
installed in `.agents/skills`. Game controls retain native semantics, keyboard
access, reduced motion and 320px reflow. Human taste approval remains open.

Run `mise run ci`, `mise run security`, `mise run app:runtime`, and
`BASE_URL=<running-worker> mise run app:browser` for relevant verification.
See `docs/QA.md` and target-specific reports for current evidence.
Do not treat prior screenshots or old test summaries as present validation.

The original handoff and QA boundary are preserved in `docs/starter/`.
The archive's original screenshots and test reports remain historical evidence.
Follow `AGENTS.md` and the inherited Git workflow for further work.
