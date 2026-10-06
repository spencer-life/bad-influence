# Working on Bad Influence

Bad Influence is a private prediction game for two to eight adults. Each player
can play entirely on their own computer; phones and a shared display are optional.
Preserve the established design in [DESIGN.md](DESIGN.md), the vanilla browser,
local GSAP runtime and Cloudflare Worker with SQLite Durable Objects.

- Inspect current work and the relevant implementation before changing it.
  Preserve unfinished edits and continue on the branch that owns the task.
- Carry authorized work through validation and routine delivery. Resolve routine
  choices; ask only about material uncertainty or genuine blockers.
- Keep secrets, credentials and private room state out of commits, logs and chat.
  Accepted actions require durable commit; keep API responses and tokens out of
  HTTP/service-worker caches. Seat credentials use existing localStorage recovery.
- Select relevant skills through [skill discovery](docs/skills.md); load only
  task-specific details. Before substantive JS/TS work, run `intent list` and
  follow [dependency guidance](docs/stacks.md#dependency-guidance).
- Use or reuse an issue, make coherent commits and batch useful pushes.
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

## CI (Ketabot)

The `.github/workflows/ci.yml` workflow is retired (renamed to `ci.yml.retired`)
while GitHub Actions minutes are tight. Do not re-add or re-enable it without
Spencer's explicit approval.

Ketabot (Spencer's Muse assistant) monitors pushes and pull requests and runs
the repo's `mise run ci` checks on its own machine, reporting pass/fail in
chat with the failing output when something breaks. That run never pushes or
merges anything. Wait for its report before merging a PR.
