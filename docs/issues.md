# Bad Influence work tracking

GitHub Issues in `spencer-life/bad-influence` are the shared status source.
Search current work first; reuse the owning issue for related corrections.
Record the problem, acceptance criteria, status, validation and delivery link.
Small fixes need no duplicate issue or elaborate tracking ceremony.

Link the issue in its PR. Use `Refs #N` for intermediate stack layers and
`Closes #N` only for final delivery. Keep it open while required work remains;
a local commit, open PR or requested auto-merge is not completed delivery.
Verify the merged result and acceptance criteria before reporting completion.
Follow [the Git workflow](git-workflow.md).

## Available tools and local drafts

Use the available GitHub CLI, API or connector within authorization; a missing
personal skill does not prevent tracking. The optional `gh-issue-sync` mirror is
ignored `.issues/` state. Existing mise tasks pin its CLI without installing it
in normal setup or CI. Inspect help and origin before using them:

- `issues:pull` fetches the current mirror; inspect conflicts without overwriting
  local drafts. `issues:status` inspects changes.
- `issues:new` creates a local draft, not a published issue. `issues:plan` previews
  publication. Scope a reviewed push to the intended draft or issue.
- `gh-issue-sync sync` pushes before it pulls; it is not a read-only refresh.
  Remote creation, comments, edits and closure require the same authority as
  direct GitHub operations. Verify actual remote state after publication.

Do not maintain two independently edited trackers. Ignored `.issues/` drafts are
not a remote handoff. When access is unavailable, preserve unpublished text in
`docs/work/NNNN-short-title.md` using [the work-item format](work/README.md), and
record branch/commit, blocked operations and next steps. Publish it when access
returns within scope; keep hosted work open until confirmed PR delivery.

No secrets, credentials or sensitive exploit details belong in issues, drafts
or comments. [SECURITY.md](../SECURITY.md) defines private reporting.
