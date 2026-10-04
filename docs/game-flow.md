# Batch game protocol

New browser-created rooms explicitly request `flow: "batch"` and 5, 10 or 15
questions. The schema remains version 1 with additive fields. Clients omitting
`flow`, and persisted rooms without it, retain the classic 4/8/12-round rules.
Both use the same prompt deck, stakes, private projections and transports.

## Private phases

A batch contains five distinct cards with independent IDs. Each player's current
card is the first live card they have not answered/predicted. `roundId` and
`roundNumber` in their snapshot identify that personal card; actions must match
it. Public progress contains counts, never choices. A completed player waits
until all players seal all live cards before the room changes phase.

Optional 30/60-second budgets per question are pooled into a shared 150/300-second
answer or prediction deadline. On expiry, cards missing any required choice are
voided; fully sealed cards remain playable. A skip voids only that card for the
whole room and erases its private choices without naming the skipper.

## Exposure and automatic reveals

All predictions are sealed before a single 3.2-second exposure interlude.
The server then publishes one prediction at a time, eight seconds apart.
Each publication applies only that result's score and exposes only that result's
target answer. Future predictions, target answers and points remain private.
A skipped card has a four-second public step without private choices or scoring.
The room starts its next batch or finishes automatically, with no Continue gate.

`batchId` and `revealStepId` identify a reveal beat. Any player can pause/resume
that beat; displays cannot control it. Pause stores the remaining duration and
clears the deadline. Resume restores it with a one-second minimum. The shared
clock and published position survive refresh and durable runtime restart.
Late wakes advance one beat from the current server time, so dormant rooms do
not burn through unread results in a catch-up burst.

Only published results enter `history`. Captured player/target names keep those
rows readable after a departure. A lineup change voids unpublished outcomes and
retains already published scores/results. Fewer than two players returns the
room to its lobby, retaining published history until another game starts.
A rematch clears history and requires fresh tone consent.

## Persistence and presentation

The Durable Object serializes commands against a clone, commits storage before
acknowledgement/broadcast, and shares the earliest alarm among game timing,
host grace and room expiry. Failed writes restore the committed room's alarm.
The reference Node transport rearms its timer after each automatic transition.
Accepted action IDs remain deduplicated across phase changes and reconnects.

The browser derives countdowns from `serverNow` using monotonic time. Presence,
pause and audio updates cannot replay a question entrance or reveal cue.
GSAP coordinates finite screen motion; native Web Audio synthesizes original
music/effects after gesture unlock. Each computer has independent saved music
and sound preferences. Hidden tabs go silent; unavailable audio never blocks
play. The final screen provides a lasting review of published results.

See [product rules](../PRODUCT.md), [motion](motion-implementation.md), and
[current verification](QA.md) for experience decisions and release evidence.
