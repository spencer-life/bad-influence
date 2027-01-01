# Working on Bad Influence

Bad Influence is a private prediction game for two to eight adults. Each player
can play entirely on their own computer; phones and a shared display are optional.
Preserve the established design in [DESIGN.md](DESIGN.md), the vanilla browser,
local GSAP runtime and Cloudflare Worker with SQLite Durable Objects.

- Inspect current work and the relevant implementation before changing it.
  Preserve unfinished edits and continue on the branch that owns the task.
- Carry authorized work through validation and routine delivery. Resolve routine
  choices; merge eligible routine PRs without repeat approval. Ask for high-risk
  decisions, material uncertainty or genuine blockers.
- Keep secrets, credentials and private room state out of commits, logs and chat.
  Accepted actions require durable commit; keep API responses and tokens out of
  HTTP/service-worker caches. Seat credentials use existing localStorage recovery.
- Select [skills](docs/skills.md) from the task automatically. Use the local
  GSAP guides for game timelines and shared design skills for UI work.
  Before substantive JS/TS work, run `intent list` and
  follow [dependency guidance](docs/stacks.md#dependency-guidance).
- Use or reuse an issue, make coherent commits and push early recovery points.
  Complete applicable checks, confirm the merge and clean up only delivered work
  under the [Git policy](docs/git-workflow.md).
- Run checks for the affected behavior. [Contributing](CONTRIBUTING.md) and
  [stack/validation guidance](docs/stacks.md#validation-and-release) own the commands;
  previous QA reports do not prove a changed implementation works.

Load the relevant route before its operation:

| Task | Guidance |
| --- | --- |
| Product, architecture or release context | [Product](PRODUCT.md), [stack](docs/stacks.md), [handoff](CODEX-HANDOFF.md) |
| UI/UX, visual changes, accessibility or motion | [Design router](docs/design.md) |
| Work tracking or issue editing | [Issues](docs/issues.md) |
| Branches, PRs, delivery or cleanup | [Git workflow](docs/git-workflow.md) |
| Setup, tools, preview or environment access | [Environments](docs/environments.md) |
| Credentials or security concerns | [Secrets](docs/secrets.md), [security reporting](SECURITY.md) |
| GitHub settings or CI access | [Repository safeguards](docs/repository-setup.md) |
| Project-guidance or template refresh | [Selective adaptation](docs/project-adaptation.md) |

## Active hosted CI and Muse fallback

The active `.github/workflows/ci.yml` runs on pull requests and supports manual
`workflow_dispatch`. Keep the hosted workflows; effective main protection
requires `local / ci` and `local / security` from the trusted WSL Mise GitHub App
(ID 5128340). Verify the exact integration, coverage and publisher before posting
checks. A local PASS or Muse report alone does not satisfy protected checks.
Changing or retiring workflows or protection requires separate owner approval.

Ketabot (Spencer's Muse assistant) is fallback when the coding executor cannot
execute or lacks required coverage. Trusted evidence for the exact head and
check contract avoids duplicate runs. It reports PASS, FAIL or INCOMPLETE with
explicit per-check coverage; INCOMPLETE never means merge ready. It never pushes
or merges. The executor reviews current-head evidence and blockers; KETA is
an optional reviewer. Follow the risk-based merge policy below.

## Local-first checks and merge review

The coding executor runs applicable repository mise checks in its own environment
(local or cloud); Muse covers execution or coverage gaps. Follow
[executor-owned validation](docs/environments.md#executor-owned-validation) for
exact-revision evidence and passed/failed/skipped/unavailable/intentionally
inapplicable reports. Local CI PASS is not security clearance or merge eligibility.
Apply the [risk-based merge policy](docs/git-workflow.md#keta-merge-approval):
verified eligible routine PRs merge without a fresh approval; high-risk changes
need independent review and specific owner approval.

## Blood tools for agent shells

When this environment has the [Blood suite](docs/environments.md#blood-agent-suite),
use its PATH shims for compatible commands. Prefer `bcsv`, `btoml`, `bmd`,
`bpm --json --once` and `bbench` for matching tasks. Use
`BLOOD_SHIM_OFF=1` for exact output, completeness, scripts, security checks
and benchmark baselines. Keep required project tools and checks intact.
