# Work item: compact reveals and clearer controls

Status: implemented and verified locally; release not requested in this side conversation
GitHub issue: not applicable to this local checkpoint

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

This run does not verify a new Cloudflare deployment, physical devices or human
listening quality. The standalone bundler includes the new reaction module, but
the shared standalone HTML was deliberately not overwritten.

## Delivery

Branch: `fix/compact-reveals-and-controls`  
Checkout: `/home/mlpc/dev/projects/bad-influence-ui-refinements`

The original checkout remains clean on its existing main commit. No push, PR,
merge or deployment was performed. Existing editable
[answer and exposure/reveal Figma references](https://www.figma.com/design/wKXiUX67nZYgJgAPR3MaXu)
remain unchanged; these local refinements have not been mirrored into Figma.
