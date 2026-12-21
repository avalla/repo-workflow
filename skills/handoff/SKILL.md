---
name: handoff
description:
  Persist resumable state, including in-flight orchestration, so a fresh session continues without chat history.
---

# handoff

Workers hand off in their task report only. The principal follows update-docs under docs-lock for shared edits. Persist
in the owning report and, for the principal, status: objective, candidate identity, checks with actual states,
environment gaps, blockers and at most three next actions. Link details instead of copying them.

In orchestrated mode the principal also keeps the task ledger current: every task's stage, owner, branch, worktree,
candidate, review iterations, pending reviews and blocker. Record which worker contexts ended and which tasks have
unintegrated work. The next session reconciles the ledger with actual branches, worktrees and PR states before resuming.

Run update-docs before handoff. A fresh session must recover the actual result and next action from files alone, without
coordinator-seeded markers. Load applicable core policy and profile extensions on demand. No provider or harness is
required.
