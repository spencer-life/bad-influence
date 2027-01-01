# Bad Influence

Private prediction game for 2–8 adults; individual computers work without phones/shared display. Preserve [DESIGN.md](DESIGN.md), vanilla browser, local GSAP and Cloudflare Worker/SQLite Durable Objects.

- Inspect and preserve unfinished work on its owning branch. Use/reuse an issue, push early recovery points, verify delivery, clean up only delivered work.
- Keep credentials and private room state out of commits/logs/chat. Accepted actions need durable commit; never cache API responses/tokens in HTTP/service workers. Preserve localStorage seat recovery.
- Automatically select [skills](docs/skills.md): local GSAP for game timelines, shared design for UI. Before substantive JS/TS run `intent list` and follow [dependency guidance](docs/stacks.md#dependency-guidance).
- Run affected checks, not previous QA reports. Follow [CONTRIBUTING.md](CONTRIBUTING.md) and [validation/release](docs/stacks.md#validation-and-release).

## Routes

- Product/architecture/release: [product](PRODUCT.md), [stack](docs/stacks.md), [handoff](CODEX-HANDOFF.md)
- UI/accessibility/motion: [design](docs/design.md)
- Tracking: [issues](docs/issues.md); Git/PR/cleanup: [workflow](docs/git-workflow.md)
- Setup/preview: [environments](docs/environments.md); secrets: [rules](docs/secrets.md), [reporting](SECURITY.md)
- Settings/CI: [safeguards](docs/repository-setup.md); template refresh: [adaptation](docs/project-adaptation.md)

## Delivery gates

Keep hosted PR/manual workflows. Main requires `local / ci` and `local / security` from WSL Mise App 5128340; verify exact head/integration, coverage, publisher and effective protection. No local or Muse PASS substitutes for protected checks. Workflow/protection changes require separate owner approval.

Executor runs applicable Mise checks; Muse/Ketabot fills execution/coverage gaps, reports PASS/FAIL/INCOMPLETE with coverage, never pushes/merges. Incomplete is not merge ready. Reuse trusted exact-head evidence, report all check statuses per [executor-owned validation](docs/environments.md#executor-owned-validation). KETA optional reviewer. Merge eligible routine PRs autonomously; high-risk changes require independent review and exact-head owner approval per [risk-based policy](docs/git-workflow.md#keta-merge-approval). Ask for real material uncertainty.

Use optional [Blood](docs/environments.md#blood-agent-suite) for compatible commands; prefer `bcsv`, `btoml`, `bmd`, `bpm --json --once`, `bbench` where relevant. Set `BLOOD_SHIM_OFF=1` for exact semantics, completeness, scripts, security and benchmark baselines; preserve original tools and required checks.
