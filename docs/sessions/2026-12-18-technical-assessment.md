# Technical assessment and context costs

Reviewed `25886a66ab30019ba474a7af9345f0eac9396196` on 2026-12-18 at 18:56 UTC with Bun 1.4.0. Scope covers local
composition, rendering, CLI diagnostics, installation plans and orchestration contracts. All reproductions used
disposable directories. No source project was adopted. This investigation changes only the report and status.

## Findings in priority order

- **TA1 · High · policy consistency · high confidence.** Install the library-cli fixture, then change only
  `review.external` to required with provider `codex`. With `--affected src/main.ts`, doctor reports the required gate
  while AGENTS.md still says external review is disabled. Exit 0, empty findings. The local files still match the old
  lock. `src/cli.tsx:35-40` checks that comparison alone, while `src/render.ts:35-36` generates instructions from the
  current policy. An agent following installed instructions can skip a required review. Compare the freshly derived
  managed block and public effective policy against installed baselines, sharing the renderer's projection. Report a
  blocking update requirement separately from local edits. Test before and after a reviewed update, preserving custom
  text outside the block.
- **TA2 · Medium · diagnostic contract · high confidence.** Even before the TA1 edit, the same feature request returns
  exit 0 and empty findings with required, applicable `component:main/consumer` BLOCKED. The packaging gate is also
  BLOCKED but inapplicable. `src/compose.ts:156-159` reports binding availability, while `src/cli.tsx:32-34,98` only
  promotes unknown applicability to a gate finding. Completion remains false. A consumer reading only findings misses
  the actionable blocker. Add a finding for required, applicable unbound gates and document the resulting exit status.
  Test true, false and unknown applicability separately and keep inspect informational.
- **TA3 · Medium · orchestration · high confidence.** In a valid two-task ledger with disjoint paths and branches, leave
  A planned and make B depend on A. Calling ledgerFindings with B implementing produces
  `task-dependency-not-integrated:b:a`. Changing only B to integrating returns no findings. The dependency check in
  `src/diagnostics.ts:114-120` uses WRITING, which excludes integration. A resumed or manually edited ledger can thus
  conceal an unmet prerequisite at integration time. Include integration in that check, keep worker counts separate, and
  test both pending and merged prerequisites alongside `tests/delivery.test.ts:136`. The CLI itself performs no merge.

## Token measurements

Copy each project JSON from `tests/fixtures/projects` to an empty directory as `.repo-workflow.json`. Capture stdout of
`bun src/cli.tsx inspect --root DIR --task feature --affected src/main.ts` (use `apps/web/src/main.ts` for mixed) and
`bun src/cli.tsx plan --root DIR` before installation. Count with tiktoken o200k_base. Compact columns use Python JSON
serialization with UTF-8 characters preserved and no whitespace between fields. Plan counts vary with absolute paths.

| Fixture        | Inspect | Compact inspect | Install plan | Compact plan without diff |
| -------------- | ------: | --------------: | -----------: | ------------------------: |
| library-cli    |    1944 |            1191 |        60091 |                     30474 |
| mixed-monorepo |    5500 |            3458 |       102915 |                     51362 |
| unreal         |    1978 |            1219 |        62211 |                     31504 |
| web            |    2077 |            1307 |        62246 |                     31584 |

- **TA4 · Medium · recurring output · high confidence.** `src/cli.tsx:12-15,97` emits indented JSON with all scoped
  rules and provenance. Start with opt-in compact output for inspect and doctor at the CLI boundary. Assert decoded
  equality and identical exit codes. Leave canonical serialization in `src/io.ts:20` untouched. Inspect savings were
  37–39%. Mixed rules alone cost 2177 compact tokens. For a later scoped view, retain global constraints, unknown
  applicability, all blockers and references to origins. Test parity against the full report before adoption.
- **TA5 · Medium · occasional output · high confidence.** `src/lifecycle.ts:54-56,80-90` repeats before and after in a
  whole-file diff and stores generated bases in the lock. All four plans' diffs were reconstructed exactly from path,
  before and content. The last column omits only that derived field after compaction and retains the lock. Keep the
  original plan on disk for apply. Offer a separate read-only view with a manifest, conflicts, diagnostics and per-file
  drill-down. Preserve full review of changes and lock integrity. Test reconstruction, stale plans and rejection of
  summaries as apply input. Existing [usage guidance](../USAGE.md) already redirects plans to disk.

The mixed installation's entry, policy, routes, index, initial status, map and deliver-slice total 1922 tokens summed
individually. The full effective JSON alone costs 7005. Keep on-demand loading and bounded worker briefs. Preserve
independent reviewer context and rerun affected checks. These are output sizes if loaded in full. Session savings depend
on actual reads, tool compression, cache hits, retries and model choice. No native session telemetry was used.

## Verification boundaries

The review follows [ADR 0002](../adr/0002-monotonic-gates-and-evidence.md) and
[ADR 0006](../adr/0006-configurable-delivery-integration.md). No runtime interfaces, modules, decisions, roadmap scope
or completion claims changed. Existing usage, map, README and roadmap remain applicable. Dependency advisories and
freshness are UNKNOWN. Native agents, remote CI, independent review and deployment were not run.
