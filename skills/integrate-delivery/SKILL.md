---
name: integrate-delivery
description:
  Integrate reviewed candidates one at a time and finish delivery as a PR, auto-merge or direct merge according to
  project configuration.
---

# integrate-delivery

Read delivery, gates, approvals and ledger (solo: record stages in status and evidence). Require local gates,
independent and configured external review PASS (NOT RUN only if optional). PR, merge and remote CI follow. Only the
owner approves merge.

1. Serialize: integrate one task at a time. Update from the current base, rebase or merge the task branch, resolve
   conflicts without discarding either side, and record the new candidate. If its diff changed or the base changed code
   it relies on, even without conflicts, the review no longer covers it; return the task to `reviewing`.
2. Verify locally: rerun applicable gates on the integrated candidate. Never report PASS from an earlier candidate.
3. Recheck the target before integration. On drift reconcile, revalidate and renew affected reviews. Finish per
   integration mode. Remote CI is verified on the exact pushed head; QUEUED, RUNNING, CANCELLED and SKIPPED are not
   PASS.
   - `pr`: push the branch when authorized and open a PR against `base`, then wait for its checks on that head. Record
     URL, base, head, checks, reviews and unresolved findings. Stop; merging is a separate owner decision. Stage
     `pr-open`.
   - `pr-auto-merge`: as `pr`; once those checks PASS, approval-merge is recorded and every other required gate is PASS,
     run `gh pr merge <url> --auto --<mergeMethod> --match-head-commit <sha>`; that pins only enabling. First record
     protection that blocks any head lacking this workflow's evidence (a required check, or owner-only code-owner
     approval of the latest push), else `merge` stays BLOCKED; on a head change run `gh pr merge <url> --disable-auto`.
     A merge queue must use `mergeMethod`. Queued is not merged; record the merge commit.
   - `direct-merge`: no PR; a base that requires a merge queue leaves it BLOCKED. With approval-merge recorded and every
     other required gate PASS (including CI on a pushed candidate branch when CI runs on branches), merge into `base`
     with `mergeMethod`, then confirm post-merge checks on `base`. Record base before, candidate head, merge commit and
     evidence.
4. Record merge, follow update-docs for shared updates, release docs-lock and verify done. On resume or after merge run
   `worktrees` (add `--remote` for authorized GitHub reads). With cleanup authority and exclusive access, repeat with
   `--remove <token>` per fresh plan. Keep branches.

Missing access, protection or approvals block delivery. Record why. Never bypass protection, force-push shared branches
or rewrite published history without explicit authority. Load core policy and profiles on demand.
