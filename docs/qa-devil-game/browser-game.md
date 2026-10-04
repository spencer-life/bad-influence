# Current browser verification

Target: <http://127.0.0.1:8787>
Date: 2026-10-04T07:29:13.243Z
Tool: agent-browser CLI 0.38.1, independent named headless sessions.
Gameplay recording: `/home/mlpc/dev/projects/bad-influence/artifacts/bad-influence-devil-final.webm`.
Tested code state: current working tree at execution time. Target type: final local SQLite Durable Object, devil UI and accessibility fixes.

## Result

- PASS home contains the illustrated mascot
- PASS home mascot artwork loads from the local pose assets
- PASS home mascot art is decorative and has empty alternative text
- PASS home has unique DOM ids
- PASS wordmark logo contains the illustrated mascot
- PASS wordmark logo mascot artwork loads from the local pose assets
- PASS wordmark logo mascot art is decorative and has empty alternative text
- PASS wordmark logo has unique DOM ids
- PASS 320px home has no horizontal overflow ({"width":320,"scrollWidth":320,"mainWidth":320})
- Room created with code 46MV4U.
- PASS host lobby contains the illustrated mascot
- PASS host lobby mascot artwork loads from the local pose assets
- PASS host lobby mascot art is decorative and has empty alternative text
- PASS host lobby has unique DOM ids
- PASS guest lobby contains the illustrated mascot
- PASS guest lobby mascot artwork loads from the local pose assets
- PASS guest lobby mascot art is decorative and has empty alternative text
- PASS guest lobby has unique DOM ids
- PASS refresh preserves two distinct player seats
- PASS host answer screen contains the illustrated mascot
- PASS host answer screen mascot artwork loads from the local pose assets
- PASS host answer screen mascot art is decorative and has empty alternative text
- PASS host answer screen has unique DOM ids
- PASS guest answer screen contains the illustrated mascot
- PASS guest answer screen mascot artwork loads from the local pose assets
- PASS guest answer screen mascot art is decorative and has empty alternative text
- PASS guest answer screen has unique DOM ids
- PASS 320px answer screen has no horizontal overflow ({"width":320,"scrollWidth":320,"mainWidth":320})
- PASS native radio ArrowDown selects the next option (selected 1)
- PASS display has disabled choices and no answer, prediction, or skip controls
- PASS display does not render a private answer label
- PASS read-only display question contains the illustrated mascot
- PASS read-only display question mascot artwork loads from the local pose assets
- PASS read-only display question mascot art is decorative and has empty alternative text
- PASS read-only display question has unique DOM ids
- PASS reveal screen contains the illustrated mascot
- PASS reveal screen mascot artwork loads from the local pose assets
- PASS reveal screen mascot art is decorative and has empty alternative text
- PASS reveal screen has unique DOM ids
- PASS reveal screen on player B contains the illustrated mascot
- PASS reveal screen on player B mascot artwork loads from the local pose assets
- PASS reveal screen on player B mascot art is decorative and has empty alternative text
- PASS reveal screen on player B has unique DOM ids
- PASS round 1 reveals agree in both browser sessions
- PASS round 1 scores one correct and one incorrect prediction
- Round 1: Avery predicts Blair correctly for +10; Blair misses Avery for −10.
- PASS round 2 answer on A has unique DOM ids
- PASS round 2 answer on B has unique DOM ids
- PASS round 2 reveals agree in both browser sessions
- PASS round 2 scores one correct and one incorrect prediction
- Round 2: Avery predicts Blair correctly for +25; Blair misses Avery for −25.
- PASS round 3 answer on A has unique DOM ids
- PASS round 3 answer on B has unique DOM ids
- PASS round 3 reveals agree in both browser sessions
- PASS round 3 scores one correct and one incorrect prediction
- Round 3: Avery predicts Blair correctly for +50; Blair misses Avery for −50.
- PASS round 4 answer on A has unique DOM ids
- PASS round 4 answer on B has unique DOM ids
- PASS round 4 reveals agree in both browser sessions
- PASS round 4 scores one correct and one incorrect prediction
- Round 4: Avery predicts Blair correctly for +25; Blair misses Avery for −25.
- PASS final screen on player A contains the illustrated mascot
- PASS final screen on player A mascot artwork loads from the local pose assets
- PASS final screen on player A mascot art is decorative and has empty alternative text
- PASS final screen on player A has unique DOM ids
- PASS final screen on player B contains the illustrated mascot
- PASS final screen on player B mascot artwork loads from the local pose assets
- PASS final screen on player B mascot art is decorative and has empty alternative text
- PASS final screen on player B has unique DOM ids
- PASS final standings agree between independent sessions (["1\tAvery\t4 / 4\t210","2\tBlair\t0 / 4\t-10"])
- PASS Avery finishes 4/4 at 210 points
- PASS Blair finishes 0/4 at -10 points
- PASS bad-influence-qa-a has no uncaught page errors
- PASS bad-influence-qa-a has no console errors or failed network requests
- PASS bad-influence-qa-b has no uncaught page errors
- PASS bad-influence-qa-b has no console errors or failed network requests
- PASS bad-influence-qa-display has no uncaught page errors
- PASS bad-influence-qa-display has no console errors or failed network requests

Screenshots: `screenshots/` (home and game at desktop and 320px, refreshed lobby, read-only display, round 1 reveal, final scores from both sessions).

No session credentials or private local storage values are recorded.

## Limits

- Browser console/error checks are scoped to these three sessions and this completed four-round run.
- The optional display was checked during a private-answer interval for disabled answer choices and absent submission/skip/answer UI.
