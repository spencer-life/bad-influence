# Bad Influence repository safeguards

This is the existing private `spencer-life/bad-influence` repository, initialized
from `spencer-life/project-template`. It is an application, not a template for
creating other repositories. `.template/metadata.json` records initialization
identity and provenance; its original managed-file hashes are not locks on later
project edits. Preserve the retained initialization scripts and their tests.

## Delivery contract

The default branch is `main`. Hosted work uses focused PRs and squash merges;
as of December 29, 2026, the project requires `local / ci` and
`local / security` from trusted WSL Mise GitHub App 5128340 on the final head
with strict up-to-date protection and administrator enforcement. Preserve
resolution of review conversations before merge. Do not
force-push or delete `main`; do not bypass these rules as an administrator
or require an unavailable human reviewer in this solo project. Verify effective
rules at delivery; [the Git workflow](git-workflow.md) owns authority and cleanup.

Earlier on October 4, 2026, GitHub reported `main` as unprotected and restricted
branch-protection/ruleset APIs. During the compact-reveal delivery later that day,
the APIs reported active protection: both required checks, strict up-to-date
branches and administrator enforcement, with force pushes/deletion disabled and
no mandatory human review. These values were read, not changed by that delivery.
Verify them again for future work; older evidence is not current settings.
Changing the account plan or private visibility requires separate authority.

The existing private CI callers pin `spencer-life/github-workflows` revision
`d57e457e327c7bae7d36adda3ecaa27fe9e6cab2`. Actions are SHA-pinned and checkout does
not retain credentials. Core has read-only content access; security also has
scoped `pull-requests: write` permission. Checks use `pull_request`,
including stack parent branches. No deployment/release job is needed for this
guidance update. If shared-workflow access fails, investigate actual permissions;
never change repository/catalog visibility or use privileged PR triggers as a
workaround. Retained `.template/` portable configs are recovery references.

## Settings and maintenance

Change settings only for an authorized need. Capture current values, apply one
logical mutation, then read back the result. Keep rollback snapshots in ignored
`.repo-state/`, not committed guidance. Do not add bypass actors or weaken
required checks to finish delivery.

Renovate is the existing dependency-update owner; issue #1 is its Dependency
Dashboard. Keep inherited automerge disabled unless explicitly authorized.
Verify repository access and bot activity when diagnosing updates; config alone
is not proof it runs. Avoid a second version-update bot. Review new workflow,
scanner or cache machinery only for an actual project need.

Ordinary CI has no production credentials. Cloudflare deployment is a separate
authorized operation through the existing CLI; [README](../README.md#deploy)
and [secrets](secrets.md) own those boundaries. [SECURITY.md](../SECURITY.md)
defines private reporting. Do not run initialization again over the customized
application or regenerate template metadata to disguise documentation changes.

## Local evidence and hosted safeguards

Executor-owned validation and Muse fallback follow the environment guidance.
Local evidence does not replace a required GitHub check or its expected app
source. Use the existing issuer-pinned WSL Mise publisher only after complete
applicable checks and security on the exact integration and PR head; verify the
effective base and resulting check records. Preserve workflows and protections.
Do not change or disable workflows based on local PASS or an arbitrary PR comment.

Inspect the effective Renovate configuration as well as app access: the shared
catalog preset enables some automerge rules, while the template overrides them
off. Flag inherited/effective automerge discrepancies for user review; do not
change bot configuration or settings as part of a guidance refresh. Bot authority
must be reconciled with the risk-based merge policy before relying on it.
