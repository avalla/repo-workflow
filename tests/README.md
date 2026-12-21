# Contract tests

Run `bun test --timeout 120000 tests/worktrees.test.ts` for real temporary Git worktrees, local merge proofs, retention,
interruption, simulated GitHub replies and three parallel documentation branches. The lock tests exercise stale
snapshots, exclusion, recovery and protection of cleanup receipts. No personal worktrees or remote services are used.

Run `bun run check` from the repository root. See [fixture coverage](fixtures/README.md) for representative projects.
Run `bun test tests/verify.test.ts` for delivery verification. These tests create temporary local Git repositories with
synthetic evidence and delete them on teardown. No remote, account or running CI service is required.

Run `bun test tests/views.test.ts -t Airbnb` for component scope, unchanged gates and repeat updates. Run
`bun test tests/views.test.ts -t "React and TypeScript"` for independent guide installation and brief isolation.

Run `bun test --timeout 120000 tests/views.test.ts -t adaptive` to check optional routing, mixed and ambiguous scope,
policy drift and preservation of required gates in all role briefs.

Run `bun test tests/verify.test.ts -t "feature specification"` for the local specification-to-PR handoff. It uses
simulated evidence in temporary Git repositories.

Run `bun test --timeout 120000 tests/views.test.ts tests/verify.test.ts` for summary invalidation, usage accounting and
repeat review fallback. The [measured input](../docs/sessions/m13-usage.json) is replayable offline.

Run `bun test --timeout 120000 tests/improvement.test.ts tests/tool.test.ts -t M15` to replay the
[matched regression trial](../docs/sessions/m15-improvement.md) and check a managed procedure upgrade. The replay uses
reduced M14 records and synthetic counterexamples. It needs neither application checkout.
