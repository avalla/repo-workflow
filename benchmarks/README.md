# Quantity comparison

From the repository root with Python 3.10+, Git and Bun, run `bun install --frozen-lockfile` once. The default rehearsal
creates a disposable project and four clones, builds the briefs, checks a scripted fix on 14 inputs and confirms the
faulty control admits 1.5. It makes no model calls.

```sh
python3 benchmarks/quantity.py
python3 benchmarks/quantity.py --live
python3 benchmarks/quantity.py --replay /path/to/private-output
```

Only `--live` starts Claude Code. It needs an authenticated CLI and consumes up to 12 billable sessions. Use an isolated
environment suitable for executing model-written code. The temporary directory separates files but provides no sandbox.
Keep the local streams private. They may include prompts, paths and tool output. Remove the printed output directory
when finished. Replay reads the twelve original streams and creates a fresh accounting directory without rerunning
tests.

Compare full, summary, summary, full. Each clone gets one worker, a fresh reviewer for the fix and another for a
deliberately faulty control. The script stops on failed execution or oracle checks. It reports review labels from the
start of the first line and rejects missing or unexpected verdicts, mixed models and duplicate sessions. Inspect actual
diffs and reviewer counterexamples before accepting results. The unbound consumer must remain blocked.

Run `bun run cli usage --file /path/to/private-output/usage.json` for the exclusive totals. See the
[measured run](../docs/sessions/quantity-benchmark.md) and [published records](../docs/sessions/quantity-usage.json).
The original run reused an earlier fixture. The script regenerates the same task from [configuration](quantity.json)
with the current generator. Base hashes, installed guidance, CLI defaults, cache mix and model responses can vary.

## Paired independent reviews

```sh
python3 benchmarks/quantity.py --review-pair
python3 benchmarks/quantity.py --review-pair --live
python3 benchmarks/quantity.py --review-pair --replay /path/to/private-output
```

This isolates review cost. There is no model worker. The script builds four commits from one base and probes two correct
predicates and two faulty controls. Each gets two fresh reviewers on the same checkout with the same compact brief. The
live option starts eight billable sessions. The normal reviewer retrieves evidence. The packet reviewer gets the full
diff, Git identity and status, task ledger, README and review procedure up front with instructions to avoid redundant
reads. Both retain read tools and must report defects independently. Inspect counterexamples manually.

Replay checks session IDs, case directories and a common original run directory. It cannot authenticate the original
prompts or commits. Keep each experiment separate. The [paired results](../docs/sessions/review-pair.md) include the
earlier exploratory prompt and the current one. Only the current prompt runs with `--live`.
