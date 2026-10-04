# Standalone batch preview browser check

Target: `/home/mlpc/dev/projects/Bad-Influence-Preview.html`  
Tool: agent-browser CLI with fresh sessions and temporary Chrome profiles.  
Result: PASS

## Full demo

- UI identifies Jules as simulated and the demo as offline.
- The demo presents five distinct answer questions and advances answer progress from 0/5 through 4/5.
- Prediction progress advances from 0/5 through 4/5 on the same five prompts and in the same order.
- All ten player verdicts appear in sequence on the timer without a Continue control; final scores appear automatically.
- Final table includes both `You` and `Jules`: `1 You (you) 2 / 5 75` and `2 Jules 1 / 5 25`.
- Simulated-opponent status remains visible at finish.

## Separate skip-state run

- Skipping the first question and completing the remaining four answers and predictions reaches the skipped screen.
- The screen says “Question skipped. No new answers were revealed. No points changed.”
- A visible timer was active at 4s when inspected; no actual answer or answer choices appeared.
- Both players remained at 100 points; the skipped result advanced automatically without a Continue control.
- No uncaught page errors, console errors, or failed requests were observed.

Coverage: standalone preview behavior in a real browser. This does not cover multiplayer networking or human-perceived audio quality.
