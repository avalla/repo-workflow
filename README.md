# Repo Workflow

A shared operating contract for coding agents: where to find current work, which checks apply, how to deliver a bounded
change, and what evidence must survive between sessions. Generic Markdown, Codex, Claude Code and Google Antigravity use
the same core through small discovery adapters.

Repo Workflow installs instructions and project memory. Application scaffolding, dependency installation, test execution
and deployment remain separate activities. Codex startup and explicit Claude routing have bounded native evidence;
[Antigravity CLI discovery](docs/sessions/m2-antigravity.md) passed in an isolated project. See
[current status](docs/STATUS.md) for implemented versus qualified behavior.

See the [quantity benchmark](benchmarks/README.md) to compare full and summary contexts or run paired independent
reviews.

## Start a project

Use Bun 1.4.0+ from this source checkout:

```sh
bun install --frozen-lockfile
bun run cli init --root /path/to/new-project
bun run cli plan --root /path/to/new-project > /tmp/workflow-plan.json
# Review changes, diffs and conflicts before applying.
bun run cli apply --root /path/to/new-project --plan /tmp/workflow-plan.json
bun run cli doctor --root /path/to/new-project
```

`init` uses Ink to create `.repo-workflow.json`; application code is configured separately. Automation uses
`init --from <complete-config.json>`. Configured commands are never executed. Use a pinned source checkout. Plans
contain project contents; review and store them locally.

The [usage guide](docs/USAGE.md) covers creation, updates, removal, recovery and troubleshooting. The
[adoption guide](docs/ADOPTION.md) covers configuration choices, existing instructions, daily work, session handoff and
harness qualification, including Antigravity. [Status](docs/STATUS.md) distinguishes verified behavior from remaining
native qualification. Bun is the only implementation; the former Python M2 reference was retired
([ADR 0007](docs/adr/0007-retire-python-reference.md)).

```sh
bun run check
```

Read [composition](docs/COMPOSITION.md), [ownership](docs/OWNERSHIP.md), [harness discovery](adapters/README.md),
[provenance](docs/SOURCES.md) and [roadmap](ROADMAP.md). Diagnostics do not execute gates or certify completion.

## Structure of an installed project

With the default state paths, installation produces the following structure. Application paths are illustrative: the
tool does not generate your application.

```text
my-project/
├── .repo-workflow.json          # Project configuration and command bindings
├── AGENTS.md                   # Project instructions plus one managed routing block
├── CLAUDE.md                   # If selected and absent: imports AGENTS.md
├── .repo-workflow/
│   ├── core/                   # Shared policy and task workflows
│   ├── profiles/               # Selected, scoped profile snapshots
│   ├── index.md                # Index of selected content and canonical skills
│   ├── effective.json          # Resolved policy and origins
│   ├── lock.json               # Source identity, generated baselines and hashes
│   └── transactions/           # Apply/recovery journals
├── .agents/skills/
│   └── repo-workflow-*/SKILL.md # Canonical procedures, loaded on demand
├── docs/
│   ├── STATUS.md               # Current task, evidence, blockers and next action
│   ├── adr/                    # Decisions recorded during project work
│   └── sessions/               # Verification and handoff reports
├── ROADMAP.md                  # Milestone checklists, counts and percentages
├── REPO_GRAPH.md               # Map of responsibilities and owning documents/files
└── src/                        # Your application, maintained separately
```

Missing STATUS, roadmap and map files are initialized from templates. Decisions and session reports are written as work
produces them; the installer does not populate those directories. The `state` configuration changes their paths.
Selected profiles may add other declared files.

| Content                                                        | Owner                           | Update behavior                                  |
| -------------------------------------------------------------- | ------------------------------- | ------------------------------------------------ |
| Core, selected profiles/skills, index and generated policy     | Generator                       | Three-way comparison against installed baselines |
| AGENTS.md                                                      | Project, with one managed block | Only the delimited block is managed              |
| Configuration, bindings, state, roadmap, map, ADRs and reports | Project                         | Existing content is preserved                    |
| New CLAUDE.md and initialized memory                           | Project after creation          | Never regenerated on update                      |

Local-only edits survive updates; divergent changes produce conflicts. An existing CLAUDE.md is preserved. See
[ownership](docs/OWNERSHIP.md) before adopting into a repository with existing instructions or memory.

## Configuration and project types

`.repo-workflow.json` describes components, paths, harnesses, pinned profiles or presets, workflow routes, command
bindings, environments, gates and approvals. Unknown fields fail validation. The [schemas](schemas/README.md) define
supported fields.

Profiles add policy for a layout, surface, technology or capability. Presets select compatible modules; neither creates
package scripts. Project-wide and scoped component policies combine through declared merge rules, preserving required
gates. `inspect` shows the resolved policy and its origins. See [composition](docs/COMPOSITION.md).

The optional [JavaScript and TypeScript profile](profiles/README.md#javascript-and-typescript) adds selected Airbnb
guidance to component briefs while retaining project formatting and lint rules. Separate
[TypeScript and React profiles](profiles/README.md#typescript-and-react) include on-demand implementation guidance and
review checklists.

| Project shape   | Starting example                                                   | Adapt before adoption                                 |
| --------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| Library or CLI  | [library-cli.json](tests/fixtures/projects/library-cli.json)       | Actual typecheck, test and package commands           |
| Web application | [web.json](tests/fixtures/projects/web.json)                       | Browser, database, authorization and CI prerequisites |
| Unreal project  | [unreal.json](tests/fixtures/projects/unreal.json)                 | Engine, build, controller and hardware checks         |
| Mixed monorepo  | [mixed-monorepo.json](tests/fixtures/projects/mixed-monorepo.json) | Component paths and scoped profiles                   |

These are representative configurations, not verified application setups. For a monorepo, components point at paths such
as `apps/web` and `apps/worker`. Task and affected-path arguments select relevant policy. Without affected paths,
path/component selectors remain unknown (`applicable: null`); required unknown scope blocks `doctor`. See
[diagnostic semantics](docs/USAGE.md). One configuration describes one repository root; independent multi-repository
roots remain unsupported. The wizard's stack labels do not install technologies, and its language setting does not
translate the bundled English instructions.

For smaller agent inputs, use `inspect --compact`, `doctor --summary --compact` or
`context --role worker --task web-fix --affected apps/web/src/main.ts --compact` with an existing ledger task. A
required applicable gate with no binding or procedure now blocks doctor. Review
[output modes and role briefs](docs/USAGE.md#output-modes-and-role-briefs) before automating diagnostics.

## Integration with harnesses

Select one or several harness IDs in configuration. All share the installed core and canonical skills, so switching
harnesses does not require duplicating project memory.

| Harness ID    | Instruction entry                  | Skill access                                     |
| ------------- | ---------------------------------- | ------------------------------------------------ |
| `generic`     | Read AGENTS.md explicitly          | Paths listed in `.repo-workflow/index.md`        |
| `codex`       | Root AGENTS.md                     | `.agents/skills/repo-workflow-*/SKILL.md`        |
| `claude-code` | New CLAUDE.md imports `@AGENTS.md` | Canonical paths; optional `.claude/` subagents   |
| `antigravity` | Root AGENTS.md                     | Shared `.agents/skills/repo-workflow-*/SKILL.md` |

For an existing CLAUDE.md, reconcile its instructions and add `@AGENTS.md` deliberately if appropriate. Claude-specific
skill copies are not generated; `nativeEntryPoints` adds only thin subagent (and, for Claude Code, command) wrappers
over canonical skills. Antigravity uses shared paths; no extra GEMINI.md or legacy `.agent/` directory is generated. The
[adapter contracts](adapters/README.md) record discovery assumptions and native verification limits, including
Antigravity's absence locally.

The intended reading sequence is AGENTS.md → current STATUS and relevant map entry → core policy and task route →
selected profiles or skills as needed. This supports selective reading while keeping decisions and evidence in
repository files. Installed instructions are repository-local; reading them does not require a running service or access
to this generator checkout.

Adapters provide discovery. Actual harness permissions, available tools, independent review and publication/deployment
authority must be established in the project environment.

## Daily workflow and handoff

Canonical on-demand procedures include `security-assessment` for bounded threat analysis, validated findings and
remediation evidence, and `review-change` for independent review of a frozen candidate. Both are listed in the installed
index. An unavailable independent reviewer keeps review BLOCKED; an assessment does not certify security or satisfy
unrelated gates. Neither procedure executes automatically.

Additional installed procedures: `debug-investigation` for evidence-driven bug fixes, `architecture-review` for design
tradeoffs and boundaries, `technical-assessment` for architecture, debt, test, dependency, performance and documentation
health, `software-versioning` for compatibility, version changes and release notes, and `release-readiness` for the
final gate report. `orchestrate-delivery`, `integrate-delivery` and `external-review` cover agentic delivery;
`update-docs` owns documentation refresh and `handoff` owns resumable state. They follow project policy; version
preparation and readiness do not authorize publication.

1. Read current state; identify a bounded task, acceptance criteria and affected paths.
2. Inspect applicable policy and gates; confirm actual commands and prerequisites.
3. Implement the slice and update affected documentation alongside the change.
4. Run applicable project checks, record actual evidence and obtain required independent review.
5. Persist results, blockers and next action in STATUS and a session report before handoff.

Keep the project roadmap as milestone checklists, optionally grouped by feature, with completed/total counts and rounded
percentages per feature, milestone and project; `bun run cli roadmap` recomputes and verifies them. Refresh progress
when tasks or scope change; blocked or unverified items stay unchecked. Progress describes completed scope, not delivery
certification. A new session resumes from files, not assumed conversation history. See [workflows](core/WORKFLOWS.md)
and [adoption](docs/ADOPTION.md).

## Maintain an installation

Updates and removal first produce reviewable plans:

```sh
bun run cli update --root ../my-project > /tmp/my-project-update.json
# Review the plan before applying.
bun run cli apply --root ../my-project --plan /tmp/my-project-update.json
bun run cli uninstall --root ../my-project > /tmp/my-project-uninstall.json
# Review and apply the uninstall plan separately.
```

Use `migrate` for supported older locks. Interrupted writes have journals and explicit
`recover --transaction <id> --direction resume|rollback` recovery. Uninstall preserves project memory and locally
modified files. Read [usage and recovery](docs/USAGE.md) before resolving conflicts or recovering an operation. This is
a source-checkout tool, not a published registry package.

## Structure of this repository

| Path                                | Responsibility                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `core/`, `skills/`                  | Shared policy, task routes and bounded procedures                                    |
| `profiles/`, `presets/`, `schemas/` | Composable content and strict contracts                                              |
| `adapters/`, `templates/`           | Harness discovery and initial project memory                                         |
| `src/`                              | Bun/TypeScript CLI, Ink wizard, composition, rendering and safe lifecycle operations |
| `tests/`                            | Contracts, lifecycle and wizard checks; acceptance fixtures                          |
| `docs/`                             | Usage, ADRs, provenance, status and evidence                                         |

`bun run check` runs TypeScript checking and Bun tests, including Markdown link and contract validation. See
[acceptance coverage](tests/fixtures/README.md) for gaps and [provenance](docs/SOURCES.md) for specification-derived
versus extracted content.

GitHub Actions runs the same checks on pushes and pull requests using a frozen Bun installation. The
[native pilot report](docs/sessions/archive/m3-native-pilots.md) records documentation adoption on full disposable
copies of Agile Factory Next and Pizza Hit, with source-specific checks and native handoffs. It distinguishes observed
routing from automatic discovery, and documentation adoption from application delivery. The [roadmap](ROADMAP.md) tracks
native qualification and independent review of the assessment procedures.

## Agentic delivery

The wizard asks how agents deliver, and the answers become configuration:

- `execution.mode`: `single-agent` (default) or `orchestrated`. In orchestrated mode a principal agent plans tasks in a
  JSON task ledger, asks the owner to approve the plan, and runs at most `maxParallel` workers, each in its own worktree
  and branch. The principal verifies every diff and integrates candidates one at a time.
- Review: every candidate needs independent review from a context that did not author it, then the configured external
  review (`codex`, `optional` or `required`). Fix/re-review loops stop at `maxReviewIterations` and escalate.
- `delivery.integration`: `pr` (default; open a PR), `pr-auto-merge` (PR plus platform auto-merge after gates PASS) or
  `direct-merge` (merge into the base branch without a PR). Merge modes require an explicit owner `merge` approval.
- `execution.nativeEntryPoints`: adds worker/reviewer subagents for `claude-code` (plus a `/repo-workflow-deliver`
  command) and project-scoped custom agents for `codex`.

### Context reuse and usage

Use `context --role worker --task web-fix --affected apps/web/src/main.ts --compact --summary` to omit gate provenance,
selector clauses and redundant scope and ID fields. Gate keys, decisions, bindings and findings remain. Keep the
response locally by `contextId`. Supply `--reuse <contextId>` with the same summary command only when that complete
response is available in the same role context. On `reused: true`, use the stored brief and check current findings.
Otherwise replace it. Omit both flags for full detail.

The key covers the root, role, projection, configuration, effective policy, tracked inputs including the ledger and
dependencies, map and affected files. Empty, missing or directory scopes always resend the brief. This caches only the
brief. Read current evidence, referenced documents and separate checkout files independently. Never transfer author
history to a reviewer or reuse a verdict.

Run `bun run cli usage --file docs/sessions/m13-usage.json` for a [measured example](docs/sessions/m13-context.md).
Supply one JSON array with a principal root, unique invocation IDs, role (`principal`, `worker`, `reviewer`), declared
child IDs and `accounting` set to `exclusive`. Record uncached `input`, `cacheRead`, `cacheWrite`, `output`, `toolTurns`
and `retries` separately. Use null for unknown counters. Missing counters or children block with exit 1 and partial
totals. Malformed graphs and inclusive records exit 2. Callers must enumerate all children and separate provider
aggregates first.

## Adaptive workflow

Opt in with a top-level `routing` array in `.repo-workflow.json`, then review and apply the update plan. For example:

```json
{
  "routing": [
    { "path": "docs", "level": "light" },
    { "path": "src", "level": "standard" },
    { "path": "src/auth", "level": "critical" },
    { "path": "src/payments", "level": "critical" },
    { "path": "db/migrations", "level": "critical" }
  ]
}
```

When the project defines `routing`, use the level and reasons in `context`. Each rule names a literal
repository-relative path and a minimum level for it and its descendants. Use the highest matching level across all paths
and task minima. Docs start at Light, feature, bugfix and research at Standard, and release at Critical. Escalate
missing or unclassified scope to Critical. A directory includes every risk beneath it. Recheck the complete candidate at
handoff.

- Light uses a focused brief and one writer. Review the entire diff against its sources.
- Standard includes affected components. Split only disjoint assignments within configured execution limits. Review the
  entire diff and affected regressions.
- Critical includes all component rules and prerequisites. Serialize writes and review the entire diff, cross-component
  effects, failure cases and rollback.

These instructions never grant authority, enable orchestration or remove checks. Preserve independent review, configured
external review, approvals and every applicable gate at every level.

Inspect a proposed scope with
`bun run cli doctor --root ../project --task feature --affected src/auth/login.ts --summary`. Read `routing.level` and
`routing.reasons` alongside findings. Without this option, existing projects keep their previous diagnostics.

### Specify a feature

Link tasks to [a bounded feature specification](docs/VERIFY.md#feature-specifications) in the coordination ledger. Run
`doctor` before implementation to find unresolved decisions and criteria without owners. Use `context` for the assigned
requirements and `verify` for per-criterion technical evidence and independent review.

### Coordinate parallel documentation

Workers write one report per task and update their own module documentation. The principal reconciles status, map,
roadmap and ledger under a [shared Git worktree lock](docs/USAGE.md#coordinate-shared-documents) before final review.

### Clean up merged worktrees

The principal context shows a local inventory summary for projects with a ledger. At startup and after integration, run
`bun run cli worktrees --root ../project`. [Interpret the dry run](docs/USAGE.md#inspect-worktrees-after-a-merge) before
selecting a checkout. Add `--remote` with authorization to reconcile GitHub merges including squash and rebase. Review
the [cleanup and recovery procedure](docs/VERIFY.md#worktree-cleanup) before removing a checkout. Branches are
preserved.

### Verify a ledger transition

Run `bun run cli verify --root ../project --checkout ../worker --task docs-1 --to integrating` to check the candidate
and recorded evidence without changing the ledger. The [verification guide](docs/VERIFY.md) describes the two
directories, required reports, supported transitions and exit codes. A ready result grants no authority.

### How agents use the workflow

Every session starts from repository files, picks a task route and ends with persisted evidence. The execution mode only
changes who implements; review, integration and handoff stay the same.

```mermaid
flowchart TD
    Owner([Owner request]) --> Read["Read AGENTS.md → STATUS → REPO_GRAPH<br/>core/WORKFLOWS.md task route"]
    Read --> Mode{execution.mode}
    Mode -->|single-agent| Slice["deliver-slice<br/>one agent implements the slice"]
    Mode -->|orchestrated| Orch["orchestrate-delivery<br/>principal plans, workers implement"]
    Slice --> Review["review-change<br/>independent context"]
    Orch --> Review
    Review -->|findings| Fix["Fix and re-review<br/>≤ maxReviewIterations"]
    Fix --> Review
    Review -->|PASS| Ext{"review.external.policy"}
    Ext -->|required / optional| Codex["external-review<br/>e.g. codex review"]
    Ext -->|disabled| Integrate
    Codex -->|findings| Fix
    Codex -->|PASS or optional NOT RUN| Integrate["integrate-delivery<br/>one candidate at a time"]
    Integrate --> Handoff["handoff<br/>STATUS, roadmap, session report"]
    Fix -.->|limit reached| Blocked([blocked: escalate to owner])
```

In orchestrated mode the principal owns the ledger, scope and integration. Workers only implement inside their worktree;
reviewers come from contexts that authored neither the task nor its integration.

```mermaid
sequenceDiagram
    actor Owner
    participant P as Principal agent
    participant L as Task ledger
    participant W as Workers (≤ maxParallel)
    participant R as Independent reviewer
    participant X as External reviewer
    Owner->>P: Request
    P->>L: Plan tasks (owned paths, gates, dependencies)
    P->>Owner: Ask plan approval
    Owner-->>P: Approve
    P->>L: planned → approved
    par One worktree and branch per task
        P->>W: Brief: task, owned paths, contracts, gates
        W-->>P: Diff and evidence (no merge, push or ledger edits)
    end
    P->>P: Verify actual diff against acceptance criteria
    P->>R: Frozen candidate, without implementer conclusions
    R-->>P: Findings or PASS
    opt review.external.policy is required or optional
        P->>X: Frozen candidate
        X-->>P: Findings or PASS
    end
    P->>P: integrate-delivery, rerun gates on the integrated candidate
    P->>Owner: PR, or merge request when a merge mode is configured
    P->>L: merged → done, update STATUS and roadmap
```

Each ledger transition is persisted, so a fresh session resumes from the ledger instead of conversation history.

```mermaid
stateDiagram-v2
    [*] --> planned
    planned --> approved: owner approves plan
    approved --> implementing: worker starts
    implementing --> verifying: diff and evidence
    verifying --> reviewing: candidate recorded
    reviewing --> external_review: independent review PASS
    reviewing --> integrating: PASS, external review disabled
    reviewing --> fixing: findings
    external_review --> fixing: findings
    fixing --> reviewing: re-review
    external_review --> integrating: PASS
    integrating --> reviewing: base or diff changed
    integrating --> pr_open: delivery.integration = pr
    integrating --> merged: pr-auto-merge or direct-merge
    pr_open --> merged: owner merges
    merged --> done: docs, STATUS, roadmap updated
    done --> [*]
    fixing --> blocked: maxReviewIterations reached
```

`external_review` and `pr_open` stand for the ledger stages `external-review` and `pr-open`; any stage can also move to
`blocked` or `abandoned` with a recorded reason.

```mermaid
flowchart LR
    C["Integrated candidate<br/>local gates PASS"] --> I{delivery.integration}
    I -->|pr| PR["Push and open PR<br/>wait for CI on exact head"] --> Stop([Stop: merge is an owner decision])
    I -->|pr-auto-merge| AM["Open PR, CI PASS<br/>+ owner merge approval"] --> Auto(["gh pr merge --auto<br/>pinned to head SHA"])
    I -->|direct-merge| DM["Owner merge approval<br/>+ all required gates PASS"] --> Merge(["Merge into base<br/>confirm post-merge checks"])
```

The CLI installs guidance, checks the ledger and reports gates; it does not launch agents, open PRs or merge. Required
core gates include documentation-current and the configured delivery gates; unavailable access leaves them incomplete.
See [usage](docs/USAGE.md), [adoption](docs/ADOPTION.md) and
[ADR 0006](docs/adr/0006-configurable-delivery-integration.md).

## Documentation and design requirements

Every logical module must own a README.md describing its purpose, boundaries, interfaces, dependencies and checks.
Update affected documentation, status and the owning report at the end of every session, including blocked or research
work. Run `npx prettier@3 --write <changed .md files>` followed by `npx prettier@3 --check <changed .md files>`;
Markdown uses `proseWrap: always`, `printWidth: 120` and aligned tables, as in brawlergame. Preserve existing
configuration and leave untouched documents alone. These checks are part of documentation-current evidence.

Web projects must maintain a design system and use Impeccable and Hallmark for UI design/review, recording tool
versions, findings and fixes with browser/accessibility evidence. Missing prerequisites leave delivery verification
incomplete. The Supabase profile requires the [official Supabase skills](docs/SUPABASE-SKILLS.md), loaded on demand.
External skills are project-scoped prerequisites, not bundled code or automatically executed commands.
