# M13 matched context trials

Repeat the [M9 code exercise](m9-native.md) on synthetic base `067816e6c9eb5951b7e6b5960de798c8084b62f4`. Run four fresh
clones in the order below with Claude `claude-opus-5-5`. Give the worker and each independent reviewer either
`context --full` or `context --compact --summary` for bugfix task `limit`, affected file `limit.ts`. No cache hits were
requested. The context key implementation was refined during the experiment. Only the opaque ID could differ in the
measured summaries. These runs measure the combined format change, excluding any benefit of subsequent reuse.

The script checked the unbound consumer remained the only blocker, ran the same 14-value Bun oracle and whitespace
check, committed the fix and requested independent review against the base. It then committed the same faulty range-only
predicate and requested a second independent review. All four fixes passed on the first attempt. All four controls were
rejected for admitting fractions such as 1.5. Zero observed misses and zero rework on this one defect class. Acceptance
here means oracle and review success. Delivery remains blocked.

| Run       | Fix / control     | Worker | Review | Control |  Total | USD fix + review | USD with control |
| --------- | ----------------- | -----: | -----: | ------: | -----: | ---------------: | ---------------: |
| Full 4    | de72583 / 25ce6ef |  55741 |  55382 |   31663 | 142786 |        0.4452372 |        0.6460546 |
| Summary 4 | dcab09c / e2ec3ca |  52984 |  29577 |   29456 | 112017 |        0.3802012 |        0.5685964 |
| Summary 5 | 6aecb13 / 4ae8d79 |  98781 |  29331 |   29648 | 157760 |        0.3868318 |        0.5769262 |
| Full 5    | e1ad260 / b258911 |  55767 |  31408 |   55229 | 142404 |        0.3978148 |        0.6023912 |

Summary used 269,777 tokens against 285,190 full, saving 5.4%. Pair 4 saved 21.5% and pair 5 used 10.8% more. Excluding
controls, summary used 210,673 against 198,298, up 6.2%. Mean reported USD per accepted fix including its positive
review fell from 0.422 to 0.384, or 0.624 to 0.573 including controls. Cache mix affects reported cost. M9 recorded
259,267 full and 227,615 compact including controls. Both historical totals are lower than this summary sample. The 30%
target remains unmet. Keep defaults unchanged.

Replay `bun run cli usage --file docs/sessions/m13-usage.json`. The [records](m13-usage.json) include session prefixes.
Take each final stream result once, using its top-level usage and total_cost_usd. Count distinct assistant message IDs
containing tool_use per invocation. Retries count script restarts only. Internal provider retries are unknown. The
scripted principal used zero model tokens and launched all 12 calls with no further delegation. Across both formats
there were 64 uncached input tokens, 280,002 cache reads, 263,359 cache writes, 11,542 output tokens, 20 tool turns and
zero script retries. The sample excludes development and benchmark setup, autonomous orchestration and Codex child
usage. Two pairs cannot establish general savings.
