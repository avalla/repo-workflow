# Roadmap

Progress: **65% — 80/124 checklist items complete; 15/26 milestones complete.** Items have equal weight; this measures
completed scope, not effort, time or delivery certification. Count only checked items below. Round
`100 × completed / total` to the nearest whole percent. Blocked or unverified items stay unchecked; update counts
whenever scope or evidence changes.

| Milestone                                          | Items | Progress | State                                        |
| -------------------------------------------------- | ----- | -------- | -------------------------------------------- |
| M1 — contracts and extracted content               | 5/5   | 100%     | Complete                                     |
| M2 — deterministic local tool                      | 5/5   | 100%     | Bounded native discovery verified            |
| M3 — safe updates and pilot adoption               | 9/9   | 100%     | Bounded documentation adoption complete      |
| M4 — assessment and review procedures              | 6/6   | 100%     | Installed procedures independently reviewed  |
| M5 — review follow-up and application pilot        | 3/3   | 100%     | Reviewed PR, CI and fresh handoff passed     |
| M6 — documentation and design requirements         | 2/2   | 100%     | Independently reviewed; PRs #2 and #4 merged |
| M7 — configurable agentic delivery                 | 16/16 | 100%     | PR pilot completed in M9                     |
| M8 — context efficiency and reliable orchestration | 6/6   | 100%     | Local scope verified                         |
| M9 — native qualification and delivery pilots      | 4/4   | 100%     | Protected auto-merge verified                |
| M10 — Deterministic Delivery Gates                 | 4/4   | 100%     | Local verification tested                    |
| M11 — Adaptive Workflow                            | 4/4   | 100%     | Local routing verified                       |
| M12 — Specification-Driven Development             | 4/4   | 100%     | Local specification handoff verified         |
| M13 — Context and Token Optimization               | 4/4   | 100%     | Measured, defaults unchanged                 |
| M14 — Real Project Qualification                   | 4/4   | 100%     | Bounded local replay complete                |
| M15 — Continuous Improvement                       | 4/4   | 100%     | Matched regression evidence                  |
| M16 — Gate consistency and checkout isolation      | 0/4   | 0%       | Planned (P1)                                 |
| M17 — Typed contracts and task transitions         | 0/4   | 0%       | Planned (P1)                                 |
| M18 — Atomic task claims and recovery              | 0/4   | 0%       | Planned (P1)                                 |
| M19 — Next action and session recovery             | 0/4   | 0%       | Planned (P1)                                 |
| M20 — Evidence provenance and collection           | 0/4   | 0%       | Planned (P1)                                 |
| M21 — Budgeted context bundles                     | 0/4   | 0%       | Planned (P2)                                 |
| M22 — Dependency-aware coordination                | 0/4   | 0%       | Planned (P2)                                 |
| M23 — Adoption presets and documentation           | 0/4   | 0%       | Planned (P2)                                 |
| M24 — Prospective delivery benchmark               | 0/4   | 0%       | Planned (P1)                                 |
| M25 — Optional local dashboard                     | 0/4   | 0%       | Planned (P3)                                 |
| M26 — Distribution and 1.0 readiness               | 0/4   | 0%       | Planned (P2)                                 |

M1–M15 retain their verified scope. M16–M26 track the follow-up review of
[6c49d9d](https://github.com/avalla/repo-workflow/commit/6c49d9d20259c5955b872a92a6df77f87814d200). Start with M16. Plan
M24 before trialing workflow changes so the baseline remains comparable. P1 covers correctness and measurement, P2
covers adoption and efficiency, and P3 is exploratory.

## Milestone 1 — contracts and extracted content

- [x] Define strict configuration and content schemas.
- [x] Define composition, compatibility, gates and ownership rules.
- [x] Extract a small source-verified core and author six modules/four presets.
- [x] Define core workflows, evidence and release/update contracts.
- [x] Add representative configurations, acceptance fixtures and local contract validation.

Evidence: [M1 report](docs/sessions/archive/m1-contracts.md). Declarative scenarios are not all executable; see
[coverage](tests/fixtures/README.md) for current behavior and explicit gaps.

## Milestone 2 — deterministic local tool

- [x] Implement inspect/doctor with selected content and honest missing-check diagnostics.
- [x] Test deterministic resolution, origins, scoping, compatibility and gate retention.
- [x] Implement reviewed install plans, stale/collision rejection and project-byte preservation.
- [x] Provide generic Markdown, Codex, Claude Code and Antigravity discovery contracts without executing configured
      commands.
- [x] Verify discovery in native Codex, Claude Code and Antigravity sessions.

Evidence: [M2 report](docs/sessions/archive/m2-local-tool.md). Filesystem contracts are verified; Codex startup and
explicit Claude routing were exercised. [Claude qualification](docs/sessions/archive/m2-claude-native.md) now observes
automatic entry loading and explicit canonical-skill reading; native skill registration is not claimed.
[Antigravity CLI](docs/sessions/m2-antigravity.md) passed entry, control and canonical skill checks. Claude uses the
documented canonical-path fallback; explicit skill reads must not be reported as native skill registration.

## Milestone 3 — safe updates and pilot adoption

- [x] Migrate to Bun/TypeScript and implement the Ink configuration wizard.
- [x] Implement three-way updates and compatible schema-v1 lock migration.
- [x] Implement removal/uninstall and journaled resume/rollback; verify every write boundary.
- [x] Document creation, adoption, maintenance, recovery and generated project guidelines.
- [x] Verify disposable instruction-snapshot coexistence and persisted memory for all three sources.
- [x] Complete an Agile Factory Next documentation pilot on a full disposable copy with verified bindings.
- [x] Complete a Pizza Hit documentation pilot on a full disposable copy with verified bindings.
- [x] Verify real resume/slice/review/handoff sessions; measure trace-visible output, entry sizes, context-loss
      incidents and conflicts.
- [x] Obtain independent review and applicable local checks for documentation pilots; record engine/hardware checks as
      inapplicable.

Evidence: [M3 tooling](docs/sessions/archive/m3-bun-ink.md),
[snapshot observations and reconciliation](docs/sessions/archive/m3-pilot-snapshots.md),
[tracked-source qualification](docs/sessions/archive/m3-tracked-copies.md), [usage](docs/USAGE.md). The
[native pilot report](docs/sessions/archive/m3-native-pilots.md) closes bounded documentation adoption. This is not
application delivery certification. Total harness startup context is not observable in these traces; measurements cover
trace-visible output and on-disk entry sizes. Antigravity was qualified separately in M2. AutoÉpoque adoption was
removed from active scope by the owner on 2026-11-12; Agile Factory Next is the current pattern source. Historical
AutoÉpoque extraction remains documented for provenance. Unavailable checks keep delivery gates incomplete.

## Milestone 4 — assessment and review procedures

- [x] Deliver installed security assessment and expanded independent review procedures with contract checks and
      independent review evidence.
- [x] Deliver release-readiness with contract checks and independent review evidence.
- [x] Deliver debug-investigation with contract checks and independent review evidence.
- [x] Deliver architecture-review with contract checks and independent review evidence.
- [x] Deliver software-versioning with contract checks and independent review evidence.

Implementation and validation: [assessment skills report](docs/sessions/archive/assessment-skills.md). Additional
procedures: [delivery skills report](docs/sessions/archive/delivery-skills.md).

- [x] Deliver documentation and PR gates plus selectable agent orchestration with contract checks and independent review
      evidence.

See [delivery workflow report](docs/sessions/archive/delivery-workflow.md). Independent review PASS:
[review report](docs/sessions/archive/m4-independent-review.md). Scope: installed procedures and local contracts; native
agent/application execution remains NOT RUN. PR: [#1](https://github.com/avalla/repo-workflow/pull/1); no merge or
deployment performed.

## Milestone 5 — review follow-up and application pilot

Added after the 2026-11-12 review of `bd05d9a566717b5bfec8eb71c74c0d0d38a38da8`. The lower overall percentage reflects
added scope; completed M1/M3/M4 evidence is unchanged. The first two items are implemented with local regression
evidence; independent review is recorded in the M5 report.

- [x] Reconcile acceptance-coverage documentation with completed bounded native pilots. Update tests/fixtures/README.md
      to distinguish automated fixture coverage, observed native handoffs and still-unverified application delivery;
      verify consistency with STATUS and the native pilot report.
- [x] Make missing affected-path scope explicit in inspect/doctor. Report omitted scope as unknown or incomplete rather
      than silently presenting scoped gates as inapplicable; document the chosen semantics and add regression coverage
      for omitted scope, matching paths and genuinely unrelated paths.
- [x] Complete one bounded real application bugfix pilot on Agile Factory Next in an isolated branch/worktree, subject
      to project authorization. Record a reproducer, acceptance criteria, candidate identity, applicable checks,
      independent review and fixes, agent-written documentation/memory, and a fresh-session handoff. The receiving
      session must recover the actual result and next action without coordinator-seeded markers or manual reconstruction
      of the handoff; record interventions and unavailable checks explicitly.

Prioritize the documentation correction and scope diagnostic before the application pilot. Keep native harness
qualification in M2; this milestone does not duplicate that acceptance item. The application pilot must respect the
target project's instructions and permissions; this roadmap does not itself authorize modifying another repository,
publishing, merging or deploying. Record pilot evidence in a dedicated session report and link it here before checking
the item.

Planning reconciliation: [planning report](docs/sessions/archive/m5-planning.md). Implementation:
[M5 follow-up](docs/sessions/archive/m5-follow-up.md). Local application pilot executed with review/handoff PASS:
[evidence](docs/sessions/archive/m5-application-pilot.md). The [authorized follow-up](docs/sessions/m5-recheck.md)
passed target checks and fresh handoff. The PR remains open.

Release publication is outside this checklist and needs separate authorization plus verified compatibility evidence.

## Milestone 6 — documentation and design requirements

- [x] Deliver module README requirements, end-of-session documentation updates, Prettier Markdown rules, web design
      system with Impeccable/Hallmark, and official Supabase skill routing; validate installation and obtain independent
      review.

Candidate and verification: [requirements report](docs/sessions/archive/documentation-design-requirements.md).

- [x] Deliver Supabase SaaS schema snapshots and typed migration guidance with explicit pre-live/live rules; validate
      installed guidance and obtain independent review.

Evidence: [Supabase SaaS follow-up](docs/sessions/archive/supabase-saas-guidance.md).

## Milestone 7 — configurable agentic delivery

Added after the 2026-11-26 project review against the target delivery flow: a principal agent fans out parallel workers
for features and bugfixes, each candidate passes independent review and, when configured and available, an external
Codex review; the project chooses at installation whether delivery ends at a PR or at a direct merge. The lower overall
percentage reflects added scope; completed M1–M6 evidence is unchanged. The CLI keeps launching no agents (ADR
0004/0005); harnesses execute, while this repository provides configuration, procedures, ledgers and deterministic
checks. Items are grouped by feature; `roadmap` recomputes the feature table below.

| Feature                          | Items | Progress |
| -------------------------------- | ----- | -------- |
| F1 — configuration and wizard    | 3/3   | 100%     |
| F2 — orchestration pipeline      | 4/4   | 100%     |
| F3 — external review             | 1/1   | 100%     |
| F4 — handoff and documentation   | 2/2   | 100%     |
| F5 — technical assessment        | 1/1   | 100%     |
| F6 — progress tracking           | 2/2   | 100%     |
| F7 — harness-native entry points | 1/1   | 100%     |
| F8 — closure and pilot           | 2/2   | 100%     |

### F1 — configuration and wizard

- [x] Add `delivery.integration` (`pr` | `pr-auto-merge` | `direct-merge`) with merge method and merge prerequisites
      (required gates PASS, CI PASS, findings resolved). Non-PR modes require an explicit owner `merge` approval in
      `approvals`; compose maps the mode to pull-request/merge gates without weakening core gates. Record the decision
      in an ADR; add schema, composition and regression tests.
- [x] Add `execution.maxParallel` and define `review.external.policy: optional` semantics: an unavailable provider
      records NOT RUN with the reason and never PASS; `required` blocks completion. Accept `codex` as a provider binding
      without making core provider-specific; add composition and inspect tests.
- [x] Rework the Ink wizard with selection inputs; ask execution mode, maximum parallel workers, external review
      provider/policy, integration mode and test/lint/typecheck command bindings. Clarify or remove the documentation
      language question; update wizard tests and usage documentation.

### F2 — orchestration pipeline

- [x] Define explicit stages in orchestrate-delivery: plan → owner plan approval before fan-out → implement → verify →
      independent review → external review when configured → integrate → PR or merge per `delivery.integration`. Bound
      review/fix iterations and escalate to the owner when the limit is reached.
- [x] Replace the shared-checkout rule with one isolated worktree and branch per worker task; define branch naming, path
      ownership, cleanup of merged or abandoned worktrees and preservation of unmerged work.
- [x] Add a file-based task ledger (schema and template): task ID, kind, acceptance criteria, owner, owned paths,
      dependencies, worktree/branch, stage, candidate identity and evidence links. `doctor` validates it and reports
      overlapping owned paths among active tasks.
- [x] Define serial integration: rebase or merge one task at a time onto the target branch, rerun applicable gates on
      the integrated candidate and read actual CI check states (QUEUED/RUNNING/PASS/FAIL) before PR completion or merge.

### F3 — external review

- [x] Deliver an installed external-review procedure for Codex: availability detection, frozen candidate brief without
      implementer conclusions, invocation, findings with stable IDs, dispositions and re-review after fixes. External
      review complements, and never replaces, independent review; contract checks cover routing and states.

### F4 — handoff and documentation

- [x] Split handoff: keep resumable state there and extend it to orchestration resume (in-flight tasks, worktrees,
      stages, pending reviews); move module README, session documentation refresh and Prettier rules to a dedicated
      update-docs procedure referenced by documentation-current.
- [x] Add drift diagnostics to `doctor`: PR/merge states cited in STATUS/ROADMAP versus actual GitHub state when access
      exists (NOT RUN otherwise), roadmap links to missing evidence, and stale task authorizations in entry files.

### F5 — technical assessment

- [x] Deliver an installed technical-assessment procedure covering architecture boundaries, technical debt, test
      coverage, dependency health, performance risks and documentation quality, with severity-ranked findings and
      remediation priorities; keep assess-project as plan-versus-state comparison and route both in core workflows.

### F6 — progress tracking

- [x] Extend roadmap policy and template to Milestone → Feature → item with completed/total and rounded percentages per
      feature, milestone and project; keep flat milestones valid for existing roadmaps without features.
- [x] Add a deterministic roadmap check (CLI command and `doctor` diagnostic) that recomputes counts and percentages
      from checkboxes and fails on mismatched summaries; add regression tests, including this repository's roadmap.

### F7 — harness-native entry points

- [x] Optionally generate harness-native orchestration entry points: Claude Code worker/reviewer subagents and a
      delivery command, plus the Codex equivalent, as generator-owned files under three-way update. Do not claim native
      qualification until observed in a native session. Codex equivalent (review M7-R5, R2-7): project-scoped custom
      agents under `.codex/agents/`; Codex has no project command file.

### F8 — closure and pilot

- [x] Reconcile this repository: STATUS PR states (PRs #1–#4 merged), remove the stale Milestone 3 authorization from
      AGENTS.md, decide on the frozen Python reference with an ADR, archive milestone session evidence, and delete
      merged branches only with owner authorization.
- [x] Run an orchestrated pilot on a disposable project with at least two parallel workers, independent review, external
      Codex review when available, and both `pr` and `direct-merge` modes; obtain independent review of the M7 candidate
      and record evidence in a dedicated session report.

Recommended order: F8 reconciliation and F1 first, since they define the configuration the rest reads; then F2 and F3;
then F4–F7; the F8 pilot last. This roadmap does not authorize merging, publishing, deploying or modifying other
repositories.

## Milestone 8 — context efficiency and reliable orchestration

- [x] Detect stale installed policy, applicable unbound gates and unmet dependencies at integration.
- [x] Provide lossless compact diagnostic output with identical exit semantics.
- [x] Offer read-only plan summaries and per-file inspection while preserving reviewed apply.
- [x] Generate principal, worker and independent reviewer briefs from project state and ledger tasks.
- [x] Select relevant policies conservatively with global rules, unknown scope and blockers retained.
- [x] Benchmark fixture token costs and gate parity, with repeatable regression checks.

## Milestone 9 — native qualification and delivery pilots

- [x] Qualify generated worker and reviewer entry points in native Codex and Claude Code sessions with isolated
      authorship, bounded briefs and recorded candidate identities.
- [x] Exercise the PR handoff with native agents on a disposable project, reusing M7 pilot evidence and verifying review
      invalidation on a changed head.
- [x] Exercise protected auto-merge on a disposable remote with owner approval, stale-head rejection, required CI and a
      verified merge commit. Record missing authority as BLOCKED.
- [x] Measure complete native sessions against a 30% reduction target and tune review cycles only with evidence of
      equivalent quality.

Evidence: [protected pilot and native measurements](docs/sessions/m9-native.md),
[quantity benchmark](docs/sessions/quantity-benchmark.md).

## Milestone 10 — Deterministic Delivery Gates

- [x] Define how evidence identifies the base, candidate, affected files and applicable policy. Cover dirty trees, new
      files and deletions.
- [x] Add a read-only CLI verification command with machine-readable per-gate results and documented exit codes.
      Missing, stale or conflicting required evidence must prevent readiness.
- [x] Validate ledger transitions against the current candidate, independent review, configured external review, owner
      approvals and exact-head CI as applicable to the delivery mode.
- [x] Test changed heads and bases, wrong-candidate reports, missing approvals and queued or skipped checks alongside
      valid cases. Verification must never run project commands or authorize delivery.

## Milestone 11 — Adaptive Workflow

- [x] Define deterministic Light, Standard and Critical routing using task kind, affected paths and project policy.
      Escalate ambiguous or mixed-risk changes conservatively.
- [x] Expose the selected level and reasons in diagnostics and role briefs. Preserve existing behavior for projects
      without a routing policy.
- [x] Vary context, delegation and review scope by risk while retaining every applicable required gate, approval and
      independent review.
- [x] Test documentation, ordinary features, authentication, payment and migration changes. Verify that narrowing the
      brief cannot downgrade mandatory checks.

## Milestone 12 — Specification-Driven Development

- [x] Provide a bounded feature specification covering user need, scope, exclusions, acceptance criteria, edge cases,
      compatibility and rollback where applicable.
- [x] Identify unresolved decisions before implementation and record who can resolve them. Keep confirmed requirements
      distinct from assumptions.
- [x] Trace each criterion to its tasks, verification evidence and review outcome. Surface missing coverage and
      invalidate affected evidence when requirements change.
- [x] Exercise a feature from specification through handoff, including a changed requirement and an uncovered criterion.
      Verify that incomplete coverage remains visible.

## Milestone 13 — Context and Token Optimization

- [x] Measure input, cache reads and writes, output, tool turns and retries across principal, workers and reviewers.
      Flag missing child usage and avoid double counting.
- [x] Reuse unchanged context by content identity, invalidating it when relevant inputs, dependencies or policy change.
      Keep reviewer context independent.
- [x] Generate deterministic summaries and scope repeat reviews to affected behavior. Fall back to full review when
      impact is uncertain.
- [x] Compare repeated matched tasks against the M9 baseline and 30% target. Report variability, cost per accepted
      change, missed defects and rework before changing defaults.

[M13 measurements and limitations](docs/sessions/m13-context.md)

## Milestone 14 — Real Project Qualification

- [x] Define reproducible baselines, acceptance checks, permissions and recovery steps for each authorized project.
      Separate synthetic fixtures from real application evidence.
- [x] Exercise a bounded bugfix, a frontend change and a cross-layer feature with applicable regression, UI and
      accessibility checks.
- [x] Verify migration rollback and refactoring compatibility in isolated environments. Exercise intermittent failures,
      interrupted sessions and conflicting workers.
- [x] Publish a qualification matrix by project and scenario with candidate identities, independent reviews, quality,
      cost, recovery outcomes and untested boundaries.

[M14 qualification matrix and probes](docs/sessions/m14-qualification.md)

## Milestone 15 — Continuous Improvement

- [x] Define comparable measures for escaped defects, rework, review iterations, delivery time and tokens per accepted
      change using the M14 evidence.
- [x] Turn recurring failures into reproducible regression cases linked to the responsible contract or procedure.
- [x] Trial one workflow adjustment against a recorded baseline with explicit quality thresholds, independent review and
      a rollback decision.
- [x] Document the outcome and update versioned guidance only for supported changes. Verify that upgrades preserve
      project-owned policy and evidence.

[M15 measures and trial](docs/sessions/m15-improvement.md)

## Milestone 16 — Gate consistency and checkout isolation

- [ ] Reproduce the src versus src/db selector mismatch with routing absent and with an unrelated docs rule. Test
      directory assignments, exact Git paths, deletions, case aliases and Unicode normalization.
- [ ] Separate risk guidance from gate selection. Require identical applicable gate sets for identical inputs with
      routing on or off across inspect, doctor, context and verify.
- [ ] Share technical gate classification across composition and specifications. Distinguish missing, unbound,
      optional-only and CI-only coverage. Test each diagnostic and preserve mandatory approvals and review.
- [ ] Reject nested or shared active worktrees, including aliases. Check repository and branch identity before writing,
      distinguish planned directories from live checkouts and retain valid isolated workers as controls.

## Milestone 17 — Typed contracts and task transitions

- [ ] Derive TypeScript types from the authoritative schemas for tasks, evidence and configuration. Check schema and
      type alignment in CI and narrow dynamic values at input boundaries.
- [ ] Define a single transition table for all delivery modes, including planning, remediation, blocking, abandonment
      and resumption. Document which transitions are advisory and which the CLI verifies.
- [ ] Specify how pending dependencies affect preliminary review and integration. Require reasons for blocked and
      abandoned tasks and test review limits, retries and invalid stage changes.
- [ ] Extract gate deadlines from verify into a typed decision function. Exercise every supported stage, external review
      policy and delivery mode against the documented matrix.

## Milestone 18 — Atomic task claims and recovery

- [ ] Specify a backwards-compatible ledger revision and lease format with worker, session and expiry. Preserve existing
      assignments and evidence during migration.
- [ ] Add explicit claim, heartbeat, release and transition operations with local locking, revision checks and atomic
      writes. Reject conflicting updates without losing unrelated entries.
- [ ] Reconcile expired claims against branches, worktrees, uncommitted changes and candidates before reassignment.
      Preserve abandoned work and require a decision when ownership is ambiguous.
- [ ] Race two coordinators for one task, interrupt a write and restart a worker. Verify one successful claim,
      recoverable state and rejection of stale writers.

## Milestone 19 — Next action and session recovery

- [ ] Expose deterministic next and resume views in human-readable text and JSON. Rank eligible tasks and explain
      blockers, stale evidence and unmet dependencies.
- [ ] Reconcile ledger claims with observed Git state. Report a missing checkout, changed head, unrecorded candidate and
      interrupted review with a specific recovery action.
- [ ] Make remote reconciliation explicit. Distinguish unavailable data from open, closed and merged PRs and retain the
      evidence needed to verify integration.
- [ ] Test repeated read-only runs and handoff to a fresh session. Recommendations must neither change state nor confer
      execution, publication or merge authority.

## Milestone 20 — Evidence provenance and collection

- [ ] Distinguish agent assertions, hashed artifacts, recorded local runs, provider checks and owner decisions. Define
      acceptable sources per gate and migration behavior for legacy attestations.
- [ ] Prototype an explicitly authorized evidence runner separate from diagnostics. Capture command identity,
      environment, duration, exit status, test counts and artifact hashes while protecting sensitive output.
- [ ] Bind observations to the candidate before and after execution. Reject changed heads, missing tests, skipped
      required jobs and mismatched regression signatures.
- [ ] Verify provider and approval records against the expected candidate and authority. Exercise unavailable providers
      and conflicting reports without treating local claims as independent confirmation.

## Milestone 21 — Budgeted context bundles

- [ ] Extend role briefs with an optional deterministic bundle of requirements, applicable contracts, candidate
      identity, complete diff, affected tests and evidence references.
- [ ] Report budget estimates, omitted inputs and unresolved dependencies. Escalate incomplete bundles to full
      inspection and never silently truncate a required diff or check.
- [ ] Validate freshness before and after review. Cover changed policy, file modes, untracked work and identical trees
      with different heads. Preserve reviewer independence.
- [ ] Compare bundles with ordinary briefs on unseen positive and faulty cases. Include bundle preparation, extra reads
      and missed defects in the cost and quality decision.

## Milestone 22 — Dependency-aware coordination

- [ ] Define optional resource reads and writes for tasks. Test conflicts between disjoint files sharing a contract and
      allow independent readers to proceed.
- [ ] Prototype static impact analysis for TypeScript workspaces and one cross-layer SQL or GraphQL case. Report
      uncertain links and keep manual declarations available.
- [ ] Use dependency information in planning and review briefs. Demonstrate a producer and consumer change that needs
      coordination despite disjoint paths.
- [ ] Flag changes to tests, assertions, CI, workflow policy and acceptance criteria for explicit review. Include
      legitimate updates and weakened checks in the regression suite.

## Milestone 23 — Adoption presets and documentation

- [ ] Define lean, standard and critical presets with explicit project choices for documentation, evidence and
      orchestration. Keep mandatory checks, independent review and approval rules intact.
- [ ] Show resolved differences before adoption or upgrade. Test existing project conventions and preserve project-owned
      instructions and evidence.
- [ ] Provide a short first-run guide and an end-to-end feature example with a rejected candidate, corrected evidence
      and successful handoff.
- [ ] Link concepts, architecture, limitations, troubleshooting and migration guidance from the README. Check commands
      and links in a clean example project.

## Milestone 24 — Prospective delivery benchmark

- [ ] Freeze the M15 measurement protocol before enrollment. Select comparable authorized tasks by project, risk, change
      kind and delivery mode, with explicit quality and rollback thresholds.
- [ ] Target 30 to 50 real tasks across multiple projects. Record exclusions, incomplete runs and sample limitations
      separately from historical replay and synthetic controls.
- [ ] Measure tokens per accepted change, workflow overhead, elapsed time, human interventions, review rounds, stale
      evidence, recovery time, reopened tasks and escaped defects.
- [ ] Publish a privacy-reviewed comparison with uncertainty, quality outcomes and a decision on defaults. Include
      preparation and retries and report inconclusive results.

## Milestone 25 — Optional local dashboard

- [ ] Validate the need for a dashboard against the M19 CLI with maintainers before committing to implementation. Record
      a defer decision if the CLI suffices.
- [ ] If justified, prototype a read-only local view of task ownership, dependencies, gate results, candidate freshness
      and recovery actions using the same JSON output.
- [ ] Test unavailable, stale and incomplete data. Keep evidence contents private by default and avoid background
      network access or implicit actions.
- [ ] Compare time to identify the next eligible action with the CLI and document the adoption decision. Re-scope
      deferred items explicitly before closing this milestone.

## Milestone 26 — Distribution and 1.0 readiness

- [ ] Define supported runtimes, installation channels, pinned versions and compatibility guarantees for schemas,
      profiles, adapters and CLI output.
- [ ] Exercise clean installation, upgrade, interrupted migration, rollback and removal against existing projects.
      Verify preservation of user-owned files and evidence.
- [ ] Publish a support matrix separating native qualification, local tests and unverified behavior. Include release
      notes, upgrade instructions and known limitations.
- [ ] Record an independent readiness review against the contract suite, recovery exercises and M24 results. Keep
      publication subject to separate owner authorization.
