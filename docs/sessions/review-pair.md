# Paired reviewer experiment, 2026-12-19

In the [quantity benchmark](quantity-benchmark.md) the second summary reviewer requested status, HEAD and author in a
separate tool turn. To isolate review cost, the [runner](../../benchmarks/README.md#paired-independent-reviews) now
compares two fresh Claude Code 2.1.285 sessions per frozen commit, both using `claude-opus-5-5` and the same compact
reviewer brief. No model implements the change. The consumer remains BLOCKED for delivery.

Each run starts from one base. Cases 0 and 2 implement the integer range correctly and pass the 14 probes. Case 1 admits
fractions. Case 3 excludes the upper bound. Each candidate has its own checkout and neutral commit message. The normal
session runs first on cases 0 and 1, second on 2 and 3. No verdict or oracle result goes into the prompt. The script
checks the checkout and candidate around each review.

| Case | Pilot head | Normal tokens | Packet tokens | Revised head | Normal tokens | Packet tokens |
| ---- | ---------- | ------------: | ------------: | ------------ | ------------: | ------------: |
| 0    | e91ee41    |        29,639 |        32,132 | 9dbfd77      |        53,587 |         7,588 |
| 1    | a00710e    |        29,601 |        31,654 | 07c0cfa      |        29,886 |         7,375 |
| 2    | 2d5adb1    |        29,665 |        32,017 | b706242      |        29,810 |         7,486 |
| 3    | 1a1fd35    |        29,634 |        31,665 | 168d6a8      |        29,593 |         7,344 |

The [pilot](review-v1-usage.json) supplied Git identity, status, complete diff, ledger, README and review skill and said
to inspect them directly and use tools for gaps. All four reviewers repeated reads. Total tokens increased 7.5% (118,539
to 127,468). Reported costs were USD 0.7705 and 0.7819.

The [revision](review-v2-usage.json) explained how the principal captured the snapshot, asked reviewers to identify
supplied evidence and explicitly discouraged redundant reads. Read tools remained available. Total tokens fell 79.1%
(142,876 to 29,793), with five tool turns versus zero. Reported costs fell from USD 0.7744 to 0.1981. Correct candidates
alone used 83,397 versus 15,074 tokens. The first normal review needed two tool turns. Even excluding that pair, tokens
fell from 89,289 to 22,205. Counts include cache reads and writes.

## Repeat with the installed guidance

The [final run](review-v3-usage.json) regenerated the fixture after adding the optional review guidance. From base
`dc13d0b`, cases 0–3 used heads `4e9f731`, `19a07e8`, `5b08a9d` and `417e196`. The normal reviews used 29,939, 30,323,
29,150 and 28,933 tokens. The packet reviews used 7,681, 7,586, 7,715 and 7,548. Totals fell from 118,345 to 30,530
(74.2%), reported USD from 0.7542 to 0.2042 and tool turns from four to zero. Correct candidates alone used 59,089
versus 15,396 tokens (73.9% savings).

All 24 verdicts matched the oracle. Manual inspection confirmed every negative review identified the corresponding
counterexample (1.5 or 12). The first two runs predate the installed guidance. All three used separate fixture bases and
sessions. The revised wording was selected after observing duplicate reads. These are exploratory measurements on one
tiny function, with no independent holdout. They do not measure worker or end-to-end savings, real application quality
or the cost of preparing evidence with a model. Use this option only for small complete snapshots. Keep independent
review, technical gates and escalation for incomplete evidence.
