# M12 specification handoff

The [worked example](../VERIFY.md#feature-specifications) uses a local two-file change on top of the M11 working tree.
Run `bun test tests/verify.test.ts -t "feature specification"` to recreate both temporary repositories, commits, ledger
and reports.

1. Task `t` replaces `old` with `new`. The maintainer must decide whether to retain an alias. The worker sees the open
   question and a separate assumption about parallel readers. The missing assignment for `remove` blocks work.
2. The simulated maintainer accepts removal. A planned second task can take `remove`. Abandoning it leaves the criterion
   unassigned until the principal moves it to `t`. Independent review M12-R1 identified this edge case. The regression
   also checks that retired IDs on abandoned tasks do not block reassignment.
3. A passing technical report covering only `add` cannot advance to review. After both checks are recorded, an
   independent report covering only `remove` cannot advance to integration. Complete evidence permits the transition.
4. The principal strengthens the first requirement to exactly three bytes without changing the commit. Both old reports
   become stale. Fresh technical and review records, documentation evidence, simulated CI and an exact-head PR receipt
   allow the proposed `pr-open` transition. An independent review cannot double as the technical gate.

The exercise checks the local contract with synthetic reports and a simulated PR. No agent, remote CI, publication or
merge is required. Verification is per task. The principal still needs to collect results for every related task. The
roadmap records 65/80 items and 9/15 milestones.
