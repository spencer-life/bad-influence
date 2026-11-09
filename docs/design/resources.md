# Design and motion resources

Use this map selectively. Inspect session capabilities and the relevant skill
before use; a route does not mean a plugin, account, or command is available.
Follow [skill discovery](../skills.md) for explicit-only skills and fallbacks.

## Design direction

| Resource | Use |
| --- | --- |
| [Impeccable](https://impeccable.style/docs/) | Default design workflow for applicable UI work when its skill is available. Select only relevant stages and preserve the project's design decisions. |
| [Figma](https://developers.figma.com/docs/figma-mcp-server/) | Editable frames, components, variables, responsive and interaction states for future substantial UI work when write access is available. Follow the installed Figma prerequisites. |
| [DESIGN.md](../../DESIGN.md) and [PRODUCT.md](../../PRODUCT.md) | Established visual commitments and product facts. These remain the source of truth for this game. |
| [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) | Current semantics, responsive behavior, focus, and accessible interaction guidance for browser UI. |
| `modern-web-guidance` skill | Mandatory first step for HTML, CSS, or client-side JavaScript work. Load its full instructions and follow its required initial search. |

The reviewed Vercel guideline skill is tracked at
[`web-design-guidelines`](../../.agents/skills/web-design-guidelines/SKILL.md).
Use its invocation and update rules, then consult the current upstream guideline
source for the affected surface. Load `modern-web-guidance` from the available
skill provider and follow its first-search requirement for frontend work.

## Motion and skills

| Resource | Route |
| --- | --- |
| [GSAP documentation](https://gsap.com/docs/v3/) and [motion implementation](../motion-implementation.md) | GSAP 3.15.1 is the sole browser animation engine. Keep its locally served copy, package pin, offline cache, and standalone preview in sync. |
| Official [GreenSock skills](https://github.com/greensock/gsap-skills) | Use verified core, timeline, and performance references for GSAP work; provenance and reviewed source revision are recorded in the motion document. |
| `motion` skill and [Motion docs](https://motion.dev/docs) | Guidance for animation decisions and vanilla JavaScript; Motion is not installed as a runtime engine here. Do not add it alongside GSAP without a concrete capability need. |
| `animate`, `emil-design-eng`, and animation review skills | Applicable implementation, craft, or review guidance from the installed Emil package; follow each skill's trigger and invocation policy. Explicitly selected `$review-animations` can assess a stable animation change. |
| Other installed Emil skills | The 14 project-scoped skills are in `.agents/skills/` with provenance and license. `prototype`, `pick-ui-library` and `review-animations` are explicit-only; select other skills according to their own triggers. Native and unrelated framework skills do not imply those features. |
| Figma motion skills | Use `figma-use-motion` with `figma-use` when the task includes creating or editing Figma animation; use `figma-implement-motion` when translating an actual Figma motion design. |
| Agent Browser | Use the installed browser skill for independent sessions, interaction, screenshots, recording, and supported audits. See [verification](verification.md). |

Choose techniques by purpose while retaining the established engine: CSS handles
simple hover, selection, and press feedback; GSAP handles coordinated game
timelines. Keep entrances short and finite, use opacity and transforms, clean up
contexts when state changes, and respect reduced motion. The mascot is a
three-pose image animation, not a rigged character. See the detailed
[implementation record](../motion-implementation.md).

Do not adopt React, a component kit, Motion runtime, design-token generator,
Storybook, WebMCP, annotation instrumentation, or a second animation library
from a catalogue by default. Consider an integration only for a concrete product
or implementation need, after checking the existing stack and available tools.

For volatile library and browser behavior, prefer current official documentation
or source at the version used by the project. Skill guidance informs the work; it
does not establish an installed dependency, grant authority, or replace project
validation.
