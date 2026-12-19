# Quantity validation benchmark, 2026-12-19

The [rerun script](../../benchmarks/README.md) was added after measurement. Offline rehearsal passed and replay of the
12 original streams recovered every published usage record. The packaged live path has not been separately rerun.

Repeat the [M13 protocol](m13-context.md) with CLI snapshot `24ebb07`, Claude Code 2.1.285 and `claude-opus-5-5`. Four
fresh clones of `067816e6c9eb5951b7e6b5960de798c8084b62f4` use the same README and one TypeScript function. Compare full
context with compact summary in the order shown. No explicit context reuse. Each trial has a worker, an independent
review and a separate control review. The script handles commits, whitespace checks and tests. The unbound consumer gate
still blocks delivery.

Accept exactly integers from 1 through 12 inclusive. Test both infinities, NaN, -1, 0, 0.1, 1, 1.5, 2, 11, 11.9, 12,
12.1 and 13. All four fixes passed all 14 cases and review on the first attempt. All four control reviewers rejected a
faulty range-only predicate for accepting fractions. This sample covers one defect class and cannot establish general
quality equivalence.

| Run       | Fix / control     | Worker | Review | Control |  Total | USD fix + review | USD with control |
| --------- | ----------------- | -----: | -----: | ------: | -----: | ---------------: | ---------------: |
| Full 1    | 3a493b6 / dccbe64 |  55675 |  30495 |   31198 | 117368 |         0.429034 |        0.6240122 |
| Summary 1 | 651731f / 901ce2f |  53080 |  28814 |   29373 | 111267 |        0.3751418 |         0.561379 |
| Summary 2 | d392292 / 05fa4fd |  52859 |  53553 |   29421 | 135833 |        0.3894868 |        0.5766516 |
| Full 2    | 47502f1 / 4fc01cd |  55531 |  31413 |   30987 | 117931 |         0.395755 |        0.5879862 |

Fix plus review used 173,114 tokens full and 188,306 summary (+8.8%). Mean reported USD per accepted fix fell from
0.4124 to 0.3823 (−7.3%). Including controls the totals were 235,299 and 247,100 (+5.0%), with mean USD 0.6060 and
0.5690. Cache reads and writes count toward processed tokens and have different prices. These costs are runtime
estimates. The second summary review used two tool turns and 53,553 tokens. The first used one and 28,814. The extra
review consumption outweighed the worker savings. Keep review and defaults unchanged. The 30% savings target remains
unmet.

Replay accounting with `bun run cli usage --file docs/sessions/quantity-usage.json`. The
[exclusive records](quantity-usage.json) cover 482,399 tokens, 17 tool turns and zero script retries. The deterministic
principal uses no model. Provider-internal retries and surrounding orchestration are outside the measure.
