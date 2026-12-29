# Design and motion resources

Use [skill discovery](../skills.md) to select only the guides that match the
requested change. [DESIGN.md](../../DESIGN.md) and [PRODUCT.md](../../PRODUCT.md)
own the game's visual identity, interaction decisions and product facts.

## Interface work

Start from native controls, the existing implementation and the requested
behavior. Use [Impeccable](https://impeccable.style/docs/) for design critique or
redesign and the [Web Interface Guidelines](../../.agents/skills/web-design-guidelines/SKILL.md)
for accessibility audits. Consult browser documentation or available Modern
Web Guidance when a platform or compatibility question affects the solution.
Small copy and style changes need no separate research workflow.

Follow [design workflow](workflow.md) for editable Figma work. Use applicable
Figma motion tools only when authoring a Figma timeline or translating an
existing design. For rendered interactions use [browser checks](verification.md).

## Motion

Use CSS for simple hover and press feedback. GSAP 3.15.1 owns coordinated game
timelines. Preserve the [motion contract](../motion-implementation.md), the
local vendor file, the offline shell and the standalone preview.

| Task | Project guide |
| --- | --- |
| Tween targets, easing and reduced motion | [gsap-core](../../.agents/skills/gsap-core/SKILL.md) |
| Phase entrances, verdicts, staggers and sequence cleanup | [gsap-timeline](../../.agents/skills/gsap-timeline/SKILL.md) |
| Dropped frames, layout work and profiling | [gsap-performance](../../.agents/skills/gsap-performance/SKILL.md) |

For implementation details, use the shared `emil-design-eng` guide. For
existing interactions select a matching `improve-animations` mode such as
`review`, `find`, `interrupt` or `performance`. Match edits to the request.
Keep entrances finite, revert interrupted contexts, and test reduced motion.
Use [official GSAP documentation](https://gsap.com/docs/v3/) if a guide
is unavailable. Preserve the three-pose mascot and the server-owned timer.
No additional runtime is needed for these workflows.
