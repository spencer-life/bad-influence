# Working in this repository

Use repository mise tasks and preserve unrelated edits. Carry authorized work
through relevant validation; report results and limitations.

- Keep secrets and real secret references out of commits, logs, and chat.
- Before substantive work, select, load, and use relevant skills available in
  session, repository, and global scopes. During setup or when a useful skill
  gap arises, find suitable missing skills and record durable routes using
  [Skill discovery](docs/skills.md).
- Use or reuse an issue for repository work; use tracked Markdown when GitHub is
  unavailable. Read the issue workflow before starting or updating work.
- Hosted work uses PRs; stack layers target their parent, other PRs target `main`.
  Commit coherent work frequently, push useful checkpoints, and merge routine
  work after validation and applicable safeguards. The Git workflow defines
  authority and exceptions; scoped repository rules and user directions apply.
- Run affected checks. Use `mise run ci` for setup, task, or validation changes;
  use `mise run security` for workflow or security changes.

Read supporting guidance when the task needs it, before the relevant operation:

| Task | Guidance |
| --- | --- |
| Setup, unfamiliar environment, or missing tools/access | [Environments](docs/environments.md) |
| Work tracking or issue editing | [Issue workflow](docs/issues.md) |
| Branches, stacked PRs, delivery, cleanup, or dependency maintenance | [Git workflow](docs/git-workflow.md) |
| JS/TS dependencies or implementation; application stack selection | [Stacks: aube and Intent](docs/stacks.md) |
| Credentials or secret-dependent commands | [Secrets: Proton Pass](docs/secrets.md) |
| Create or initialize a hosted project | [New project recipe](docs/new-project.md) |
| GitHub settings or CI access | [Repository setup](docs/repository-setup.md) |
| Creating a local-only project | [Local setup](docs/local-projects.md) |
| Updating this reusable foundation | [Template maintenance](docs/template-maintenance.md) |
| Preparing a PR | [Contributing](CONTRIBUTING.md) |

## Bad Influence application

- Retain the lightweight vanilla-JavaScript browser and dependency-free shared
  rules engine. The production
  backend is `worker.mjs`, with one SQLite-backed Durable Object per room.
- Run `intent list` before substantive JavaScript work; GSAP is the sole
  third-party browser package. Use pinned mise tools and Aube scripts.
- For coordinated animation, use the official `greensock/gsap-skills` core, timeline
  and performance skills plus available `motion` and `animate` guidance. See
  [motion implementation](docs/motion-implementation.md) for reviewed sources and
  fallback documentation. Keep the local GSAP asset, pinned dependency and standalone
  preview in sync; do not add a second engine without a concrete capability need.
- The requested Emil Kowalski package is installed project-wide in `.agents/skills/`.
  Use `animate` to build motion and `review-animations` to assess a stable change;
  retain explicit-only rules on prototype and library-selection skills.
- For UI changes, load the project `web-design-guidelines` skill and fetch its
  current Vercel guidelines. For the invitation/home surface, use an available
  local design skill within its scope; preserve `DESIGN.md` and native controls.
- Backend changes require persistence, privacy, concurrent-action, and retry
  tests. Before deploying, complete `tests/browser-game.mjs` with independent
  browser sessions against the durable backend. Recheck the deployed URL.
- Never cache API responses or credentials. Acknowledge accepted commands only
  after durable commit. Keep room storage local during development.
- The inherited Node server remains a reference playtest transport; it is not
  the production deployment. Do not serve the static shell as multiplayer.
