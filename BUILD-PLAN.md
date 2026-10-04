# Bad Influence build and release status

The durable Cloudflare game, 90-question deck, approved devil/red direction and
GSAP motion are delivered. [The handoff](CODEX-HANDOFF.md) records the current
release; [QA](docs/QA.md) holds target-specific checks and limits. The original
proposal is preserved as [historical planning](docs/starter/BUILD-PLAN.md).

## Established product and architecture

Two people each open the website on their own computer, join one room and play
fully from their own screen. Phones, larger parties and a read-only TV display
use the same room system. Private answer → prediction with a 10/25/50-point
stake → shared reveal → final standings remains the core loop.

The vanilla browser uses local GSAP for short phase/mascot/reveal timelines and
native controls. Production uses Cloudflare Workers and one SQLite Durable
Object per room, with durable commits, serialized actions, private projections,
SSE updates and server-owned optional 30/60-second deadlines. The Node transport
is a reference server; the standalone preview is a simulated-opponent demo.
[Stack guidance](docs/stacks.md) owns the concrete boundaries and checks.

## Remaining playtest work

Human fun, prompt tone, the original 60 questions' editorial quality and final
visual taste still need playtesting. Physical separate computers/home networks,
phone installation/sleep/resume, actual TV distance and native TV compatibility
have not been operated here. PWA upgrade and assistive-technology review have
limits recorded in QA. Optional QR joining and sound with a mute control remain
future scope, not blockers for the two-computer game.

Preserve the approved direction when refining screens; use [the design router](docs/design.md)
for future substantial UI work. Do not retroactively reconstruct the shipped
screens in Figma as part of this guidance refresh. Keep the game focused:
accounts, public matchmaking, live AI, money, answer archives and extra minigames
are not current requirements.

## Continuing work

Inspect the actual current implementation and branch, choose the owning issue,
run checks for affected behavior and deliver under [the Git policy](docs/git-workflow.md).
Previous reports do not replace current validation. Deployment requires a complete
independent-player game against the durable backend and a live URL recheck.
This project-guidance update changes documentation only and needs no deployment.
