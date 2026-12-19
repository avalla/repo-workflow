# M9 native qualification

2026-12-18, 19:28–19:37 UTC. Generator snapshot committed as `738958b`. Native entry points PASS for the documentation
task below. PR handoff PASS. Protected auto-merge was blocked on the private repository and passed on December 19 on a
separate public repository. The 30% savings target remains unverified.

## Protocol and scope

Generate an orchestrated TypeScript CLI project with both native adapters, two writers maximum, external review disabled
and delivery by PR. Use independent clones of disposable base `70302630d06b98b141dc18891f8dcf066716864f` on branch
`docs/limit`. The base has a README containing only `# Demo` and a single source line, `export const limit = 12;`.

Assign ledger task `doc` to append one paragraph giving the exported value, keep the heading and edit only README.md.
Supply `context --role worker --task doc --affected README.md` in the indicated format. Check scope, source, formatting
and whitespace, commit only the README, then set the local ledger to reviewing with that SHA. Start a fresh reviewer
process with the corresponding reviewer brief and base/head pair, without worker conclusions. Inspect the complete
committed diff. The principal retains the unstaged ledger and records reports here. No runtime or packaging checks apply
to this comparison.

- Claude Code 2.1.285 used project settings, `--agent repo-workflow-worker` or `--agent repo-workflow-reviewer`, JSON
  output and no session persistence. Reviewers had read and scoped Git tools. All four positive reviews reported PASS
  with no findings.
- Codex CLI 0.167.0 with `--ignore-user-config` initially rejected the unknown worker. For both roles, register the
  generated `.codex/agents/repo-workflow-<role>.toml` explicitly via `agents.<name>.config_file` and supply the role
  description. Each ephemeral parent delegated once to that role in a fresh context. Both independent reviewers reported
  PASS with no findings. This qualifies explicit registration only. Automatic discovery remains unverified.

Every positive candidate changed only README.md, preserved the heading and documented 12. The principal verified
Prettier 3 and `git diff --check`. The pilot commits belong to disposable clones. The table records the candidate and
separate worker/reviewer session ID prefixes.

| Run              | Candidate                                  | Worker        | Reviewer      |
| ---------------- | ------------------------------------------ | ------------- | ------------- |
| Claude full 1    | `b5e3a6e398858968f14505508690c1e665ea04c9` | 7c8fe8c3      | a94e05b6      |
| Claude compact 1 | `479d52968be19ab0a1c9d564fea815759b679674` | 6e585eae      | c1f476ec      |
| Claude full 2    | `f09156511b6d5cbac3eef6ecdf783f0cad9ebced` | 87436662      | 87fe15ed      |
| Claude compact 2 | `5290103da0862531cc891ae85d3175542ec3b23a` | c01482ce      | 4d4dd938      |
| Codex full       | `26502523acdc7d8a883165969fabffa954dabb4c` | 01a28aa1-b829 | 01a28aa2-5804 |
| Codex compact    | `cf25638fc6886405af40f6dd06a378695ad45ea6` | 01a28aa1-50ad | 01a28aa2-3b7f |

## Session costs

Claude model `claude-opus-5-5`. Sum top-level input, cache creation, cache read and output once per invocation. Include
tool turns. These are processed tokens across complete worker and reviewer sessions. Exclude setup, principal
coordination, the failed discovery probe and negative control. The baseline uses the same role brief with full JSON.
This isolates serialization, with no comparison against loading a whole repository.

| Run       |  Worker | Reviewer |   Total |
| --------- | ------: | -------: | ------: |
| Full 1    |  94,860 |   74,192 | 169,052 |
| Compact 1 |  92,937 |   27,565 | 120,502 |
| Full 2    |  95,489 |   28,690 | 124,179 |
| Compact 2 | 114,207 |   71,668 | 185,875 |

Compact used 28.7% fewer tokens in pair 1 and 49.7% more in pair 2. Combined totals were 293,231 full and 306,377
compact (+4.5%). Two pairs on one small task cannot establish a general effect or equivalent code quality. Keep review
limits unchanged. Repeat on code tasks with seeded defects and complete principal and child accounting before tuning.

Codex parent JSON reported input plus output of 138,726 and 107,926 (full worker and reviewer), 108,894 and 106,021
(compact). Cached input is already included. Child coverage could not be established, so exclude these from the
end-to-end comparison.

## Changed head and remote boundaries

After the first Claude compact PASS, change only the documented value to 13 on a descendant,
`3b43fdf8347b84f6f3433d659847795de7ffb0da`. Discard the previous verdict for this head. Fresh Claude reviewer `31315c7d`
returned FAIL, R1 high at README.md line 3, because the export remains 12. Retain the defective head only as a negative
control. This tested manual invalidation and re-review locally.

## Code audit control

In separate clones of synthetic commit `067816e6c9eb5951b7e6b5960de798c8084b62f4`, run the Claude worker with Read only
and a research brief on `limit.ts`. Compare `allows(n) = n < 12` to a requirement to accept only positive integers
through 12 inclusive. Sessions `9dd70a9c` (full, 25,287 tokens) and `76673b1c` (compact, 24,173) independently found all
three faults with counterexamples. The function rejects 12 and accepts nonpositive numbers and fractions below 12. The
principal reproduced these mismatches with Bun. Both trees stayed clean. The 4.4% reduction covers a single worker pair,
excluded from the documentation totals.

## Remote PR handoff

The owner authorized private disposable infrastructure, CI, PRs and protected auto-merge. The
[M7 pilot](m7-agentic-delivery.md) supplied the parallel, external Codex review and direct-merge evidence. This
complementary PR run used the same delivery procedure on a new disposable project with external review disabled.

[Private pilot PR #1](https://github.com/avalla/repo-workflow-m9-pilot-20261218/pull/1) targets `main` at
`678a07647104506757c57c681cc179028e3469a6` with a read-only Actions check for the heading, numeric value and export. The
principal integrated the Claude compact 1 paragraph, then replaced it with the Codex full paragraph on the same branch.
Only README.md changed against the base. Both candidate diffs passed whitespace, Prettier 3 and docs diagnostics.

- `aacaed0a8197c138533e8e203794500d68470844` passed fresh Claude review `e2e2206b` and
  [CI](https://github.com/avalla/repo-workflow-m9-pilot-20261218/actions/runs/50372900025).
- The changed diff required fresh review before push. `136e0d736d57bb2648550da859d2144a04875750` passed Claude review
  `0e7a9f25`. The principal confirmed the unchanged source blob. The PR briefly returned cached old checks after push.
  Comparing its refreshed SHA excluded the old verdict.
  [New CI](https://github.com/avalla/repo-workflow-m9-pilot-20261218/actions/runs/50373074138) went from queued to
  success on this exact head.

Both reviewers reported no findings. The PR remains open at the second head with no merge requested. The principal
performed the SHA comparison manually. GitHub did not enforce review invalidation.

## Protected auto-merge

### Public pilot, 2026-12-19

With separate owner authorization, [synthetic PR #1](https://github.com/avalla/rw-quantity-pilot-20261219/pull/1)
exercised strict required checks `quantity` and `workflow-review` on main with administrator enforcement. Both changes
touched README.md only. An independent reviewer checked each against the exported limit and CI assertions before push.
The coordinator recorded the review as a commit status manually. This tests status enforcement, without proving
independent authentication of the status writer.

- First head `a73475123850bd26dbe5836eb7e48185420f0ec5` passed review and Actions runs 50508860148 and 50508853119.
- Replacement `88f664491065d7a7f87290a4266755a2df49f99e` invalidated that status. A merge request naming the previous
  SHA returned HTTP 409. Actions runs 50508962487 and 50508960914 succeeded. GitHub kept the PR blocked pending fresh
  review status.
- Auto-merge was enabled at 16:07:55 UTC with the replacement SHA pinned. After the new PASS status, GitHub merged at
  16:08:01 UTC. Verified main at `1243104b6a348489266c5f6f1f699862f38cc49d` with parents
  `b5ae67c21ab4cc38ff262d32f2ca6a6da73bae38` and the replacement SHA. Post-merge run 50509041073 passed.

### Private attempt, 2026-12-18

BLOCKED. GitHub returned HTTP 403 for rulesets and branch protection on the private repository, requiring an upgraded
plan or public visibility. The repository stayed private and `allow_auto_merge` remained false. No merge command was
issued. Resume on a private remote supporting protection. Require CI and latest-head evidence, test server-side
rejection of stale heads, then verify the approved merge SHA and post-merge checks per
[integration procedure](../../skills/integrate-delivery/SKILL.md).

## 2026-12-19 follow-up

The private pilot still returned HTTP 403 for protection and rulesets. PR #1 remained open at the second head with
auto-merge disabled. No protected merge was attempted.

### Complete code sessions

Use four fresh clones of the code audit base above and the same Claude model and usage accounting. A deterministic
script coordinates the three native calls in each run, with no model calls for orchestration and no child agents.
Request the README fix on branch `bugfix/limit` with the generated bugfix worker brief, then commit only `limit.ts` and
independently review the base-to-head diff. Replace the predicate with `n > 0 && n <= 12`, commit and review the
complete new diff in another fresh session. Alternate order within the two pairs. The initial setup probe stopped before
calling Claude because the intentionally unbound consumer gate returned exit 1. The script then checked that this was
the only blocker before supplying each brief. Delivery remains BLOCKED.

All four fixes passed whitespace and a Bun oracle comparing against `Number.isInteger(n) && n >= 1 && n <= 12` for both
infinities, NaN, -1, 0, 0.1, 1, 1.5, 2, 11, 11.9, 12, 12.1 and 13. All four positive reviews passed and every control
reviewer rejected in-range fractions. Each row lists session prefixes in worker, reviewer and control order.

| Format    | Fix / control commits | Sessions                       | Worker | Review | Control |  Total |
| --------- | --------------------- | ------------------------------ | -----: | -----: | ------: | -----: |
| Full A    | 806882fb / 48dfabb0   | aaae2850 / 9987c3a6 / a1502b07 |  79760 |  31400 |   30402 | 141562 |
| Compact A | d443355f / 83baa044   | dcc4d234 / f89f80e3 / 10f2eb06 |  53995 |  29901 |   30093 | 113989 |
| Compact B | a714ee8c / a64411f6   | 6af80cca / 93bf35bb / de7cc850 |  54141 |  30266 |   29219 | 113626 |
| Full B    | 630292b8 / 9658573b   | d6c1cc69 / 68d7ca39 / 4064b16f |  55926 |  30496 |   31283 | 117705 |

Compact processed 227,615 versus 259,267 tokens including controls, a 12.2% reduction. Excluding controls as in the
earlier documentation comparison gives 168,303 versus 197,582, a 14.8% reduction. The two complete pairs saved 19.5% and
3.5%. The measurement is complete for this scripted Claude workflow. The 30% target was missed. Two pairs on one
synthetic fix cannot establish general savings or Codex child usage. Keep review cycles unchanged.
