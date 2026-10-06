# Devil-host refinement release identity

Target: <https://bad-influence.spencer-8ec.workers.dev/>

Cloudflare version: `151e8882-3df8-43fc-907b-8fb2ce4037db`

Application source commit: `ceb0ae0dbc4f074a0b4b215246f20300daebf7e1`

The existing `mise run deploy` uploaded `app.js`, `motion.js`, `styles.css`
and `sw.js`. No backend, bindings, dependencies, artwork, questions or audio
module changed. No deployment configuration or additional resource was added.

All four changed assets and the unchanged audio module returned successful
HTTPS responses and matched the verified `dist/` build byte for byte.

| Asset | SHA-256 |
| --- | --- |
| `app.js` | `bac283a875eecea55c303d255e293424225b2fd9bb53378bdd428c2ad123f9b7` |
| `motion.js` | `bce12c5736d0de6386d8572fba7854ed048cf7a37efa9d52c1e9c58494a664d6` |
| `styles.css` | `a15586763eb85d46ff4795808e5e20d3adbe5ccc92121c1e5fca72f772f97d79` |
| `sw.js` | `de20595124e8582d3198e0086cb249ad36eaca022c0ee08217495d19f50db6ac` |
| `audio.js` | `52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823` |

The version-twelve app-shell cache lets existing game tabs finish with their
coherent release. Refresh once, close game tabs, then reopen to pick up this
version. Preserve local seat-recovery storage.

The [complete live game](browser-game.md) passes 184 checks with two independent
players and an optional read-only display, including all ten automatic verdicts,
pause/reload/resume, published host reactions and matching 225/−25 final scores.
The [live motion suite](../qa-refine-motion-deployed/browser-motion.md) passes
83 checks covering expiry, interrupted timelines, live reduced-motion changes,
same-phase cleanup and the missing-GSAP fallback. All browser error checks are
clean. Physical devices, cross-network latency and human audio quality remain
separate playtests; this UI release preserves the previously verified audio mix.
