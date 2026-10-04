# QA evidence

Current continuation checks use the actual implementation, rather than the
archive's previous results. The original evidence is preserved in `starter/`.

## Verified locally

- The inherited 29 Node tests passed again: game rules, HTTP privacy,
  authorization, concurrent scoring, reconnects and app-shell cache contracts.
- Durable Object tests cover restoring state after object recreation, failed
  writes leaving state unchanged, concurrent join idempotency, expiry, method
  and payload validation, cross-origin rejection, host grace preservation,
  stream backpressure transfer, safe request IDs and rejoining an empty room.
- Template infrastructure checks and its security workflow audits pass locally.
- Wrangler 4.143.0 bundles the actual Worker and parses SQLite DO, assets and
  rate-limit bindings successfully in deployment dry runs.
- `node tests/worker-runtime.mjs` completed all four rounds on actual local
  workerd/SQLite storage. It forcibly killed the runtime after a private answer
  and after concurrent predictions, restarted against the same storage, and
  verified unchanged seats, choices, privacy, action deduplication and scores.
- `BASE_URL=http://127.0.0.1:8787 QA_OUT=docs/qa-worker node tests/browser-game.mjs`
  completed all four rounds in two independent headless browser sessions on
  the durable Worker. Each reveal and final scores matched: Avery 210 (4/4),
  Blair -10 (0/4). Both players refreshed into their seats. Native radio keyboard
  navigation, read-only display controls, 320px reflow and error-free browser
  consoles passed. See [Worker browser report](qa-worker/browser-game.md).

The same browser suite passed on the inherited Node transport; that reference
run is in [Node browser report](qa-current/browser-game.md). Screenshots in
these target-specific directories show real rooms, rather than the solo demo.

## Release checks

Deployment and a fresh browser match on its real HTTPS URL follow local
verification. Current delivery status is recorded in the handoff and issue #2.
Do not infer a deployment from build output or a local browser run.

## Remaining limits

- The independent browser sessions represent two separate computers, but no
  physical computers on separate home networks have been operated here.
- Physical iPhone/Android installation, device sleep/resume, actual smart TV
  distance and native TV browser compatibility remain untested.
- Service-worker cache contracts are automated; a physical installed-app
  upgrade lifecycle has not been verified.
- Larger-party device play, screen-reader review and adversarial load testing
  remain separate checks. Rate limits provide bounded abuse protection, not
  comprehensive mitigation.
- Human fun, tone, prompt quality and final visual approval require a playtest.

No session credentials or raw private room state are included in reports.
