# M16 worktree lifecycle

Baseline `ac85ef6`. The [cleanup procedure](../VERIFY.md#worktree-cleanup) is separate from delivery verification.
Principal context reads local counts. An authorized principal can reconcile and remove one eligible worktree per plan.
The ledger keeps its stage, branch, candidate and evidence alongside the cleanup receipt.

## Verification

Run `bun test --timeout 120000 tests/worktrees.test.ts`. Temporary linked Git checkouts exercise fast-forward
integration, direct squash, stale tokens, branch retention, receipt persistence and a pending journal. Negative cases
cover active and shared assignments, locks, ignored and untracked data, nested Git metadata, changed index or files,
later commits, invalid artifacts and a merge reported in the wrong environment.

A local gh stand-in presents an unrelated merge SHA to exercise squash and rebase recognition. Closed without merge,
wrong base, foreign fork, stale head and disappearing proof all retain the checkout. The tests do not contact GitHub.

Review led to a filesystem walk independent of Git exclusions, shared verification of direct merge reports and a receipt
separate from delivery status. A cleanup receipt cannot satisfy a gate or release dependent work.

## Limits

The operator must serialize writers. Git removal and ledger replacement are separate operations. Interrupted cleanup
requires manual reconciliation. The local base branch must exist. Unowned legacy checkouts require manual review. The
original implementation tests used temporary projects only.

## Local rollout

Three local adoption branches received the orchestration and integration skills from `8d7e28e`. Each project records its
inventory in `docs/sessions/2026-12-21-m16-worktrees.md`. A repeat update found no changes or conflicts. All worktrees
were retained. GitHub reconciliation and removal on these projects remain untested.

The [usage guide](../USAGE.md#inspect-worktrees-after-a-merge) explains how to interpret the dry run. The
[adoption guide](../ADOPTION.md#orchestrated-delivery) covers existing installations. This documentation refresh changes
no CLI behavior, configuration, module boundaries or milestone scope.
