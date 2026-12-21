# Schema contract v1

The optional task [cleanup receipt](../docs/VERIFY.md#worktree-cleanup) records the removed head, time and either a
local base tip or a merged pull request and merge commit. Existing task records require no migration.

JSON Schema draft 2020-12, local references only. `common` defines paths, scoped selections and gates; `config`,
`profile`, `preset`, `lock`, and `evidence` reject unknown object fields. Component `settings` is an explicit scalar
extension bag: selected profiles must recognize each key or reject it semantically. Technology IDs are open, so an
unknown stack can receive honest generic fallback.

Configuration explicitly declares command argv/cwd/affected paths/effects/authority, environment requirements,
required/optional gates with applicability, approval boundaries and recorded overrides. Review bindings name providers
only outside core. Examples deliberately leave technical bindings unset; they are valid authoring configurations, not
runnable installations. Confirm real scripts during adoption.

The brief's illustrative YAML is not copied as a runnable config: `rendering` and `queueBackend` belong in component
`settings`; explicit `profiles`, `commands`, `environments`, `gates`, `approvals`, and `overrides` complete the
contract. `presets` binds pinned selections to named components; the web example exercises this authoring form. JSON
avoids a runtime YAML dependency. Schema version 1 is a draft authoring contract, not a backward-compatibility claim for
a released product.

Semantic checks include referential integrity, version cycles/conflicts, selector scope, recognized settings, safe
canonical paths, environment agreement, accepted override authority, lock base hashes, review context and candidate
evidence. Schemas alone cannot establish these facts. The M1 validator checks schema examples and catalogue integrity.
The supported Bun tool additionally checks configuration composition and lifecycle inputs; evidence schemas do not
constitute an evidence-ingestion engine. See [acceptance coverage](../tests/fixtures/README.md) for implemented checks
and explicit gaps.

Project execution is selected by optional
`execution: {"mode": "single-agent" | "orchestrated", "maxParallel", "maxReviewIterations", "nativeEntryPoints"}`;
omission defaults to single-agent, and `maxParallel` above 1 is rejected for single-agent. Optional
`delivery: {"integration": "pr" | "pr-auto-merge" | "direct-merge", "base", "mergeMethod"}` selects how candidates
finish; `base` follows Git branch-name rules; merge modes require `mergeMethod` and a required project approval with ID
`merge` and empty selectors. `nativeEntryPoints` requires the `claude-code` or `codex` harness; ledger tasks need at
least one owned path. `review.external.provider` is required whenever its policy is not `disabled`. Optional
`state.tasks` names the task ledger validated by `tasks.schema.json`. Effective policy and inspect expose resolved
execution and delivery. The CLI installs guidance and reports gates; it does not launch agents, create PRs or merge. See
[ADR 0006](../docs/adr/0006-configurable-delivery-integration.md).

The [verification contract](../docs/VERIFY.md) extends evidence with scoped gates, candidate head and policy, a deletion
marker and supporting artifact hashes. Older reports still validate against the schema. They cannot satisfy verification
without the complete candidate and gate-specific proof.

Optional project `routing` is a nonempty array of literal relative paths with minimum levels `light`, `standard` or
`critical`. Overlapping rules take the maximum. See [task routes](../README.md#adaptive-workflow).

Optional task `principalPaths` declares [principal contributions](../docs/VERIFY.md#principal-contributions). Ledger
validation limits it to exact configured status, map and roadmap files.

The [feature specification](../docs/VERIFY.md#feature-specifications) is optional in the task ledger. Linked tasks use
acceptance IDs. The optional evidence field `criteria` lists the IDs actually checked by that report.
