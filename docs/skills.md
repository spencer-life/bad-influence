# Discover and use Bad Influence skills

Choose skills from the task without asking the user for a skill name. Inspect
the session and project metadata, then load only the matching guide and the
references it requires. Check the selected source when names overlap. Use one
provider per capability. Respect host restrictions, disabled packages and
the owner's existing controls.

## Choose the guide

- For a game timeline, easing or performance issue, use the matching
  [project GSAP guide](design/resources.md). For building an interaction,
  select the shared `emil-design-eng` guide. For existing motion, use the
  matching `improve-animations` mode. Preserve native controls, CSS and GSAP.
- For accessibility and focus reviews, use the project's
  [Web Interface Guidelines](../.agents/skills/web-design-guidelines/SKILL.md).
  For a visual critique use the shared Impeccable workflow. Match each review
  to the requested surface. Routine fixes use the existing design system.
- For narrow mobile layouts, input behavior or difficult edge cases, select
  the applicable shared `mobile-native`, `apple-design` or `break-ui` guide.
  For reusable interaction examples use `animation-playground` and adapt
  the technique to the existing browser stack.
- For real browser checks, follow [verification](design/verification.md).
  Use available Aube, mise or GitHub guidance for the tools in use. For
  substantive JavaScript or TypeScript dependency changes, follow the
  [Intent guidance](stacks.md#dependency-guidance).

A fresh checkout can use the project packages directly. If a shared guide
is missing, use [project design](design.md), the [motion contract](motion-implementation.md)
and official documentation for the installed version. Report material gaps.
Do not add a framework, install hooks or re-enable disabled tools.

## Maintain the project packages

Use [source provenance](skills-provenance.md) and `skills-lock.json` when
reviewing updates. Keep each full package, its notices and its commit together.
Check the CLI's project listing and exercise the intended selection on a fresh
checkout. A file listing does not prove that a host activated a skill.

Use the shared `find-skills` guide for a concrete capability gap. Check source,
license, dependencies, applicability and permissions before proposing a new
package. Avoid copying a shared guide or installing unrelated native skills
into this browser game.
