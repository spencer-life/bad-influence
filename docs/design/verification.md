# Verify interface and motion changes

Use this reference for changes to browser screens, interaction, accessibility,
or animation. Select checks for the changed behavior and its risk. Read the
[design workflow](workflow.md) and [resource routes](resources.md) only when
needed. Existing reports are historical evidence; inspect the current source
and run the relevant check for the current candidate when verification is in
scope.

## Browser and game checks

Use the shared Agent Browser guide and available `agent-browser` CLI for
headless checks. If unavailable, use a supported browser for equivalent
checks and report any missing coverage. Inspect its current help and use separate named profiles when a
flow needs independent players. Use the native browser for interactive visual
review when requested or when it offers the appropriate access. Do not infer
authentication or product support from a listed plugin alone.

The project scripts exercise the real local Worker backend:

| Check | Covers |
| --- | --- |
| `mise run app:browser` | Complete untimed game in two independent sessions, scoring, privacy, refresh recovery, keyboard use, narrow layout, and read-only display. |
| `mise run app:motion` | Timed game, server deadlines, timeout behavior, phase transitions, mascot motion, interruption cleanup, and reduced-motion changes. |
| `mise run app:runtime` | Persistence and restart behavior against the local runtime, for backend changes. |

Follow [README.md's verification instructions](../../README.md#verify) to set
`BASE_URL` and `QA_OUT` for a running local Worker and choose the appropriate
report directory. For a UI change, inspect the affected real states at desktop
and 320px, with keyboard focus and reduced motion. For motion, check entry timing,
state changes during playback, cleanup, and immediate control access. For backend
changes, retain the two-player privacy and persistence checks. Use `docs/QA.md` to find
the latest reports and screenshots; they do not prove an untested working tree
or deployed version.

Review semantic labels, native control behavior, visible focus, contrast,
reflow, text zoom, errors, console output, and failed requests as relevant.
Accessibility snapshots and automated scans help find issues, but do not replace
keyboard and rendered-state checks. Record motion or performance traces only
when timing or a plausible rendering cost makes that evidence useful. Fix
observed problems and rerun affected behavior rather than repeating unrelated
audits.

Report what ran, target (local or deployed), observed behavior, and limits. A
local two-session run verifies independent browser state on one host; it does
not measure physical cross-network latency. A standalone preview verifies its
demo flow, not multiplayer backend behavior. Deploy and verify only when the
task includes a release; documentation-only updates do not require browser or
deployment checks.
