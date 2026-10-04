# Bad Influence build and release status

The durable Cloudflare game, 90-question deck, approved devil/red direction and
GSAP motion are delivered. [The handoff](CODEX-HANDOFF.md) records the current
release; [QA](docs/QA.md) holds target-specific checks and limits. The original
proposal is preserved as [historical planning](docs/starter/BUILD-PLAN.md).

## Established product and architecture

Two people each open the website on their own computer, join one room and play
fully from their own screen. Phones, larger parties and a read-only TV display
use the same room system. New games use five private answers → five predictions
with 10/25/50-point stakes → dramatic exposure → automatic timed verdicts →
final standings and published-result review. Five questions is the default;
ten/fifteen questions use consecutive batches of five. Existing classic rooms
retain their original flow. [The protocol](docs/game-flow.md) owns the details.

The vanilla browser uses local GSAP for short phase/mascot/reveal timelines and
native controls. Production uses Cloudflare Workers and one SQLite Durable
Object per room, with durable commits, serialized actions, private projections,
SSE updates and server-owned answer/reveal deadlines, including persisted pause
positions. Original native Web Audio music/effects have independent local mute
controls and require gesture unlock. The Node transport
is a reference server; the standalone preview is a simulated-opponent demo.
[Stack guidance](docs/stacks.md) owns the concrete boundaries and checks.

## Remaining playtest work

Human fun, prompt tone, the original 60 questions' editorial quality and final
visual taste still need playtesting. Physical separate computers/home networks,
phone installation/sleep/resume, actual TV distance and native TV compatibility
have not been operated here. PWA upgrade and assistive-technology review have
limits recorded in QA. Optional QR joining and custom question packs remain
future scope, not blockers for the two-computer game.

Preserve the approved direction when refining screens; use [the design router](docs/design.md)
for future substantial UI work. The new batch screens have editable Figma
references linked in DESIGN.md. Keep the game focused:
accounts, public matchmaking, live AI, money, answer archives and extra minigames
are not current requirements.

## Continuing work

Inspect the actual current implementation and branch, choose the owning issue,
run checks for affected behavior and deliver under [the Git policy](docs/git-workflow.md).
Previous reports do not replace current validation. Deployment requires a complete
independent-player game against the durable backend and a live URL recheck.
Release evidence must identify the actual candidate and deployed version.
