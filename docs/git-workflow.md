# Bad Influence Git delivery

## Standing policy

For authorized repository work, track an issue, make coherent commits, push
reviewable progress and create/update a PR within scope. Verify current-head
evidence and blockers, then merge eligible routine PRs without repeat approval.
After a confirmed merge, verify delivery and clean up.
Bad Influence is hosted at `spencer-life/bad-influence`; local commits or an open
PR are useful checkpoints, not completed remote delivery. Use [issues](issues.md)
for a durable fallback when GitHub is unavailable.

Preserve unfinished changes, worktrees and owning branches. Ask only for a
high-risk decision or unresolved material choice: destructive loss of undelivered
work, new deployment scope, significant live-service effects or changed access or
safeguards. Existing session authorization persists; credentials alone do not
authorize an action.
Never bypass protection, required reviews/checks or tool approvals.

## Branches and checkpoints

Inspect status, branches, commits, worktrees and current remote work first.
Continue related work on its branch. For independent work, branch from current
`main` after preserving unrelated edits; do not reset, stash or overwrite work
to obtain a clean checkout. Keep each PR focused on the final implementation.

Keep one writer per task branch. Confirm the private GitHub destination and push
triggers. Review staged files and scan outgoing commits for secrets. Commit and
push the first useful change early, then meaningful increments and before long
operations or handoffs. In cloud or extended work, aim for at most 15–30 minutes
of valuable unpushed work; private WIP commits may precede full CI. Read the
branch and full SHA back independently from GitHub. Record issue, branch, SHA,
checks and next step at handoff, and open or update a focused PR when useful.
Preserve essential non-Git assets in approved private storage, excluding room
data and credentials; verify recovery separately. Report incomplete saves and
preserve the checkout. Never force a checkpoint or push to `main` to save work.

Ordinary PRs target `main`. Use a linear stack only when separately reviewable
changes depend on each other; upper layers target their parent. If an existing
native stack is used, follow its installed `gh-stack` skill/help and confirm
actual submission/merge outcomes. Do not replace a registered stack's merge
with an ordinary PR merge. No extension installation is needed for a normal PR.

## Verification, merge and cleanup

1. Inspect the intended diff/base, exact final head, applicable reviews and
   unresolved conversations. Required `local / ci` and `local / security`
   checks from the trusted WSL Mise app must pass on that head; follow the
   effective [repository safeguards](repository-setup.md).
   Fix relevant failures rather than weakening enforcement or retrying unchanged
   failures indefinitely. Report concrete blockers and preserve unfinished work.
2. Verify consequences and acceptance criteria. Documentation-only changes
   require no application deployment. Behavioral releases follow [stack validation](stacks.md#validation-and-release)
   and verify their actual live URL. An auto-merge request or watcher is not
   confirmation that delivery occurred.
3. Confirm the actual merged PR and its delivered commit, update the issue and
   close it only when all required work is delivered. Intermediate stack layers
   use `Refs`; only final delivery uses `Closes`.
4. Fetch/prune when online and refresh local `main` with a safe fast-forward.
   Preserve unrelated changes. Remove only completed task branches with no
   undelivered diff, dirty work, active worktree or remaining stack dependency.
   For squash merges, check merged state and delivered tree; ancestry alone
   cannot prove completion. No age-based or bulk branch deletion.

## Ongoing maintenance

Review open work and dependency status when relevant to returning or delivery;
record what remains open and why. Renovate is the existing update owner and
its Dependency Dashboard is issue #1. Keep automerge disabled without deliberate
authority, and do not add a duplicate dependency-update bot. Review intentional
manifest/lock/tool changes and run affected checks; preserve pins and package
ownership. Unrelated releases, branch sweeps, settings changes and background
automation remain outside an ordinary task's delivery scope.

## KETA merge approval

The executor verifies the exact PR head and intended base/diff, required
core/security/specialist checks, independent reviews as applicable, unresolved
findings/conversations, holds, effective protection and deployment effects.
KETA is an optional reviewer, not a mandatory intermediary.

Merge low-risk documentation, compatible maintenance and bounded fixes within
authorized scope when all applicable gates pass, without another owner approval.
High-risk or consequential changes need independent review and specific owner
approval of the repository, PR, full head SHA and stack layers. This includes
changes to permissions, merge governance, CI safeguards, secrets, authentication,
production configuration, significant live-service effects, data, billing, or
breaking behavior. Preserve explicit approval holds and separate deployment
authority. Green checks or a Muse PASS alone do not establish eligibility.
Recheck head/base and blockers before the normal merge; a changed head needs
renewed validation and renewed high-risk approval where applicable.
