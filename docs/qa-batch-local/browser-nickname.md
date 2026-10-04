# Hostile nickname pause-note regression

Target: `http://127.0.0.1:8787` local workerd/SQLite runtime.  
Result: PASS

Command: `BASE_URL=http://127.0.0.1:8787 node tests/browser-nickname.mjs`

The test created a real two-player batch through the API with host nickname `<b>Blair</b>`, completed all five answers and predictions for both players, and paused exposure through the API before launching a fresh authenticated browser profile. The rendered `.pause-note` contained literal text `<b>Blair</b> paused · 4s left` and had no nested `<b>` element. The authenticated page showed the paused state and no uncaught browser errors. The fixture attempts to remove both player seats during cleanup.

No room code, session token, or private answer state is recorded.
