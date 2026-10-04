# Design context and workflow

Use the [design router](../design.md) to scope interface work. Before editing,
inspect the relevant live implementation, [product decisions](../../PRODUCT.md),
[design direction](../../DESIGN.md), and recent screenshots or QA evidence. Keep
the warm-paper palette, charcoal text, approved red/coral accents, and approved
devil poses unless the user requests a change. Preserve native buttons, forms,
radio controls, keyboard behavior, privacy, and independent-computer play.

Use an available Impeccable skill as the default for applicable design work.
Load its actual `SKILL.md` and only the playbook that fits the task. A route in
this document is not proof that a skill or tool is active. Follow
[skill discovery](../skills.md) for explicit invocation and fallback behavior.
Existing project context remains authoritative; do not create competing design
systems or generated metadata just because a tool supports them.

Small refinements can proceed from existing design and code. For future
substantial new UI or a redesign, use editable Figma first when the available
Figma connection has suitable write access. Reuse an existing project file or
library if one is available, and record the file/node and material design
decisions. If access is unavailable, record the limitation and make a
reviewable implementation plan or in-code prototype. Generated imagery is a
reference or asset, not an editable interface. Load the relevant Figma skills;
`figma-use` is required before writes, and design-to-code guidance before
requesting implementation context. This guidance update does not trigger a
redesign or reconstruction of existing screens.

Keep project facts in their established homes: [PRODUCT.md](../../PRODUCT.md)
for product decisions, [DESIGN.md](../../DESIGN.md) for shared visual and
interaction commitments, and [motion implementation](../motion-implementation.md)
for animation architecture and provenance. Update only the record affected by
a durable decision; do not duplicate token or component definitions.

Choose only applicable design stages: establish missing context for a material
change, shape new surfaces, document existing code when requested, critique or
audit actual rendered states, then fix and polish observed findings. Impeccable
context loaders, generated files, linting, or hooks are optional capabilities;
use them only when available and justified by the task. Do not install design
schemas, linters, hooks, or generated companions as a consequence of this route.

Implement one representative screen or flow first. Use realistic prompts and
names, and check the experience at desktop and narrow phone widths before
expanding a repeated pattern. Preserve contrast, focus visibility, zoom,
wrapping, touch targets, reduced motion, and immediate access to game controls.
