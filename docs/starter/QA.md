# QA evidence and release boundary

This is a tested private-playtest starter, not a certified finished release. Automated checks establish specific behavior, not universal correctness or game quality.

## Completed in this session

**29 Node checks passed, zero failed.** Raw output: `test-results.tap`; summary: `test-summary.json`. Syntax checks also passed; see `syntax-results.txt`.

The checks cover:

- 60 unique, structurally valid questions and bounded tone pools; name/input validation; two-player minimum; eight-player capacity; no late player joins; tone consent and host-only start.
- Private answer lock, prediction lock, exact confidence scoring, fair rotating targets, match completion without repeated prompts, and negative-score play without elimination.
- Explicit per-player/public state projection: no other player's unrevealed answers or credentials; read-only display; no-penalty skip without publishing the skipper; stale-round rejection; forged credentials and scores; duplicate actions and concurrent final submissions without double scoring.
- Actual HTTP room creation/join/actions/state for independent sessions, real event streams, cross-origin rejection, bounded body size, invalid JSON value types, and isolation between rooms.
- Actual event-stream disconnect/reconnect tests: host controls transfer after a grace period, reconnect within grace retains host control, seats do not duplicate, and a returning player can recover host controls after everybody disconnected. Tests use a shortened configurable grace period; default gameplay grace is 25 seconds.
- Service-worker cache contracts in a VM: API requests bypass the cache; room URLs use a generic cached shell key; one active cached release is not mixed with newly fetched scripts. These are not real-device service-worker installation tests.

**10 standalone Chromium UI checks passed, zero JavaScript errors.** Details: `preview-results.json`; screenshots: `screenshots/`. The UI checks rendered the self-contained HTML in memory, without changing managed browser policy. They cover demo labeling, no-network-resource rendering, empty-choice feedback, answer/prediction/reveal progression, selected stakes, skipped rounds, final results, native radio keyboard navigation, phone-sized controls and horizontal reflow at 320, 390, 768 and 1280 pixels.

## Not passed or not performed

| Area | Actual status | Why it matters before release |
| --- | --- | --- |
| Browser + actual HTTP/SSE multiplayer together | Blocked in this environment | Chromium refused localhost navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. API and standalone UI tests were separate. |
| Public multiplayer URL | Not deployed | Static HTML alone cannot synchronize two computers. |
| Surviving process restart, server eviction or deployment | Not implemented | Rooms currently exist only in memory. |
| Physical iPhone/Android installation and resume | Not tested | Manifest/cache source checks do not prove actual PWA installation or sleep/resume behavior. |
| Offline installed-app flow and version upgrade in a browser | Not tested end to end | The service-worker contracts were tested, but actual browser lifecycle was blocked. |
| Actual smart TV browser and couch-distance legibility | Not tested | Responsive desktop layout is not universal TV compatibility. |
| Larger-group browser sessions | Engine rotation tested; group device play not tested | Eight people introduce real pacing, reconnect and readability conditions. |
| Full accessibility audit | Targeted semantics/keyboard/motion/reflow checks only | Still needs screen-reader, zoom and deployed automated/manual review. |
| Adversarial security/load audit | Basic checks only | The local limiter, memory storage and connection caps are not a full production defense. |
| Human playtest and final visual approval | Not yet | Fun, difficulty, confidence balance, deck quality and taste need actual users. |

The real-network browser script, `tests/browser_smoke.py`, is included for an environment that permits access to the running server. It should be run and corrected as needed, not counted as passing merely because it exists. No attempt was made to modify managed browser policies.

## Priority before calling it ready for the couple

Provide a real HTTPS backend with durable serialized room state; complete a match from two independent computers; refresh/reconnect both; verify private projections and score agreement; add a phone and optional display; then verify PWA install, resume and safe updates. Confirm the user likes the visual direction and the adult content level. Report the tested URL and any remaining limits.

## Provenance

`SHA256SUMS.txt` fingerprints source/test files at packaging time. Screenshots are generated from the standalone simulated mode, not screenshots of a deployed multiplayer service. No font binaries, production credentials or personal answer data are included.
