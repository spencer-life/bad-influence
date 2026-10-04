# Maintain Bad Influence guidance selectively

The latest reviewed template is [spencer-life/project-template](https://github.com/spencer-life/project-template/tree/a5930a1ffa8f2684bfe24f2f5627fc5181b8ff09),
revision `a5930a1ffa8f2684bfe24f2f5627fc5181b8ff09`, inspected October 4, 2026.
Its [project-adaptation guidance](https://github.com/spencer-life/project-template/blob/a5930a1ffa8f2684bfe24f2f5627fc5181b8ff09/docs/project-adaptation.md)
guides this refresh. Mechanical initialization records identity; it does not
establish product decisions or authorize overwriting a customized application.

## Before changing guidance

Inspect actual work, branch/commits, relevant code, task definitions and
established product/design/deployment decisions. Preserve unfinished work and
continue on its owning branch when appropriate. Read only relevant upstream
guidance at a recorded revision; do not copy the template tree over this repo.

Replace stale generic instructions with scoped project guidance. Keep essential
privacy, authorization and completion rules visible in [AGENTS.md](../AGENTS.md),
then route specialized detail to its owning reference. Preserve [issues](issues.md),
[Git delivery](git-workflow.md), [skills](skills.md), [stack validation](stacks.md)
and [design](design.md). This web game retains its design route even during
backend/documentation work. Read [DESIGN.md](../DESIGN.md) and real context before
future UI work; a new router does not demand retroactive reconstruction in Figma.

For changed instructions, use available `guidance-audit` guidance or a focused
manual audit: check conflicting authority, actual task/tool support, conditional
triggers, invocation policy, unnecessary process and context overhead. Check
callers before removing a document; repair relative paths and heading anchors.
Shorter guidance is useful only when its essential constraints remain discoverable.
Run the affected checks, review the final diff and complete routine delivery.

## Applied and intentionally omitted

This refresh tailors the entrypoint, adds the design router and conditional
workflow/resource/verification references, and adapts current setup, stack,
tracking, delivery and skill discovery to Bad Influence. The shipped vanilla
frontend, GSAP, approved devil/red direction and durable Cloudflare backend
remain established choices. Original planning and release evidence remain
historical context in `starter/`, the handoff and QA.

Generic repository creation, local-only initialization, foundation maintenance
and unused Effect guidance are removed from active docs. Tested initialization
utilities and `.template/` provenance/recovery configs remain intact. Template
framework/library catalogues do not imply a migration or a second motion engine.

Impeccable context tooling, hooks, generated companion files, DESIGN.md schema
migration/linter, Figma files, annotations/WebMCP adapters and extra CI jobs are
not installed or created by this documentation refresh. Adopt future tooling
only for a concrete task, verified support and appropriate authority; use existing
context and checks as the current baseline. Future substantial UI/Figma guidance
is in [the design workflow](design/workflow.md).
