# Current status

Roadmap: see [roadmap](../ROADMAP.md); `bun run cli roadmap --root .` recomputes it. All 17 milestones are complete for
their declared scope.

[M17](sessions/m17-docs.md) reserves shared documents for the principal. Worker briefs identify protected paths and one
task report. Use the [coordination procedure](USAGE.md#coordinate-shared-documents) before shared writes. Linked
worktrees were tested locally. Separate clones still require remote base verification.

[M16](sessions/m16-worktrees.md) adds local worktree inventory and explicit, token-bound cleanup. Three local
installations received the updated skills from `8d7e28e`. Their dry runs retained all checkouts. See
[inventory results and next steps](USAGE.md#inspect-worktrees-after-a-merge). Live GitHub reconciliation remains
unverified.

The [paired review experiment](sessions/review-pair.md) reduced reviewer tokens by 74.2% in the final run across four
small synthetic cases with all verdicts correct. Whole-delivery savings remain unverified.

## JavaScript, TypeScript and React

[TypeScript and React](../profiles/README.md#typescript-and-react) are separate opt-in profiles with local guides.

The [optional component profile](../profiles/README.md#javascript-and-typescript) adds a short selection of Airbnb
guidance. See [local verification](sessions/javascript-profile.md). Existing projects and presets retain their policies.

## M15

[Matched regression evidence](sessions/m15-improvement.md) retained both historical reproductions and excluded six
synthetic false positives. The investigation procedure now records matching test identities and failure symptoms.
Delivery metrics still need a prospective cohort.

## M14

[Local qualification](sessions/m14-qualification.md) covers historical Agile Factory Next and Ledgerly slices, isolated
PostgreSQL recovery and a browser component check. No source adoption or delivery. Whole-session costs remain unknown.

## M13

[Context reuse and accounting](sessions/m13-context.md) are opt-in. Two paired trials saved 5.4% including controls and
used 6.2% more tokens without controls. Keep the default brief and all review gates unchanged.

## M12

[Feature specifications](VERIFY.md#feature-specifications) connect tasks to acceptance criteria, technical evidence and
independent review. The [local handoff exercise](sessions/m12-specification.md) covers a revised requirement, abandoned
work and missing coverage.

## M11

[Adaptive routing](sessions/m11-routing.md) is opt-in. The highest applicable risk guides context, delegation and
review. Gate checks remain independent of the level.

## M10

[Local verification](VERIFY.md) checks the candidate, scoped evidence and proposed delivery stage without changing the
ledger or running project commands. [M10 evidence](sessions/m10-verification.md) covers all three delivery modes and the
limits of local attestations. Remote qualification remains in M9.

## M8 and M9

[M8 local evidence](sessions/m8-context.md) covers diagnostics, role briefs, read-only plans and fixture benchmarks. All
54 local tests passed and [independent re-review](sessions/m8-review.md) resolved M8-R1.
[M9 native evidence](sessions/m9-native.md) qualifies both generated roles for a local documentation task in Claude Code
and explicitly registered Codex agents. A fresh reviewer rejected a deliberately incorrect descendant. Across two Claude
pairs, compact used 4.5% more processed tokens overall. Two scripted Claude code pairs saved 12.2% including negative
controls. The 30% target was missed. Both heads of the private pilot PR passed review and CI. The separate authorized
public pilot rejected a stale head and merged the reviewed replacement under strict checks.

The [quantity benchmark](sessions/quantity-benchmark.md) passed all four positive reviews and caught all four controls.
Summary used 8.8% more tokens for fixes plus review. Keep defaults unchanged.

## Technical assessment

The [December review](sessions/2026-12-18-technical-assessment.md) measured CLI output and reproduced gaps in policy
drift detection, gate reporting and ledger checks at `25886a6`. M8 follows up on these findings.

## M7 — configurable agentic delivery

Merged into `main` via [PR #5](https://github.com/avalla/repo-workflow/pull/5) on 2026-11-27 (`e3d0ec1`, tree identical
to reviewed head `47c499a`): delivery integration modes (`pr`, `pr-auto-merge`, `direct-merge`) with owner merge
approval, parallel and review-iteration limits, optional Codex review, a validated task ledger, the reworked Ink wizard,
orchestration/integration/external-review/technical-assessment/ update-docs procedures, the handoff split, roadmap and
drift diagnostics, optional Claude Code subagents and Codex custom agents, retirement of the Python reference and
archived M1–M6 evidence. Decisions: [ADR 0006](adr/0006-configurable-delivery-integration.md),
[ADR 0007](adr/0007-retire-python-reference.md). Evidence, candidate, checks and reviews:
[M7 report](sessions/m7-agentic-delivery.md). Five review rounds (independent and Codex); the final independent review
passed and its findings were fixed and checked locally without a further round. A disposable pilot delivered two
parallel tasks through direct-merge; `pr` and `pr-auto-merge` were not exercised, so the pilot item remained open until
the M9 PR handoff. Native entry points were first exercised in M9.

README "How agents use the workflow" adds Mermaid diagrams (task flow, orchestrated sequence, ledger stages, integration
modes) derived from the existing procedures; documentation only, no behavior change. Not independently reviewed.

## Earlier milestones

Bun/TypeScript CLI and Ink wizard, strict composition, reviewed install/update/migrate/uninstall and journaled recovery
are implemented; configured commands are never executed by the CLI. Documentation-adoption pilots on full copies of
Agile Factory Next and Pizza Hit passed ([native pilots](sessions/archive/m3-native-pilots.md)); they do not certify
database, production, Unreal or hardware delivery. M4 procedures passed independent review
([review](sessions/archive/m4-independent-review.md)). M6 documentation/design and Supabase SaaS guidance passed
independent review ([M6](sessions/archive/documentation-design-independent-review.md),
[Supabase](sessions/archive/supabase-saas-review.md)). PRs #1–#4 were merged into `main` on 2026-11-12/13 (last merge
`7255f32`); no deployment was performed.

[Antigravity CLI](sessions/m2-antigravity.md) passed native discovery. The [M5 follow-up](sessions/m5-recheck.md) passed
independent and hosted review, CI and a fresh handoff. PR #343 remains open for its owner.

## Next

1. Collect the [M15 measures](sessions/m15-improvement.md) on future authorized deliveries.
2. Codex child usage remains unknown. Repeat paired trials across more defect classes before changing defaults.
3. Track browser flakiness on future authorized runs. No merge or deployment authorized.
