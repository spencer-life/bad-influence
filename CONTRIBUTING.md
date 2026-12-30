# Contributing to Bad Influence

Inspect current work, the relevant implementation and [AGENTS.md](AGENTS.md).
Use the existing private repository, an issue and its owning branch where
appropriate; follow [issues](docs/issues.md) and [Git delivery](docs/git-workflow.md).
Preserve the game, [design direction](DESIGN.md), deployment and unrelated work.

Review `mise.toml`; use `mise run setup` when the pinned tools/dependencies need
setup. [README](README.md#develop) explains the durable local preview.
[Stack validation](docs/stacks.md#validation-and-release) maps changes to real
checks. Documentation edits require Markdown lint and affected-link/conflict
review; use `mise run ci` for setup or validation guidance changes. Workflow and
security changes also require `mise run security`. UI/motion work follows the
[design router](docs/design.md) and actual browser checks. Stop the preview before
a clean rebuild. Report blocked or partial validation precisely.

PR descriptions explain the problem and final behavior, link the issue and
include relevant validation/limits. Push early and at meaningful recovery points
as described in the Git delivery policy. Verify current-head evidence and
blockers; merge routine eligible PRs automatically after safeguards pass.
High-risk changes require independent review and specific owner approval.
Verify the actual merge before closing work or removing its branch. A docs-only
PR does not require a game deployment.

Keep ignored `.issues/`, `.repo-state/`, `.wrangler/`, generated artifacts,
dependencies and machine configuration out of commits. `docs/work/` can preserve
unpublished work when GitHub is unavailable. Commit intentional lockfiles and
reviewed dependency build policies. Treat vendored GSAP and installed skill
licenses/invocation settings as part of the maintained source. Publishing,
settings changes and deployment follow the session's authority and project rules.
