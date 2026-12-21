# M17 documentation coordination

Baseline `8d7e28e`. See the [operator guide](../USAGE.md#coordinate-shared-documents). The principal consolidates one
report at a time before freezing the reviewed candidate. Map changes stay in the structural PR. Workers can still update
documentation owned by their modules. No gate or approval is waived.

## Local qualification

- `bun test --timeout 120000 tests/worktrees.test.ts` creates three branches from one base, commits separate reports and
  integrates them in sequence. The fixture retains every report and the original status entry. It also checks contention
  across linked worktrees, stale base refs, changed files and index, recovery, obsolete tokens and exclusion of worktree
  removal during documentation writes.
- `bun test --timeout 120000 tests/views.test.ts -t "role briefs retain"` checks worker restrictions, including case
  aliases, an inferred report colliding with status and a second task claiming another worker's report.
- Review identified the two report collisions. The worker context checks both. Ledger validation also checks active
  report ownership. Principal and reviewer views remain available for consolidation.

## Boundaries

The CLI coordinates cooperating sessions. It does not write or merge prose, intercept arbitrary editor writes, or
establish authority. A successful pre-write check covers one checkout. Use a single agreed coordination checkout.
Independent clones must verify the live target and reconcile again before integration. No remote qualification or token
savings claim. The optional task field `principalPaths` binds shared edits to the reviewed candidate without widening
worker ownership. Existing ledgers remain valid.
