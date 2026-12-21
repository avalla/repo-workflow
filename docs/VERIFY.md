# Verify a delivery transition

Run from the framework checkout. Use a configured coordination project with `state.tasks`, an explicit `delivery.base`
and an installed task checkout with the same configuration and resolved policy.

```sh
bun run cli verify --root ../project --checkout ../worker --task docs-1 --to integrating --compact
```

Record the task owner, branch, worktree (relative to the project), owned paths and candidate commit in the coordination
ledger. Keep the ledger updates and evidence there so recording a hash does not change the candidate. Keep both
directories stable while verifying. Update the local base branch in the worker repository separately under the
applicable authority. The CLI uses local Git reads only. It cannot establish remote freshness, authenticate a reviewer
or grant authority.

Run once to obtain `candidate`, even when missing reports block readiness. Check the findings before using it. Copy the
complete object into each report. Store the report paths in the task's `evidence` array and run again. All listed
`.json` files are [evidence records](../schemas/evidence.schema.json). Other paths are supporting material. Keep one
active report per scoped gate. Archive superseded records outside that list.

## Candidate

The identity contains the full base and head commit IDs, a policy digest and a map of paths changed between those trees.
Added and modified files use SHA-256 of raw bytes. Deletions use `deleted`. A rename covers both paths. The policy
digest covers canonical configuration, effective policy and task definition, excluding stage, candidate, evidence paths,
review count and blocker. Changes to these operational fields are checked separately.

The CLI checks the recorded branch, worktree, index, tracked bytes, executable bits and nonignored untracked paths.
Dirty or empty candidates and changes outside task paths block readiness. Ignored untracked files are outside the
manifest. Use ordinary complete Git checkouts with regular files, raw blob bytes and UTF-8 paths. Symlinks, submodules,
sparse or transformed files and unavailable objects can prevent verification. Inspection reads the whole tracked tree.
It runs no project commands or clean filters.

## Reports

Start from the [example record](../tests/fixtures/examples/evidence.json). Replace the illustrative fields, including
the entire candidate, and set `artifactHash` to the lowercase SHA-256 of the supporting file at `evidence`, relative to
the coordination root. A PASS requires that file and hash. Supply the gate environment when bound. Use the gate key from
the response split at the slash into `scope` (defaults to `project`) and `gateId`.

| Gate                            | Additional evidence for PASS                                                                                                                                                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Independent and external review | `independent: true`, `findingsResolved: true`, distinct nonempty `reviewContext` other than the owner. External review names the configured `provider` and cannot predate independent review. |
| Optional external review        | When unavailable, submit `NOT RUN` with a reason in `observation`.                                                                                                                            |
| Configured approval             | `authority` matches the configured authority. Retain the actual owner decision in the supporting file.                                                                                        |
| CI                              | `checkedHead` equals the candidate head. A non-null `integrations.ci` adds `integration/ci` with that value as `provider`. Include all required jobs in the attested result.                  |
| Pull request                    | HTTPS `url`, exact `checkedHead`, `findingsResolved: true`.                                                                                                                                   |
| Merge                           | `mergeCommit`, `findingsResolved: true`, plus `protection: true` for auto-merge or `queueRequired: false` and `postMergeChecks: true` for direct merge.                                       |

These are local attestations. Review the underlying artifacts and platform checks separately. A queued or skipped check
cannot satisfy a required gate.

## Supported transitions

- `verifying` to `reviewing` requires applicable local gates, documentation and applicable non-merge approvals.
- From `reviewing`, independent review allows `integrating` if external review is disabled. Otherwise go to
  `external-review`, then to `integrating` with the external result.
- From `integrating`, both PR modes go to `pr-open` with PR and CI evidence. Plain PR stops here. Direct merge goes to
  `merged` with CI, approval and merge evidence. CI gates use category `ci`.
- Auto-merge goes from `pr-open` to `merged` with approval and merge evidence. Both merge modes allow `merged` to
  `done`. Retain the candidate branch and checkout until verification finishes.

Later transitions recheck earlier requirements. Delivery requires the reviewed base to be an ancestor of the head. After
merge the merge report supplies the original base. The current local base tip must equal the recorded merge commit,
descend from the original base and have the candidate tree. Verify before further base changes. Planning, remediation
and abandonment remain manual.

Exit 0 means the proposed transition is ready. Exit 1 indicates blockers, including unsupported transitions. Exit 2
indicates invalid input or inspection failure. Inspect `findings` and each gate's `due`, `required` for this transition
and `result`. The command never updates the ledger, executes configured commands, contacts a remote, opens a PR or
approves a merge. Both `completion` and `authorized` remain false.

## Principal contributions

Assign the worker report explicitly, for example `"paths": ["apps/web", "docs/sessions/web.md"]` for task `web`. Before
review the principal can add `"principalPaths": ["docs/STATUS.md", "REPO_GRAPH.md"]` to the coordination ledger for
files included during consolidation. Only the exact configured status, map or roadmap path is valid. The ledger stays
outside this list. These paths belong to the principal and confer no worker authority. Inspect the worker diff before
adding shared edits. Git alone cannot attest authorship. The scope is bound into candidate policy and the complete diff
still determines applicable gates. Regenerate evidence after scope changes.

## Worktree cleanup

Run from the framework checkout against the coordination root. At startup the principal brief includes local counts when
a ledger and Git checkout exist. Use the full inventory before resuming and after integration. The default is read-only.
Keep the principal as the sole ledger writer and stop workers using the checkout before removal.

```sh
bun run cli worktrees --root ../project --dry-run
# With permission to query GitHub, inspect closed PRs on the same origin and base.
bun run cli worktrees --root ../project --remote
# Only with cleanup authority, use one reviewed token and the same remote setting.
bun run cli worktrees --root ../project --remote --remove "$TOKEN"
```

For local removal omit `--remote` from both calls. Refresh the plan after each removal. The CLI binds the token to one
checkout, head, branch, owner task, ledger, configuration, local base tip and merge proof. It rechecks the plan before
calling Git without force. A token records the chosen plan and grants no authority.

- A finished task needs a candidate reachable from the configured local base. Direct squash and rebase use the recorded
  passing merge report, its artifact, the matching tree and a merge commit reachable from that base.
- For plain `pr` at `pr-open`, use `--remote`. The CLI uses `gh api` against github.com for up to 100 closed PRs
  matching origin, branch and base. It requires one merged PR with that exact head and repository. This also covers
  rewritten history for completed PR tasks. Forks, unsupported origins and unavailable proof stay unresolved. Observing
  an external merge records a cleanup receipt only. The delivery stage stays at `pr-open`. Reconcile completion
  separately under project policy before releasing dependent work. Auto-merge and direct merge still require
  verification through `done` before cleanup.
- Review each `keep` reason. Main, coordination, locked, detached, unassigned, shared, active and changed checkouts stay
  in place. Ignored files, including dependencies and secrets, block removal. Resolve them manually. No branch deletion,
  force, fetch or global prune is performed. Without a configured ledger only inventory is available.

Removal records `cleanup` on the task and retains the original assignment. Git and the ledger cannot be updated in one
transaction. If interrupted, the next inventory reports a blocking journal in the common Git directory. Stop all
writers, compare its task, head and path to the ledger and `git worktree list --porcelain`. If removal completed, verify
the branch still holds the head, reconcile the receipt and stage manually, and preserve concurrent ledger edits. If the
checkout is intact, leave the ledger unchanged. Investigate partial removal before proceeding. Archive the journal
outside that path only after reconciliation, then run a fresh dry run.

## Feature specifications

Add an optional `features` array next to `tasks` in the coordination ledger. For example, a project with a bound
`project/synthetic` test gate can use this entry:

```json
{
  "id": "rename",
  "need": "Consumers need the new entry point",
  "scope": "Replace old with new",
  "exclusions": "No packaging changes",
  "edgeCases": "Existing old file",
  "compatibility": "Old path removed",
  "rollback": "Revert the rename",
  "assumptions": ["No parallel readers"],
  "decisions": [{ "question": "Keep an alias?", "owner": "maintainer" }],
  "criteria": [
    { "id": "add", "requirement": "new contains new", "gate": "project/synthetic" },
    { "id": "remove", "requirement": "old is absent", "gate": "project/synthetic" }
  ]
}
```

1. Record confirmed scope and requirements separately from assumptions. Explain why compatibility or rollback is
   inapplicable when necessary. Use at most 400 characters per description, 12 assumptions, 12 open decisions and 24
   criteria. Split larger features into independently verifiable slices.
2. On each contributing task set `"feature": "rename"` and use criterion IDs for `acceptance`, for example
   `["add", "remove"]`. Tasks without a feature keep free-text acceptance. A criterion may be assigned to several tasks.
   Abandoned tasks do not count.
3. Before implementation run `bun run cli doctor --root ../project` for the whole ledger and
   `bun run cli context --root ../project --task t --role worker --affected new` for this task. All roles receive the
   linked specification. Resolve each open question with the named owner, record the answer in the specification and
   project decision history, then remove the open question. Do not start with unresolved decisions, missing assignments
   or invalid references. A task-specific check scopes specification findings to its own feature.
4. Choose one applicable, bound technical gate per criterion using its full scoped key. A procedure can provide the
   binding. Approval, review, documentation, delivery and CI categories cannot substitute for technical evidence.
   Include `"criteria": ["add", "remove"]` in both the test report and independent review report if each covered both.
   Describe actual observations in the supporting artifacts. All existing gates still apply.
5. Inspect `verify` output under `coverage`. Each assigned criterion needs a candidate-matched technical PASS before
   entering review and independent PASS when that review is due. An omitted ID yields `UNCOVERED` even on a passing
   report. `UNASSIGNED` blocks the feature. `OTHER-TASK` identifies work to verify in its own checkout. Collect results
   for every contributing task before claiming feature completion. A single transition establishes only task readiness.

The entire linked specification contributes to the candidate policy digest. After any edit, including resolving a
decision, regenerate the identity and refresh all reports for linked tasks. Unrelated features do not enter that digest.
The verifier checks recorded claims and artifact hashes. It cannot establish that a test actually exercises its declared
requirement.

## Repeat reviews

`reviewFocus` defaults to `full`. A clean, integrated descendant with the same Git tree, base, policy and file identity
can focus the repeat investigation on history and head-bound checks when the previous independent PASS still validates
against its original head and covers assigned criteria. Changes in file modes also change the tree. Check the complete
diff independently and widen the investigation whenever impact is uncertain. The previous report remains STALE. Every
head requires fresh evidence.
