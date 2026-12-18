# M8 independent review

## Round 1 — FAIL

2026-12-18 19:07 UTC. Gate `independent-review`. Codex reviewer `/root/review` in a separate execution context, with no
authorship of the candidate or integration. Reviewed all modified and new files below against
`25886a66ab30019ba474a7af9345f0eac9396196`. No deletions. Pre-existing `.omc/` excluded. Manifest SHA-256
`ebe9e204fda17f8b75163125937df4b7b96032d7dc2cf1e2e114f99074c25c3d`.

### M8-R1 — medium, open

`src/views.ts:40-41` selects `deliver-slice` for all workers and single-agent principals. A research task gets the
investigation route alongside a skill directing implementation. A release task skips the specific readiness procedure.
This contradicts `core/WORKFLOWS.md`. Select the applicable procedure by task kind, omitting a skill where none applies.
Cover non-feature worker routes and check generated instructions for consistency.

### Checks and limits

Reviewed the December assessment, M8 acceptance and M9 scope, diagnostics, composition, plan and apply contracts,
orchestration, context isolation, tests, benchmark and documentation. Observed `bun test tests/views.test.ts` PASS with
4 tests and 48 assertions. The bugfix test checks the route but misses the skill. Full suite, token measurement, native
agents, remote CI and delivery were NOT RUN by this reviewer. Re-review required after fixes.

### Candidate SHA-256

```text
1ebfbc3bcc7a47ea4a6df3bff1f20a83a9ff73391bedc7c541b4e3b72b84efab  docs/sessions/2026-12-18-technical-assessment.md
57c184f851d6856972cc77458f353667aa4b441240d61aa89c92a2254107bfe0  docs/sessions/m8-context.md
073ea73e9f1d4e01a0ed336c4ec34332d570e3103d05f3be37fd2e657fd75e9d  docs/STATUS.md
9560a1a83507c496cecca651d4c824e9ff8df199cfc8e0e9df311e3bf6803506  docs/USAGE.md
57fe02778d29d3252a64420cca193b217506f226157273edc63f02ad178b3224  README.md
7fe4bf25330690f7e1f66f8eeb4c5a14188267bdef9f3b8abb5e76ec10a1db83  REPO_GRAPH.md
62b04879dbe8773c931b79fb7db6f741671f9889b6b88bb6f9f228d4d1f7d05b  ROADMAP.md
c5fd82c027a640e1ce4f8ddbfa008916feb1a04e681883eaf55a0dd9d88511ea  skills/orchestrate-delivery/SKILL.md
257517678beaf8c4004fda298c14d54387cba5fd5286bdbeb0e08437edb3110a  src/cli.tsx
dff9930ae13e976b69145814fce36082bf2c292ae11d33e96996c49476afb556  src/compose.ts
8bef6e6fe7618d895a470889cdf94e6e4771bbdabe8ecdbef7fe3594dfebfd68  src/diagnostics.ts
bea5c3913e5e2f3188836d1b5e2e8f13c05ca6bf0e67f3b2b0a07254f49589b6  src/render.ts
4ab5cbc9543b4afb3b6416e559a4f0a738b6eef8117542b67a350786875f81cc  src/views.ts
75e02878fe56322182efcc781e4d84dc9ee86f8408fff576b29ab509aff3c3de  tests/delivery.test.ts
e8ce2a27973a211a4b43627b38096266f61ed1be6182d6fc89c1ea83770f9ca1  tests/fixtures/README.md
fb175694b6467234a2ca98583bd4d26364a03d5a39f4661a1398c6a9a71f2b28  tests/token-benchmark.ts
c3ffd52c0225094190b9ba4d5c4399148bdd3c19549be44af94fe20eab862664  tests/tool.test.ts
6ffceef17a6f0287b9e0f4de10822cdd724c5fa33a01ffe97c3d9dd23e91495d  tests/views.test.ts
```

## Round 2 — PASS

2026-12-18 19:09 UTC. Same independent reviewer, gate, base and exclusions. The review report itself is excluded.
Verified manifest SHA-256 `34630e1825cfe7ecacb7854d5d6433d6ff9bc180bcfcfa233cd72921c0966133`. Rechecked the eight
changed or added files against the first review and the core task routes. No further findings.

M8-R1 resolved. Worker and single-agent principal briefs select the first task procedure. Research follows the core
investigation route directly. Both native worker templates, the generated entry, orchestration instructions and usage
agree. Reviewer and orchestrated principal roles retain their distinct procedures. Observed
`bun test tests/views.test.ts -t 'role briefs'` PASS with 25 assertions covering all five worker kinds, scope, isolation
and errors. The same full-suite, measurement and native execution limits apply. This result covers only independent
review of the following candidate.

### Revised candidate SHA-256

```text
a4b9bddfe0e711868be61f3151392216b793b3ec5c383c3a23bbf5325ce61f08  adapters/claude-code/agents/repo-workflow-worker.md
a673a6cea78810a2fa7f1b134bcb43e18874c1b425d511bdf676c70ee5849f08  adapters/codex/agents/repo-workflow-worker.toml
1ebfbc3bcc7a47ea4a6df3bff1f20a83a9ff73391bedc7c541b4e3b72b84efab  docs/sessions/2026-12-18-technical-assessment.md
3fc8a2dceefa93cb454def10963399c8b4098a3e1c615e88acf56deda7f38434  docs/sessions/m8-context.md
073ea73e9f1d4e01a0ed336c4ec34332d570e3103d05f3be37fd2e657fd75e9d  docs/STATUS.md
e80f3de8f2aa7b8c0254e5249671b857873ebb6fddb72809306b45a2aba484e7  docs/USAGE.md
57fe02778d29d3252a64420cca193b217506f226157273edc63f02ad178b3224  README.md
7fe4bf25330690f7e1f66f8eeb4c5a14188267bdef9f3b8abb5e76ec10a1db83  REPO_GRAPH.md
62b04879dbe8773c931b79fb7db6f741671f9889b6b88bb6f9f228d4d1f7d05b  ROADMAP.md
f0048d87a9e34c41ac163963260a856ea7e5a1fd169f9d2e83909d9084a8b10b  skills/orchestrate-delivery/SKILL.md
257517678beaf8c4004fda298c14d54387cba5fd5286bdbeb0e08437edb3110a  src/cli.tsx
dff9930ae13e976b69145814fce36082bf2c292ae11d33e96996c49476afb556  src/compose.ts
8bef6e6fe7618d895a470889cdf94e6e4771bbdabe8ecdbef7fe3594dfebfd68  src/diagnostics.ts
a851df529cea1a0ad5509e8ca1ec78b6f72155cd9c3a1b799ff9574f73cb4fb5  src/render.ts
846701938d17604cf1d44319b857dfd6aa0b88a886d7adbbc1b3fbd8831e1d63  src/views.ts
75e02878fe56322182efcc781e4d84dc9ee86f8408fff576b29ab509aff3c3de  tests/delivery.test.ts
e8ce2a27973a211a4b43627b38096266f61ed1be6182d6fc89c1ea83770f9ca1  tests/fixtures/README.md
fb175694b6467234a2ca98583bd4d26364a03d5a39f4661a1398c6a9a71f2b28  tests/token-benchmark.ts
c3ffd52c0225094190b9ba4d5c4399148bdd3c19549be44af94fe20eab862664  tests/tool.test.ts
96a7a2f04bde1f5fb53b0f0c8bb72d1fa53b8acff681135df40bd8626c9bf461  tests/views.test.ts
```
