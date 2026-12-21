---
name: orchestrate-delivery
description: Coordinate isolated workers, review and serial integration.
---

# orchestrate-delivery

Read execution, delivery, status, roadmap and ledger. In single-agent mode follow the task route. The principal owns
scope, ledger, integration, evidence and handoff. The CLI launches no agents.

1. Plan: split work into ledger tasks with kind, acceptance criteria, owned paths, dependencies and applicable gates.
   Active tasks must not own overlapping paths; serialize shared resources and dependent work. Persist the plan and
   obtain owner plan approval before fan-out; record it and move tasks to `approved`.
2. Isolate: give each writing task one worktree and branch from the current base, named `<kind>/<task-id>`, outside
   other worktrees. Record branch and worktree in the ledger. Never let two workers write the same checkout.
3. Fan out at most maxParallel writing tasks whose dependencies are `merged` or `done`. Brief each worker with its task,
   owned paths, relevant contracts and gates only. Use `context --role worker --task <id> --compact`. Repeat
   `--affected` for all changed paths once known. Workers run authorized checks, update owned docs and their task report
   only (update-docs). No push or merge. Lock shared writes per update-docs.
4. Verify: inspect each actual diff and evidence against its acceptance criteria; a completion message is not proof.
   Consolidate per update-docs before freezing the candidate for review.
5. Review: use a separate `--role reviewer` brief with frozen diff, base and affected paths. For small changes see
   review-change snapshots. Obtain review-change from a context that authored neither the task nor its integration. Then
   run external-review when configured. Findings move the task to `fixing`; the worker fixes, the principal re-verifies
   and reviewers re-review affected behavior. Count iterations; at maxReviewIterations stop, mark `blocked` with the
   unresolved findings and escalate to the owner.
6. Integrate with integrate-delivery once its start criteria hold; it produces the delivery gates. Afterwards record
   status, roadmap and ledger.

Ledger stages: planned → approved → implementing → verifying → reviewing → external-review → fixing → integrating →
pr-open → merged → done. Record transitions and reasons for blocked or abandoned tasks. At startup run `worktrees` from
coordination. Reconcile branches, ledger and PRs before resuming. Never restart an existing candidate. Follow
integrate-delivery for cleanup. Preserve unmerged work.

Never weaken gates, infer merge or deployment authority, or mark missing capabilities PASS. If agent tooling is
unavailable, record the blocker and ask for a mode decision; do not silently downgrade to single-agent. Load applicable
core policy and profile extensions on demand. No provider or harness is required.
