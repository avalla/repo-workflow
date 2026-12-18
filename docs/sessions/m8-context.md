# M8 local implementation

Base `25886a66ab30019ba474a7af9345f0eac9396196`. Scope follows the
[technical assessment](2026-12-18-technical-assessment.md) and [roadmap](../../ROADMAP.md). The candidate includes the
local CLI, tests, orchestration instructions, usage and repository memory. No schema, lock or application format change
is required. The source package remains the existing logical module with its [README](../../README.md). No project
adoption, remote CI, PR, merge or deployment was performed.

## Local measurements

Bun 1.4.0, 2026-12-18 UTC. Run `bun tests/token-benchmark.ts` with o200k_base as described in
[fixture documentation](../../tests/fixtures/README.md).

| Fixture        | Inspect | Compact |   Plan | Compact manifest |
| -------------- | ------: | ------: | -----: | ---------------: |
| library-cli    |    1944 |    1194 |  60219 |             1919 |
| web            |    2077 |    1313 |  62376 |             1916 |
| unreal         |    1978 |    1224 |  62340 |             1924 |
| mixed-monorepo |    5500 |    3485 | 103041 |             2269 |

Inspect comparisons preserve decoded JSON. Plan sizes vary with paths and hashes. The manifest is an index. Reading the
full changes remains required. M9 will compare matched tasks on the same base, model and harness, counting all agents,
cached and uncached input, output, retries and review iterations. Record failed runs, acceptance results and escaped
regressions alongside cost per completed task. Keep review requirements unchanged. No native session saving is claimed.

## Review follow-up

[Independent review](m8-review.md) identified M8-R1. Role briefs now choose the first procedure for the task kind, and
both worker adapters follow the route. Research has no implementation skill. The regression test exercises all five
kinds. The generated single-agent entry now limits deliver-slice guidance to features. Existing installations with the
prior text will report an entry policy update until a reviewed update is applied.

## Validation

2026-12-18 19:10 UTC. Local candidate manifest SHA-256
`34630e1825cfe7ecacb7854d5d6433d6ff9bc180bcfcfa233cd72921c0966133`, with file hashes in the round 2 report.
`bun run check` passed type checking and 54 tests with 3419 assertions. Independent re-review passed after M8-R1. The
benchmark passed both size thresholds on all four fixtures. Roadmap, status and this evidence were refreshed after the
implementation review. The M8 checklist records local acceptance only. Publication and M9 remain open.
