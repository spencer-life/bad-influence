# Pre-fix deployed audio baseline

Target: <https://bad-influence.spencer-8ec.workers.dev>  
Date: 2026-10-04  
Served pre-fix `audio.js` SHA-256: `65692b7a3dba24b06ab3b310db52d1250feaa899a7d1f71709d9691af569b3fd`  
Runner working-tree `audio.js` SHA-256: `52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823`

## Result

- Expected negative-control failure: answer music RMS was `0.001286`, with peak `0.009049`; the required steady RMS floor is `0.015`.
- The old lock cue also measured peak `0.037629`, below its `0.08` rendered-signal threshold.
- The first failed threshold ended this baseline run. It did not measure realtime UI playback.

## Phase and cue measurements

| Signal | RMS | Peak |
| --- | ---: | ---: |
| Answer music | 0.001286 | 0.009049 |
| Prediction music | 0.001287 | 0.009418 |
| Exposure music | 0.000572 | 0.003807 |
| Lock cue | 0.002450 | 0.037629 |

## Reproduction and limits

Command: `BASE_URL=https://bad-influence.spencer-8ec.workers.dev QA_OUT=docs/qa-audio-baseline QA_TARGET_LABEL='Cloudflare baseline before audible mix release' TARGET_KIND=deployed-baseline node tests/browser-audio.mjs`

The browser rendered the served source through `OfflineAudioContext` at 48 kHz using a controlled clock. These signal measurements do not represent speaker volume or human-perceived loudness. The deployed pre-fix module falls well below the tested output floors; updated live release verification is recorded separately.
