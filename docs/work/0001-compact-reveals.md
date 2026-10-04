# Work item: compact reveals and clearer controls

Status: implementation and release verified; GitHub delivery tracked in issue #17
GitHub issue: [#17](https://github.com/spencer-life/bad-influence/issues/17)

## Problem

Mobile results were tall, with playback controls below the result. Sound setup
repeated its enable action and displayed On before gesture unlock. Untimed setup
showed unnecessary timer instructions; repeated verdict copy lacked context.

## Acceptance criteria

- Keep countdown and pause/resume visible near the top and while scrolling.
- Reduce reveal spacing and mobile header height without changing the identity.
- Show one Enable sound action; distinguish saved preferences from unlocked audio.
- Show accurate pooled timing help only when a timed pace is selected.
- Vary reactions by stakes, published streaks and fully published two-player
  outcomes, without implying results that have not yet been exposed.

## Validation

All 71 application tests passed. JavaScript syntax, build, Python format/lint,
Markdown lint and diff checks passed. The expanded
[browser game](../qa-ui-refinements/browser-game.md) completed five questions and
ten automatic verdicts in fresh side-conversation profiles against an isolated
local Node reference server, ending at matching 225/−25 scores. Privacy, keyboard,
refresh, audio controls, 320px/390px reflow and sticky playback checks passed.
Affected desktop/mobile captures were visually inspected. No new backend behavior
or dependencies were introduced. The temporary server and browser sessions stopped.
The one design scan flagged existing styles; no new flagged style was introduced.

The original side-chat run used the Node reference server. Subsequent checks
passed all 71 application tests, 27 repository tests and security checks, plus
complete games against the actual [local SQLite Worker](../qa-ui-refinements-worker/browser-game.md)
and [deployed HTTPS game](../qa-ui-refinements-deployed/browser-game.md). Both
matched 225/−25 scores; sticky playback, timing help, Ready/Enable sound, privacy,
refresh and browser error checks passed. Independent code/visual review found
no material issues. Physical devices and human listening quality remain untested.

## Delivery

Branch: `fix/compact-reveals-and-controls`  
Checkout: `/home/mlpc/dev/projects/bad-influence-ui-refinements`

The side conversation made a local checkpoint at `60140c1`, leaving the original
checkout and live release unchanged. The user subsequently requested its merge;
independent review and actual SQLite Worker verification are complete.
Application commit `60140c1951341cb9d97337bc2d0fe52b7eb5cec1` is released as
Cloudflare version `3aa4c64b-9363-49ca-8417-45c6a6931728`; later delivery commits
record tracking and evidence only. The shared standalone preview is regenerated
from delivered main during integration. Existing editable
[answer and exposure/reveal Figma references](https://www.figma.com/design/wKXiUX67nZYgJgAPR3MaXu)
remain unchanged; these local refinements have not been mirrored into Figma.
