# M5 application pilot follow-up, 2026-12-19

After the [local pilot](archive/m5-application-pilot.md), the owner authorized an isolated Agile Factory Next branch,
PR, hosted Codex review and CI after review. No installation into the original checkout, merge or deployment.

[PR 343](https://github.com/avalla/agile-factory-next/pull/343) from `pilot/m5-recheck` targets main at
`46b8c2b431a0fbe203603fa3cee4a8c85e5698b4`. Under ADR-0007 a normalized return route must stay on the same origin after
serialization. Three normalization cases failed before the patch (9/12 passed). The guard rejects normalized network
paths while preserving the trusted fallback and valid local queries and fragments (12/12 passed).

## Checks and interventions

- Independent local review passed code `9e472cfd3fe6a45d9d657396b20e27adc591aba4` and the agent-written branch status
  and session report at `7685370e9dcf30ef7a4c50fc61b327d293d319d0`. No findings or structural changes. The reviewer
  inspected logs without rerunning tests.
- Local fast checks passed on both commits, including formatting, lint, typechecking and 3,208 tests. Supabase CLI 3.6.0
  produced a generated types mismatch. With pinned CLI 2.120.0, schema, queue, RBAC, types and 10,953 pgTAP assertions
  across 80 files passed on the disposable stack.
- The first browser run failed in the setup wizard (289 passed, one flaky, one failed, three skipped). The full
  Playwright and axe rerun on unchanged code passed with 291 first-pass results and three flaky tests (orders, setup
  wizard and public simulator). No exclusions added. This does not establish browser stability.
- Hosted Codex review on the draft reported zero findings on `7685370e`. Only then was the PR marked ready for
  [GitHub CI](https://github.com/avalla/agile-factory-next/actions/runs/50512871189).
- CI passed on the reviewed head (3,208 tests, 10,953 database checks, four ML tests and 292 browser passes plus two
  flaky results in setup wizard and public simulator). The fork guard was inapplicable.

## Fresh handoff

A new Claude Code session at documentation commit `f8e39102` received only a request to recover recent branch work,
outcome, evidence, limitations and next action from local documentation. No file names, branch, expected outcome or
markers were supplied. It cited the target STATUS and `docs/sessions/2026-12-19-1715-safe-next.md`, recovered the fix,
reviewed head, retries and owner review pending on PR 343. It reported consulting the local diff as well. It did not
independently verify CI. This demonstrates one unseeded recovery with local repository context.

The receiver flagged the stale open PR list and incomplete browser risk summary. Documentation commit `3e4f6281` links
the live list and records the observed retries. Both commits after hosted CI change only documentation. The target
requires local fast checks for these updates. The PR stays open for its owner.

Local fast checks passed on both documentation commits. GitHub evaluated the cumulative PR diff and ran
[CI again](https://github.com/avalla/agile-factory-next/actions/runs/50515585578) on
`3e4f62810bc2aa22399827d3e8ef8022d7222a70`. All applicable jobs passed. The browser suite recorded 293 passes and one
flaky setup item wizard test. No further code changes or review requests.
