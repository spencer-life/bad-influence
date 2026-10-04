# Deployed hostile-nickname pause-note regression

Target: `https://bad-influence.spencer-8ec.workers.dev`  
Application commit: `9fd5c846a48365cf9a4ad6289b99807076979a94`  
Cloudflare Worker version: `967c407f-baac-42d7-ab91-7acf59e2a5b0`  
Result: PASS

Command: `BASE_URL=https://bad-influence.spencer-8ec.workers.dev node tests/browser-nickname.mjs`

The live API fixture completed five answers and predictions for both players, then paused exposure before starting a fresh authenticated browser profile. The pause note rendered literal text `<b>Blair</b> paused · 3s left`, with no nested `<b>` element. The host page showed the paused state and no uncaught browser errors. The fixture attempted to remove both player seats during cleanup.

No room code, session token, or private answer state is recorded.
