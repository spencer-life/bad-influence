# Selected Emil design skills

Reviewed upstream: [Emil skills at the pinned revision](https://github.com/emilkowalski/skills/tree/e8a175de22ae1e49370fc144c1f3bb9aeedf988d)
on 2026-10-10. The three selected skills and break-ui catalog already matched
this revision byte for byte; no skill bodies were replaced. See
[the hash manifest](EMIL-DESIGN-REVIEW.json) and [MIT license](EMIL-LICENSE.txt).

The selected skills use normal project-local discovery and automatic selection
when their descriptions match a task. They can also be selected explicitly using
`$find-animation-opportunities`, `$break-ui`, or `$mobile-native`. No local
invocation-policy override is installed for these three: reviewed upstream
provides none. Codex discovers names/descriptions within this repository; full
instructions load on selection. Nothing was installed globally.
Changes should appear on the next turn; restart Codex if needed.

- `$find-animation-opportunities review <screen>` proposes motion without edits.
- `$break-ui <screen>` normally creates dev-only fixtures/toggles before reporting.
  For review-only work, explicitly request static findings with no fixtures or edits.
- `$mobile-native review <screen>; report only, do not apply fixes` constrains its
  usual fix-it workflow. Real-device verification must be reported separately.

Installation is availability, not authorization to redesign, create fixtures,
change application behavior, or publish. Follow the user's requested review scope
and established project design/GSAP guidance. No review was run by this setup.
Other pre-existing Emil skills and their invocation settings remain unchanged.
In particular, the project documents `prototype`, `pick-ui-library` and
`review-animations` as explicit-only; this setup does not alter those constraints.

Upstream selected directories contain Markdown instructions/references only,
with no scripts or tool dependencies. The repository-level `.pl` file is empty;
no upstream executables were run or installed. Updates require a new source,
license and content review at an immutable commit, then refreshed hashes.

[Codex discovery and invocation policy](https://learn.chatgpt.com/docs/build-skills#optional-metadata).
