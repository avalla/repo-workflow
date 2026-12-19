# M10 local verification

Baseline `de22808` plus the [roadmap extension](2026-12-19-roadmap.md). The [verification guide](../VERIFY.md) defines
the supported delivery transitions. Read-only inspection uses the selected checkout and the coordination ledger. It
reuses gate composition, doctor diagnostics and ledger invariants for the current and projected states.

## Acceptance and review

The temporary Git fixtures in [verify.test.ts](../../tests/verify.test.ts) exercise additions, deletions, changed
content, staged and untracked files, empty commits, replacement bases, changed acceptance criteria, missing or
conflicting evidence, owner approval, review order, CI states and all delivery modes. CLI checks cover JSON and exit
codes 0, 1 and 2, unchanged ledger bytes and a configured command that would leave a marker if executed.

Independent review by `/root/m10review` identified four cases. The revised checks bind the post-merge tip and tree to
the merge receipt while preserving the original base, distinguish external and independent reviewers, check the reported
worktree and branch, and preserve explicit merge approval requirements even in plain PR mode.

Reproduce with `bun run check`, `bun run cli roadmap --root .`, Prettier 3 checks on changed Markdown and
`git diff --check`. Roadmap scope is 56 of 80 items, 7 of 15 milestones.

## Limits

Local synthetic evidence only. No native agent qualification, external approval, remote check, publication or merge was
performed for this milestone. The verifier evaluates records, without authenticating their authors or refreshing remote
state. The M9 protected auto-merge and token targets remain open.
