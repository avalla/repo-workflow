# Usage

For project selection, monorepo configuration, daily work and harness qualification, see
[adoption and customization](ADOPTION.md). Run the CLI from this source checkout; it is not a published registry
package. `bun run cli --help` prints the command reference.

## Create project configuration

Run commands from this repository's root with Bun 1.4.0+:

```sh
bun install --frozen-lockfile
bun run cli init --root ../my-project
```

The Ink wizard asks for name, surface (`cli`, `library`, `web`, `other`), stack labels, harnesses, execution mode,
maximum parallel workers (orchestrated only), native worker/reviewer agents (when `claude-code` or `codex` is selected),
external review (`codex-optional`, `codex-required` or `disabled`), delivery integration (`pr`, `pr-auto-merge`,
`direct-merge`), target branch, merge method (merge modes only), optional test/lint/typecheck commands with the paths
they cover, and documentation language. Arrows choose, Space toggles harnesses, Enter advances, Ctrl+U clears and Esc or
Ctrl+C cancels without writes. Review the complete configuration and type `yes` to write it. Existing configuration is
preserved; a missing destination folder is created. Application scaffolding, Git initialization and package installation
are separate activities.

Delivery integration decides how a reviewed candidate ends ([ADR 0006](adr/0006-configurable-delivery-integration.md)):

| Integration     | Result                                                     | Required delivery gates                   |
| --------------- | ---------------------------------------------------------- | ----------------------------------------- |
| `pr` (default)  | Open a PR; merging stays a separate owner decision         | `pull-request`                            |
| `pr-auto-merge` | Open a PR and enable platform auto-merge after gates PASS  | `pull-request`, `merge`, `approval-merge` |
| `direct-merge`  | Merge the integrated candidate into the base branch, no PR | `merge`, `approval-merge`                 |

Merge modes require `mergeMethod` and a required `merge` approval in `approvals` whose selectors are empty, so it covers
every merge; the wizard adds both. Optional external review produces a non-required `external-review` gate that is NOT
RUN when the provider is unavailable. `nativeEntryPoints` requires the `claude-code` or `codex` harness. Orchestrated
projects also get a task ledger at `state.tasks` (default `docs/tasks.json`), also created by an update when the path is
new and the file is absent. Entered commands become bound required gates scoped to the entered paths for features and
bugfixes, plus a `<check>-release` gate that applies to every release; they are recorded and never executed by the CLI.
The target branch must be a valid Git branch name. Omitted `execution` and `delivery` keep the earlier behavior:
single-agent and PR without merge authority.

CLI/library and web select representative profiles. `other` keeps generic behavior and reports missing technical gates.
Configure actual commands, environments and gates in the generated JSON; labels do not install technologies or invent
checks. Independent review and publication approval remain required. Documentation language is a setting; bundled
instructions currently remain English.

For advanced profiles, monorepos or automation, edit a complete
[example](../tests/fixtures/projects/mixed-monorepo.json):

```sh
bun run cli init --root ../my-project --from /tmp/project-config.json --dry-run
bun run cli init --root ../my-project --from /tmp/project-config.json
```

`--dry-run` validates and prints a preview without creating files and requires `--from`. Noninteractive terminals also
require `--from`. Unknown fields and invalid bindings fail closed. See [schemas](../schemas/README.md). Multiple
independent repository roots remain unsupported.

## Review and install

```sh
bun run cli inspect --root ../my-project --task feature --affected src/main.ts
bun run cli plan --root ../my-project > /tmp/workflow-plan.json
bun run cli apply --root ../my-project --plan /tmp/workflow-plan.json
bun run cli doctor --root ../my-project --task feature --affected src/main.ts
```

Review ownership, complete before/after contents, diffs, diagnostics and conflicts. `apply` reconstructs the plan and
rejects changed inputs, edited plans, collisions and repeated application. Source or target changes require a fresh
plan. Store plans outside managed paths. Plans and journals contain full contents. The tool never executes configured
commands.

Installation preserves project documents and unrelated skills. It adds one managed AGENTS.md block, selected
`.repo-workflow/` content and `.agents/skills/repo-workflow-*` skills. CLAUDE.md is initialized only when absent; add
`@AGENTS.md` manually to an existing file if routing is needed. Selecting `antigravity` uses shared instructions and
canonical skills; IDE permissions and native discovery need separate verification. See
[adapters](../adapters/README.md).

Generated AGENTS.md and core policy require documentation updates alongside implementation, including affected guides,
current state and reports; links and examples must be verified before handoff. Existing installations receive this
guidance through a reviewed update plan.

New installations initialize the configured roadmap path from a checklist template with feature, milestone and overall
counts/percentages. The initial planning task starts at 0/1 (0%); replace it with agreed project tasks. Group items
under `### F<n> — name` headings inside a milestone when useful. Use equal-weight items, round
`100 × completed / total`, and show N/A for no defined items. Unchecked blockers remain in the denominator. Table rows
must use the heading label (`Milestone 3 — x` is summarized as `M3 — x`).

```sh
bun run cli roadmap --root ../my-project            # configured roadmap, or ROADMAP.md without configuration
bun run cli roadmap --root . --file ROADMAP.md
```

`roadmap` recomputes progress from the checkboxes and reports BLOCKED findings (exit 1) for a stale overall summary, a
stale or unknown table row, a milestone or feature without a row, a label used twice, or items outside a milestone.
Fenced code blocks are ignored. `doctor` runs the same check once the roadmap has the `Progress: **…**` summary line;
without it, `doctor` only warns (`roadmap-format-not-adopted`), so project-owned roadmap formats keep working. Progress
is not a delivery certificate. Existing roadmaps are preserved on install and update; adopt the format there
deliberately. See [this repository's checklist](../ROADMAP.md) for an example.

`doctor` also validates the task ledger when `state.tasks` is set (schema, unknown dependencies, cycles, overlapping
owned paths of active tasks, writing or integrating tasks sharing a branch or checkout, more than one task integrating,
writers above `maxParallel`, review iterations above `maxReviewIterations`, writers or integrating tasks whose
dependencies are not integrated, missing worktrees or blocker reasons). Worktrees are compared as resolved paths from
the project root; a task without one uses the main checkout. It reports drift: relative links in status and roadmap
(outside fenced and inline code) that point to missing or unsafe files, and task-authorization statements in AGENTS.md
or CLAUDE.md. With `--remote` it reads the actual state of every cited GitHub PR through `gh` and warns when nearby text
claims the PR is open while it is not, not merged while it is merged, or merged while it is not. A paragraph citing
several PRs is read sentence by sentence; sentences citing none or several are skipped, so this is a heuristic, not
proof. The `gh` lookups are listed in `diagnosticLookups`; `commandsExecuted` stays empty. Unsafe entry files (for
example a symlinked CLAUDE.md) are reported as `unsafe-memory-file` warnings; configured state paths must be regular
files and otherwise fail closed. Nested checklist items count, and task paths are compared case-insensitively. Without
`--remote` that check is NOT RUN.

`--affected` is repeatable with checkout-relative paths. Tasks: `feature`, `bugfix`, `docs`, `research`, `release`.
Omitted paths (including an empty API array) mean scope is unknown, not that no files changed. Gate `applicable` is
`null` with `applicabilityDiagnostic: "missing-affected-paths"` when a task-eligible selector needs paths/components. It
is `true` if any complete selector matches, and `false` if all selectors are excluded (including task mismatch).
Task-only/global selectors can resolve without paths. `doctor` emits a BLOCKED finding for each required gate with
unknown scope and exits 1; `inspect` remains informational. Supply the complete affected-path list to resolve scope.
Applicability never proves execution or gate completion. Load selected skills on demand. `doctor` reports drift, missing
bindings, budgets and interrupted transactions. Successful diagnostics do not mean required review, CI, engine or
hardware checks ran. No completion PASS is issued.

## Coordinate shared documents

In orchestrated projects, assign a unique task ID and report under the configured evidence directory. Workers update
owned module docs and record proposed changes to status, map and roadmap in that report. Check `context --role worker`
with the actual changed paths via repeated `--affected` before consolidation. A worker assignment or reported path
overlapping a shared document yields a blocking `principal-only` finding. Narrow broad assignments first. Include the
report in task `paths`. For [principal contributions](VERIFY.md#principal-contributions) add only the exact shared
candidate files to `principalPaths` before freezing.

Use one agreed Git coordination checkout with an existing HEAD. Only files under the selected root are versioned by this
check. The principal takes short, exclusive turns for ledger planning, consolidation and handoff. Run from the framework
checkout. Choose a unique lowercase owner ID. Read the revision **before** preparing edits, then use the returned token
to check immediately before writing.

```sh
bun run cli docs-lock --root ../my-project
bun run cli docs-lock --root ../my-project --acquire "$REVISION" --owner session-42
bun run cli docs-lock --root ../my-project --check "$TOKEN"
# Apply the reviewed batch, verify the diff and preserve unrelated entries.
bun run cli docs-lock --root ../my-project --release "$TOKEN"
```

Consolidate one task at a time against the latest integrated state. Keep status concise, update the map only for
structural changes and preserve other tasks' evidence. Include required changes in the same candidate before review.
Keep ledger updates in the coordination checkout. Run worktree removal separately as it takes this lock itself.

The revision covers the checkout, HEAD, branch, configuration, local base and origin tracking refs, shared files and
their index entries. A failed check means stop, release your own lock and re-read. After intentional edits release
without repeating the pre-write check. Release records no approval and never undoes edits. If busy, wait for the owner
and start from a fresh revision. When interrupted, inspect the lock, confirm the owner has stopped, reconcile partial
edits and only then use `docs-lock --root ../my-project --recover "$TOKEN"` with the exact abandoned token. No expiry.
If the marker is damaged, stop all writers and inspect the common Git directory manually.

The lock is advisory across linked worktrees. It cannot stop unrelated editors or serialize separate clones. The command
reads local Git data only. Before cross-machine integration verify the actual remote base and candidate with authorized
access, serialize through the integration branch or merge queue and repeat checks and review on drift. Without access
leave remote verification pending. Never resolve a conflict by discarding one side wholesale.

## Inspect worktrees after a merge

Run the inventory at session start and after integration. Point `--root` at the coordination checkout containing the
task ledger, even when the change landed in a different checkout.

```sh
bun run cli worktrees --root ../my-project --dry-run
```

Read `entries` in the JSON result. With `dryRun: true`, the command removes nothing. For `action: keep`, start with the
reported reason.

| Reason                  | Next step                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `protected-checkout`    | Leave the main checkout and any checkout containing the coordination root or current directory in place.               |
| `protected-ref-or-path` | Check for a lock, a prunable entry, a detached head or the base branch. Preserve these checkouts.                      |
| `unowned-or-shared`     | Compare the path and branch with the ledger. Review legacy worktrees with their owners.                                |
| `identity-mismatch`     | Compare the recorded candidate with the current head and check for a previous cleanup receipt. Preserve later commits. |
| `ledger-not-ready`      | Check the task stage, owner, blockers and ledger diagnostics. Look for an interrupted cleanup journal.                 |
| `remote-required`       | For a plain PR at `pr-open`, repeat the dry run with `--remote` only if authorized to query GitHub.                    |
| `untracked-or-ignored`  | Inspect local files, including ignored dependencies and secrets, before deciding what to preserve.                     |

For `action: remove`, review the path, task, head and merge proof. The token identifies one proposed removal. Follow the
[cleanup and recovery procedure](VERIFY.md#worktree-cleanup) before using it. A successful removal keeps the branch and
records a receipt without advancing the task. Rebuild the inventory before selecting another worktree.

## Output modes and role briefs

The default full JSON is also available with `--full`. Add `--compact` for one-line JSON with equivalent decoded data
and the same exit status. For inspect and doctor, `--summary` drops only gates known to be inapplicable. It preserves
unknown scope, findings and diagnostics. Inspect remains informational. Doctor and context exit 1 for BLOCKED findings,
including `unbound-gate` for required applicable gates without either a procedure or a binding. Supply the actual
binding in project configuration. A wizard test command alone does not bind unrelated profile gates.

`policy-update-required` means the managed entry block or public effective policy derived from current configuration
differs from the installed baseline. Review an update from the intended source checkout. `managed-content-drift`
separately reports local edits. Neither finding authorizes overwriting files.

```sh
bun run cli plan --root ../my-project --summary --compact
bun run cli plan --root ../my-project --file AGENTS.md
bun run cli context --root ../my-project --role principal --compact
bun run cli context --root ../my-project --role worker --task web-fix --affected apps/web/src/main.ts --compact
bun run cli context --root ../my-project --role reviewer --task web-fix --affected apps/web/src/main.ts --compact
```

Plan, update, migrate and uninstall can show a manifest with ownership, actions and SHA-256 hashes, or one complete
change via `--file`. These review-only views regenerate the plan and include its canonical SHA-256 planId, conflicts and
diagnostics. Compare identities across reads. Review all changes in the full plan saved as described above before apply.
A different ID requires fresh review. Apply rejects both views. Use one of full, summary or file at a time.

For context, `--task` is an existing unique ledger ID such as `web-fix`. The ledger determines the route. Worker skill
names identify the first procedure. Research uses the core route directly (`skill: null`). A principal without an ID
gets a ledger overview with feature diagnostics only. Request each task separately before action. Workers receive their
assignment and dependency states. Reviewers receive acceptance criteria, candidate and evidence paths without owner
notes or status. A missing candidate blocks review. Provide the actual frozen diff and base separately, verify evidence
and follow review-change in an independent context. These briefs grant no authority.

Supply every changed path with repeated `--affected` flags. Component rules and prerequisites follow matching roots,
project policy stays visible and all findings remain. Without paths, all scopes remain visible and required unresolved
selectors block. Owned directories alone cannot establish the affected set. Use the complete policy when scope changes.

## Update, migrate and uninstall

Select the intended pinned source checkout and install its locked dependencies, then plan:

```sh
bun run cli update --root ../my-project > /tmp/update.json
# Review update.json before applying it.
bun run cli apply --root ../my-project --plan /tmp/update.json
bun run cli migrate --root ../my-project > /tmp/migration.json
# Review migration.json, then use apply with that file.
bun run cli uninstall --root ../my-project > /tmp/uninstall.json
# Review uninstall.json, then use apply with that file.
```

Only the `apply` step above writes the reviewed plan to the project. `plan --operation update|migrate|uninstall`
generates the same plan as the corresponding planning command. `migrate` normalizes supported schema-v1 locks, including
M2 locks, through the current renderer; it may include ordinary update changes. Unknown future schemas are rejected.
Configuration schema remains v1, framework content release 0.1.0, generator 0.2.0. Regenerate Python M2 plans with Bun.

Updates compare installed base, local contents and new output. Unchanged files receive new output; local-only
edits/deletions survive; divergent edits or modified removals conflict and prevent apply. AGENTS comparisons cover its
managed block. Initialize-once memory is never regenerated on updates. Uninstall removes unchanged managed content and
the lock; it retains modified files with diagnostics, configuration, project memory and journals. Retained files may
cause collisions on reinstall.

## Recover an interrupted operation

Keep the journal. Read its identifier from `.repo-workflow/transactions/<id>.json` and choose:

```sh
bun run cli recover --root ../my-project --transaction <id> --direction resume
# Or restore recorded before-images:
bun run cli recover --root ../my-project --transaction <id> --direction rollback
```

Recovery preflights recorded inputs and before/after hashes; unrelated edits stop recovery. Permission changes on newly
created files also stop recovery. If a crash leaves a dead process marker after the journal reached `applied` or
`rolled-back`, `recover` releases that marker without replaying changes. If the crash preceded journal creation, use the
plan's transaction identifier (SHA-256 of its canonical JSON); recovery releases the dead marker only when no unfinished
journal exists. Live process markers are never reclaimed. Malformed historical markers fail closed. An exclusive
`recovery-owner` guard serializes recovery. If recovery itself is killed while holding this guard, subsequent writers
fail closed. Preserve its contents and reconcile the guard manually only after verifying that no owner/recovery process
is running. Automatic guard stealing is intentionally unsupported because it could admit concurrent writers. A live
transaction process prevents another writer. Explicit recovery can reclaim a dead process marker. Once recovery starts,
its direction stays fixed. Replacement is atomic per file; the whole operation is journaled, not multi-file atomic.
Rollback restores bytes and modes but may leave empty created directories. Valid interrupted M2 journals are accepted.
Journals use 0600.

Outside the wizard output is JSON. Exit codes: 0 successful operation, 1 plan conflicts or blocked doctor findings, 2
invalid input or execution failure. Exit 0 is not a delivery certificate.

## Troubleshooting

| Message or finding                                | Action                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------- |
| `interactive-terminal-required`                   | Use a real terminal or supply a complete config with `init --from`                |
| `configuration-already-exists`                    | Edit the existing config deliberately; init never overwrites it                   |
| `unresolved-profile` / `profile-applicability`    | Check pinned IDs, scope and component surface against the catalogue               |
| `missing-technical-gates`                         | Add verified project bindings and gates; generic fallback cannot infer them       |
| `stale-plan`                                      | Inspect changes and generate a new plan; do not edit plan JSON                    |
| `unresolved-conflicts`                            | Reconcile local and incoming contents explicitly, then generate a new plan        |
| `managed-content-drift`                           | Inspect the local edit; preservation by update does not make it generated content |
| `incomplete-transaction` / `previous-transaction` | Inspect the journal and use recover; keep before-images                           |
| `recovery-user-edit` / `recovery-input-changed`   | Compare actual files to journal inputs before attempting recovery again           |
| `already-applied-plan`                            | The plan was consumed; inspect current state and create a new plan if needed      |

For a clean uninstall, review modified retained files individually. Uninstall intentionally leaves configuration,
project memory and transaction evidence. Reinstallation can conflict with retained managed paths; archive or reconcile
them deliberately before planning again.
