# Impeccable styling-hook triage

Reviewed after [PR #20](https://github.com/spencer-life/bad-influence/pull/20),
against application CSS at `2ee125c52cb6f96f9979921d7c1e3cd5ef33010f`.
Follow-up: [issue #21](https://github.com/spencer-life/bad-influence/issues/21).
All nine findings were checked against the implementation, the established
[design direction](../../DESIGN.md), and the independent rendered audit. Current
[gameplay evidence](../qa-impeccable-deployed/browser-game.md) covers the shipped
interface. No application styling changes were justified by these warnings.

| Rule | CSS line | Decision and evidence |
| --- | --- | --- |
| `side-tab` | 38 | Intentional waiting/locked-answer cue; the later waiting rule overrides this edge width. Preserve the existing state marker. |
| `side-tab` | 125 | False positive: a thin divider between player score columns, with the first column's border removed. It is not a decorated card edge. |
| `side-tab` | 129 | Intentional cherry edge on the sealed-answer waiting panel, accompanied by explicit status text and the peeking mascot. |
| `border-accent-on-rounded` | 2 | False positive: the dense line contains unrelated declarations. The active tab underline belongs to a square button with `border-radius:0`. |
| `border-accent-on-rounded` | 138 | Intentional red/coral band on classic verdict cards. Independent visual review observed no broken corner; the existing classic presentation is preserved. |
| `overused-font` | 1 | Intentional local Arial/Helvetica/system sans for readable game controls; DESIGN.md retains it alongside Georgia invitation headlines and no remote fonts. |
| `overused-font` | 39 | Intentional Arial fallback for the decorative finale glyph; this is not a second body-typography decision. |
| `side-tab` | 73 | False positive: a bottom inset relief shadow on the room-code badge, rather than a side tab. |
| `side-tab` | 98 | False positive: bottom inset relief on the red question surface, rather than a side tab. |

## Recorded exceptions

The skill's validated `hooks ignore-value` command wrote shared exceptions in
`.impeccable/config.json`. `side-tab` and `border-accent-on-rounded` have no
value-specific pair, so each is scoped to `public/styles.css` using value `*`.
`overused-font` is scoped to the specific value `arial` and that same file.
Each reason identifies agent review and its evidence; none claims the user
specifically approved a border or font. No file-wide ignore, project-wide rule
ignore, hook disable, hook installation, dependency or CI job was added.

The raw detector still reports nine findings; the configured stylesheet scan
reports zero. These are reviewed styling exceptions, not proof of complete
accessibility or design quality. Other rules and files remain eligible for
detection. Reassess the exceptions if the affected components are redesigned.

Fixed: no application defects identified. Suppressed: nine reviewed warnings
through three scoped exceptions. Left unresolved: none. The intentional styling
remains in the application, and this configuration-only follow-up needs no
deployment or repeated multiplayer game.
