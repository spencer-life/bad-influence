# Complete Impeccable refinement review

Tracking: [issue #25](https://github.com/spencer-life/bad-influence/issues/25).
Target: local SQLite Worker at <http://127.0.0.1:8787>.

This continuation uses all nine requested playbooks against the established
game. They are design workflows, not nine automatic CLI tests. The baseline
[independent assessment](../qa-refine-baseline/design-assessment.md) and rendered
screens guided a single refinement batch, followed by final verification. One
reviewer-identified 851px boundary was corrected before delivery.

## Passes and decisions

| Pass | Applied decision |
| --- | --- |
| Layout | Give setup selects enough width; move pace to a full row in narrow desktop panels. Compact the tablet intro and question mascot without changing phone controls. |
| Typeset | Reduce excessive invitation tracking. Recompose the desktop exposure into two lines with room for its question; preserve Georgia and system control type. |
| Colorize | Keep cherry, burgundy and coral as the identity. Restore distinct muted evergreen gains, correct reactions and matched actual answers; preserve named outcomes and signed points. |
| Bolder | Retain the dominant red exposure and named verdict headline as the focal moments. Improve their composition rather than adding competing accents across answering controls. |
| Quieter | Remove heavy waiting-panel and selected-answer side accents, soften score dividers, and reduce tablet mascot scale. Keep native controls and the established paper surfaces. |
| Animate | Uncover the actual answer with a 220ms GSAP mask after the prediction. Keep the ordered points/reaction sequence, scoped cleanup, stationary playback bar, 290ms question slides and reduced-motion fallback. |
| Delight | Keep the approved artwork, dry reactions, home hop and lock peek. Extend the character's hosting role with finite gestures that match the current phase and published outcome. |
| Overdrive | The user selected Devil as host from three proposed directions. Add a lobby invitation bow, curious prediction lean, exposure summons, correct celebration hop, incorrect double-take, skipped-question acknowledgement and final bow/cheer. Use the current GSAP runtime and three poses; no new assets, sound, particle system or dependency. |
| Polish | Check the full path, desktop/tablet/320px layouts, native radios and keyboard behavior, contrast, cleanup, console output and the final diff. Version the coherent app-shell cache as v12. |

## Hooks and preserved work

Impeccable was already enabled in the existing local Codex plugin configuration.
The supported `hooks on` command made project activation explicit before UI
edits and recorded machine-local consent. The plugin's manifest routes both
PostToolUse and Stop to its bundled hook; no standalone skill install was needed.
A callback verification with the updated CSS returned “No deterministic
design-quality issues found”; its Stop deep pass returned no remaining findings.
The automatic hook later reached its per-file session hint limit. A final scoped
detector revisit of CSS, application markup and motion returned no findings.
This is detector evidence, not a subjective quality score or an Impeccable Live
variant session.

The three existing file/value exceptions were retained: the dense CSS scanner's
side-tab matches, the approved classic verdict card treatment, and system Arial
controls. No new rule/file/value suppression was added. Heavy waiting/selection
accents were improved on design evidence even though the old exception existed.

The user-authorized local Secretlint workflow and config were removed. Both
were untracked; existing CI and actionlint/zizmor/gitleaks checks were preserved.
The unrelated untracked `.codex/config.toml` and detached refinement worktree
were preserved. Backend, game rules, private projections, 90-question deck,
audio mix, bindings, dependencies and approved illustration assets are unchanged.

## Verification and limits

The baseline complete game passed 173 assertions. The final
[complete game](browser-game.md) passes 184 assertions and includes full selected-value checks at 768,
851, 1024 and 1440px, plus tablet first-fold and original-node truth cleanup
checks. Two independent player sessions answer and predict five times, receive
ten automatic verdicts, pause/reload/resume, and finish at matching 225/−25 scores.
The optional third display receives only published state.

The [timed motion suite](../qa-refine-motion-local/browser-motion.md) passes 83
checks, including clocks, expiry, interruption, reduced motion and missing-GSAP
fallback. All 73 application tests, 27 repository tests, CI and security pass.
No production-backend change required another SQLite restart suite.

Browser color measurements give the correct points 6.90:1, incorrect points
7.66:1 and correct reaction text 7.98:1 contrast on their surfaces. The exposure
headline is 4.48:1 even against its brightest red stop. An isolated GSAP runtime
probe confirms the truth mask interpolates from 100% through intermediate values
to none; the full game checks completion on the original connected actual node.

The selected-direction recording is `artifacts/bad-influence-devil-host.webm`
(ignored, captured at 60fps). It contains the invitation, setup and early answering
sequence; screencast capture did not span the complete game. The full-flow
screenshots and browser assertions provide the remaining evidence. The earlier
refinement checkpoint remains available.
Physical speakers, screen readers, cross-network latency and human gameplay
taste remain separate playtests. The
[release identity](../qa-refine-deployed/release.md) records the deployed source
and asset hashes; live game and motion reports are kept alongside it.
