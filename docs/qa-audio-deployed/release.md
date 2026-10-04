# Audio release identity

Target: <https://bad-influence.spencer-8ec.workers.dev/>

Cloudflare version: `ab332249-f413-43e9-b44d-16de69287778`  
Application source commit: `95132c83cdf8b908cd1a6bebab8857369ed90e2e`

The existing `mise run deploy` uploaded only `audio.js` and `sw.js`.
No backend, bindings, dependencies or deployment configuration changed.
The shell cache is version eleven; existing game tabs retain their coherent
release until closed. Refresh once, close game tabs, then reopen to load the mix.

Both changed public assets returned successful HTTPS responses and matched
the verified `dist/` build byte for byte.

| Asset | SHA-256 |
| --- | --- |
| `audio.js` | `52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823` |
| `sw.js` | `287e5d410155898898d9618a7dcdd14e04ab65f578f60c47ec5c4526a3751b25` |
