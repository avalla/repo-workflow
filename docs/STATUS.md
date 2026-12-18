# Current status

Roadmap: see [roadmap](../ROADMAP.md); `bun run cli roadmap --root .` recomputes it. M1, M3, M4, M6, M7 and M8 are
complete for their declared scope; M2 and M5 each keep one open item.

## M8 and M9

[M8 local evidence](sessions/m8-context.md) covers diagnostics, role briefs, read-only plans and fixture benchmarks. All
54 local tests passed and [independent re-review](sessions/m8-review.md) resolved M8-R1.
[M9 native evidence](sessions/m9-native.md) qualifies both generated roles for a local documentation task in Claude Code
and explicitly registered Codex agents. A fresh reviewer rejected a deliberately incorrect descendant. Across two Claude
pairs, compact used 4.5% more processed tokens overall. The 30% target remains unverified. Both heads of the private
pilot PR passed review and CI. GitHub plan restrictions block protected auto-merge.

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

Open from earlier scope: M2 native Antigravity qualification (absent locally; Claude has bounded evidence, see
[Claude qualification](sessions/archive/m2-claude-native.md)); M5 Agile Factory Next pilot, whose reviewed patch still
needs a target PR decision and PR/browser/accessibility gates ([pilot](sessions/archive/m5-application-pilot.md)).

## Next

1. Measure full M9 code sessions including child agents. Resume protected auto-merge on a private remote supporting
   required checks.
2. Present the reviewed AF Next patch for a target PR-publication decision; finish its required gates.
3. Complete native Antigravity qualification when available.
