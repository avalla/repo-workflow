# M15 — Matching regression evidence, 2026-12-19

## Trial protocol

Freeze the [M14 observations](m14-qualification.md) before comparing decisions. A compact baseline takes a failed suite
followed by a green suite as a positive signal. This is a lossy reading of records, never an authorized delivery gate.
The [investigation procedure](../../skills/debug-investigation/SKILL.md) already requires a meaningful regression. Its
pre-trial Git blob is `d20a51c5ee1672e95d921475f5450c2189988f03`.

Trial retaining a named test and the expected failure signature alongside suite outcomes. Require the intended failure
on the control and an explicit pass of that same test on the candidate with green affected checks. Keep both historical
reproductions, reject a harness failure and a missing test for each project, and reject a failing final suite. Require
zero false positives, zero lost positives, independent review, passing contract checks and byte-preserving upgrade.
Otherwise withdraw the wording and retain the counterexamples. No change to release authority, verification gates or
default context.

## Measures for the next cohort

Group by project, change kind, risk, delivery mode and observation window. Count one accepted change per distinct
delivered task with final candidate, required gates and independent approval recorded. Keep failed attempts with their
task. Deduplicate overlapping checks. Compare only like cohorts and publish sampled count, eligible count and exclusions
for each metric. Missing values and empty denominators are unknown.

| Measure                    | Calculation                                                                                                                                                                                                                                  | M14 evidence                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Escaped defects            | Confirmed distinct attributable defects first observed within 30 days after acceptance divided by accepted changes with full follow-up                                                                                                       | No follow-up. Both failures were intentional controls.                                                 |
| Rework                     | Corrective candidate revisions after first review submission per accepted change, excluding unchanged retries                                                                                                                                | One browser harness repair, no application correction during replay. Original revision counts unknown. |
| Review iterations          | Independent verdict rounds including re-review per accepted change, keeping external review separate                                                                                                                                         | Scoped replay review available. Original rounds unknown.                                               |
| Delivery time              | Median elapsed hours from task start to acceptance, including waits and rework                                                                                                                                                               | Runner samples only. The 579 ms suite includes the AF fix.                                             |
| Tokens per accepted change | Sum exclusive principal, worker and reviewer tokens including retries over the cohort, divided by accepted changes. Include abandoned effort and report it separately. Require complete [usage accounting](m13-context.md) for all attempts. | No invocation records.                                                                                 |

M14 supplied two paired bugfix observations and no observed delivery cohort. None of the five delivery metrics can be
estimated from these runs.

## Replay and decision

Run `bun test --timeout 120000 tests/improvement.test.ts tests/tool.test.ts -t M15`. The
[offline replay](../../tests/improvement.test.ts) retains the target titles and normalized assertion outcomes. AF
returned 10 for a ratio expected to be null. Ledgerly returned a div for a slot expected to be absent. Both named tests
passed on their respective fixes. Each observation seeds synthetic variants. After the initial eight decisions, add a
stress case for each project where another test reports the same failure.

| Input                                     | Cases | Suite-only positives | Matched positives |
| ----------------------------------------- | ----: | -------------------: | ----------------: |
| Historical control and fix                |     2 |                    2 |                 2 |
| Harness failure                           |     2 |                    2 |                 0 |
| Different failing test, identical symptom |     2 |                    2 |                 0 |
| Target absent from final passes           |     2 |                    2 |                 0 |
| Final suite still failing                 |     2 |                    0 |                 0 |

Keep the bounded clarification in step 4 of debug-investigation. It removes six synthetic false positives while
retaining both observed pairs. This measures a decision rule over selected records. It does not estimate incident
frequency, human compliance or token savings. Reviewers must still compare the actual assertion, environment and
candidate diff. A reused title alone cannot prove equivalence.

The [upgrade test](../../tests/tool.test.ts) simulates an older managed skill and matching lock baseline. It applies the
real update and checks the incoming skill plus unchanged local policy, configuration with bindings and approvals, ADR
and session evidence. Existing divergent-edit tests cover refusal. If thresholds regress, revert only the clarification
in the source procedure and use the normal reviewed update path. Preserve local changes and historical evidence.
