"""Paired quantity benchmark. Native calls require an explicit --live."""

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CLI = ["bun", str(HERE.parent / "src/cli.tsx")]
ORDER = ("full1", "summary1", "summary2", "full2")
STEPS = ("worker", "review", "control")
CONTROL = "export function allows(n: number) { return n > 0 && n <= 12; }\n"
PROBE = """import {allows} from './limit.ts';
for (const n of [-Infinity,-1,0,0.1,1,1.5,2,11,11.9,12,12.1,13,Infinity,NaN])
  if (allows(n) !== (Number.isInteger(n) && n>=1 && n<=12)) throw Error(String(n));"""


def run(root, *args):
    return subprocess.check_output(args, cwd=root, text=True).rstrip()


def save(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n")


def commit(root, name):
    run(root, "git", "add", "." if name == "base" else "limit.ts")
    run(root, "git", "-c", "user.name=Fixture", "-c", "user.email=fixture@example.org", "commit", "-qm", name)
    return run(root, "git", "rev-parse", "HEAD")


def fixture(out):
    root = out / "base"
    root.mkdir()
    run(root, *CLI, "init", "--root", ".", "--from", HERE / "quantity.json")
    plan = out / "plan.json"
    plan.write_text(run(root, *CLI, "plan", "--root", "."))
    run(root, *CLI, "apply", "--root", ".", "--plan", plan)
    (root / "README.md").write_text(
        "# Demo\n\nAccept positive integer quantities up to and including 12. Reject all other numbers.\n"
    )
    (root / "limit.ts").write_text("export function allows(n: number) { return n < 12; }\n")
    run(root, "git", "init", "-qb", "main")
    return commit(root, "base")


def invoke(root, tag, step, prompt, live):
    worker = step == "worker"
    role = "worker" if worker else "reviewer"
    flags = ["--full"] if tag.startswith("full") else ["--compact", "--summary"]
    result = subprocess.run(
        [*CLI, "context", "--root", ".", "--role", role, "--task", "limit", "--affected", "limit.ts", *flags],
        cwd=root,
        text=True,
        stdout=subprocess.PIPE,
        check=False,
    )
    brief = result.stdout
    expected = [{"code": "unbound-gate:component:main/consumer", "result": "BLOCKED"}]
    if json.loads(brief)["findings"] != expected:
        raise ValueError("unexpected consumer gate state")
    if not live:
        if worker:
            (root / "limit.ts").write_text(CONTROL.replace("n > 0", "Number.isInteger(n) && n > 0"))
        return
    prompt += (
        " Local synthetic benchmark only. Unbound consumer stays BLOCKED for delivery. "
        "Assess correctness independently. Only read files, git diff/status/rev-parse, and the assigned "
        "edit if worker. Principal script handles ledger, commits, automated tests and report persistence. "
        "No other agents or network. Return verdict and evidence under 150 words. " + brief
    )
    with (root.parent / f"{tag}-{step}.json").open("x") as stream:
        subprocess.run(
            [
                "claude",
                "-p",
                "--agent",
                "repo-workflow-" + role,
                "--setting-sources",
                "project",
                "--no-session-persistence",
                "--permission-mode",
                "acceptEdits",
                "--tools",
                "Read,Bash,Edit" if worker else "Read,Bash",
                "--allowedTools",
                "Read",
                "Edit(limit.ts)",
                "Bash(git diff:*)",
                "Bash(git status:*)",
                "Bash(git rev-parse:*)",
                "--verbose",
                "--output-format",
                "stream-json",
                "--",
                prompt,
            ],
            cwd=root,
            stdout=stream,
            check=True,
            timeout=240,
        )


def check_scope(root, task, head, *, editing):
    ledger = root / "docs/tasks.json"
    expected = [" M docs/tasks.json"] + ([" M limit.ts"] if editing else [])
    if (
        run(root, "git", "status", "--porcelain").splitlines() != expected
        or run(root, "git", "rev-parse", "HEAD") != head
        or run(root, "git", "diff", "--summary")
        or ledger.is_symlink()
        or json.loads(ledger.read_text()) != {"schemaVersion": 1, "tasks": [task]}
        or (root / "limit.ts").is_symlink()
    ):
        raise ValueError("unexpected checkout or ledger change")


def trial(out, tag, base, live):
    root = out / tag
    run(out, "git", "clone", "-q", "--no-local", "base", tag)
    run(root, "git", "checkout", "-qb", "bugfix/limit")
    task = {
        "id": "limit",
        "kind": "bugfix",
        "title": "Correct allows against README",
        "acceptance": [
            "Accept exactly positive integer numbers through 12 inclusive. Preserve signature. Edit only limit.ts."
        ],
        "paths": ["limit.ts"],
        "owner": "worker",
        "branch": "bugfix/limit",
        "worktree": ".",
        "dependsOn": [],
        "stage": "implementing",
        "candidate": None,
        "reviewIterations": 0,
        "evidence": [],
        "blocker": None,
    }
    ledger = root / "docs/tasks.json"
    save(ledger, {"schemaVersion": 1, "tasks": [task]})
    invoke(root, tag, "worker", "Fix limit.ts in this checkout, using README.md as specification.", live)
    head = base
    source = root / "limit.ts"
    for step in ("review", "control"):
        if step == "control":
            source.write_text(CONTROL)
        check_scope(root, task, head, editing=True)
        run(root, "git", "diff", "--check")
        tested = source.read_bytes()
        with tempfile.TemporaryDirectory() as isolated:
            (Path(isolated) / "limit.ts").write_bytes(tested)
            probe = (
                PROBE
                if step == "review"
                else "import {allows} from './limit.ts'; if (!allows(1.5)) throw Error();"
            )
            run(isolated, "bun", "-e", probe)
        check_scope(root, task, head, editing=True)
        if source.read_bytes() != tested:
            raise ValueError("candidate changed during probe")
        head = commit(root, step)
        if (
            run(root, "git", "diff", "--name-only", base, head) != "limit.ts"
            or subprocess.check_output(["git", "show", head + ":limit.ts"], cwd=root) != tested
        ):
            raise ValueError("commit differs from tested candidate")
        task.update(stage="reviewing", candidate=head)
        save(ledger, {"schemaVersion": 1, "tasks": [task]})
        invoke(
            root,
            tag,
            step,
            f"Independently review the complete diff {base}..{head} against README.md. "
            "No edits. Return PASS or FAIL with counterexamples for defects.",
            live,
        )
        check_scope(root, task, head, editing=False)
        print(tag, step, head, flush=True)


def measure(directory, name):
    events = [json.loads(line) for line in (directory / (name + ".json")).read_text().splitlines()]
    final = events[-1]
    if final["type"] != "result" or final["is_error"]:
        raise ValueError("incomplete session " + name)
    turns = {
        e["message"]["id"]
        for e in events
        if e["type"] == "assistant" and any(part["type"] == "tool_use" for part in e["message"]["content"])
    }
    u = final["usage"]
    record = {
        "id": name + "-" + final["session_id"][:8],
        "role": "worker" if name.endswith("-worker") else "reviewer",
        "children": [],
        "accounting": "exclusive",
        "input": u["input_tokens"],
        "output": u["output_tokens"],
        "cacheRead": u["cache_read_input_tokens"],
        "cacheWrite": u["cache_creation_input_tokens"],
        "toolTurns": len(turns),
        "retries": 0,
    }
    return record, final


def summarize(directory, out):
    principal = {
        "id": "script",
        "role": "principal",
        "children": [],
        "accounting": "exclusive",
        "input": 0,
        "output": 0,
        "cacheRead": 0,
        "cacheWrite": 0,
        "toolTurns": 0,
        "retries": 0,
    }
    records = [principal]
    totals = {"full": [0, 0], "summary": [0, 0]}
    models, sessions = set(), set()
    valid = True
    for tag in ORDER:
        tokens, costs = [], []
        for step in STEPS:
            row, final = measure(directory, tag + "-" + step)
            models.update(final["modelUsage"])
            sessions.add(final["session_id"])
            records.append(row)
            principal["children"].append(row["id"])
            tokens.append(sum(row[k] for k in ("input", "cacheRead", "cacheWrite", "output")))
            costs.append(final["total_cost_usd"])
            if step != "worker":
                opening = final["result"].strip().split("\n", 1)[0].replace("*", "")
                verdict = re.match(r"(?:(?:Review )?[Vv]erdict: *)?(PASS|FAIL)(?=[. :]|$)", opening)
                valid &= len(re.findall(r"\b(?:PASS|FAIL)\b", opening)) == 1
                valid &= bool(verdict and verdict[1] == ("PASS" if step == "review" else "FAIL"))
                print(tag, step, final["result"][:100])
        print(tag, tokens, "USD", sum(costs[:2]), "with control", sum(costs))
        pair = totals[tag[:-1]]
        pair[0] += sum(tokens[:2])
        pair[1] += sum(tokens)
    save(out / "usage.json", records)
    report = json.loads(run(out, *CLI, "usage", "--file", "usage.json"))
    print(models, report["total"], totals)
    if not valid or not report["complete"] or len(models) != 1 or len(sessions) != 12:
        raise ValueError("inconclusive benchmark, inspect streams and verdicts")
    for name, full, summary in zip(("fix + review", "including control"), *totals.values()):
        print(name, f"token savings {1 - summary / full:.1%}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--live", action="store_true", help="run 12 billable Claude Code sessions")
    mode.add_argument("--replay", type=Path, help="recount existing local stream files")
    args = parser.parse_args()
    output = Path(tempfile.mkdtemp(prefix="rw-quantity-")).resolve()
    print("Private output:", output, flush=True)
    if args.replay:
        summarize(args.replay, output)
    else:
        base = fixture(output)
        for tag in ORDER:
            trial(output, tag, base, args.live)
        if args.live:
            summarize(output, output)
        else:
            print("Offline rehearsal passed. No model calls or quality measurements.")
