# M14 — Real project qualification, 2026-12-19

The owner authorized local historical replay on disposable copies of both projects. No source adoption, shared services,
remote delivery or publication. These results qualify the selected scenarios only. M5 and M9 retain their own gates.

## Matrix

| Project and scenario                             | Base → candidate                | Observed acceptance and recovery                                                                                                                                             | Independent review               | Measured time                                 |
| ------------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------- |
| Agile Factory Next, minimum ratio evidence       | 0de6e7b3 → 3abc758c             | Parent production files with final tests gave 19 pass and one expected failure. Nine operations without standards could lend evidence to one ratio. Fixed suite green.       | PASS                             | 65 ms control, candidate shared below         |
| Agile Factory Next, operation duration estimates | 66ec9630 → 3abc758c             | 64/64 across seven files including the fix. Core statistics and prediction, data readers and worker snapshot through apply, duplicate job and failure handling. SQL doubles. | PASS with metric caveat          | 579 ms total                                  |
| Ledgerly, inline results                         | a9e5e597 → 7eea489e             | Parent component with final tests gave 36 pass and one empty slot failure. Fixed 37/37. Offline Chrome passed both widths.                                                   | PASS                             | 3.20 s control, 729 ms fixed, 3.929 s browser |
| Agile Factory Next, enum migration refactor      | 63ac96d8 → 57669d09             | All 11 ordered labels identical after rollback and replay. Competing write timed out, retry succeeded.                                                                       | PASS for type definitions        | 756 ms migration, 2.385 s contention          |
| Workflow fixtures, synthetic                     | Current local M10–M13 workspace | 4/4, 43 assertions. Interrupted install resumed or rolled back, competing recovery excluded, overlapping ownership blocked.                                                  | Separate from application review | 6.61 s                                        |

Independent reviewer `/root/m10review` inspected the scoped historical diffs and test logs read-only. The reviewer did
not rerun the applications. With ten distinct items sharing a process and center and only one standard, a level can
exist while every prediction falls back to standard. `keysOnStandard` counts keys lacking a qualifying level. Do not use
it to measure actual prediction coverage.

Times are single Bun runner or shell wall times. They exclude installation, authoring, review and setup. One failed
browser harness launch (10.886 s) mixed development JSX with production React. Rebuilding with `--production` fixed it
without touching application code. Two expected regression failures, one harness correction and zero application edits
during replay. Historical delivery time, escaped defects, tokens and monetary cost per accepted change are unknown. No
efficiency comparison follows from these samples.

## Reproduction and isolation

Use a fresh private `D=$(mktemp -d /tmp/rw-m14.XXXXXX)`, export D and clone each authorized local repository with
`git clone --no-local --no-checkout` into `$D/af` and `$D/ledger`. Remove origin, detach at the indicated head and run
`bun install --ignore-scripts --frozen-lockfile` in each copy with Bun 1.4.0. Never copy credentials or environment
files. Verify these Git identities in order (feature base, fix parent, head, migration parent and head, Ledgerly parent
and head).

```text
66ec963031ea8683fc4788061ab432460727c9ff
0de6e7b3c51ffaa27e7a3b6c34784d4ba6eca282
3abc758ccdbc2f44deb5cd1083289bc26fb60e42
63ac96d8ef60d3d934938b6b2dc47606198d9214
57669d09e3ad4740804587c8f3447c501c168cf9
a9e5e597034b678fed79bbcac9e93a35f158c549
7eea489e715182ff5d32de0cdeed6a8dce147f62
```

- AF control. Restore only `packages/core/src/estimates/{estimator,types}.ts` from HEAD^ in the copy and run
  `bun test packages/core/src/estimates/estimator.test.ts`. Restore both from HEAD and run
  `bun test packages/core/src/estimates packages/data/src/estimates apps/worker/src/tasks/ml-estimate.test.ts`.
- Ledgerly control. From `apps/web` restore only `app/components/action-result.tsx` from HEAD^ and run
  `bun test test/inline-results.test.tsx`. Restore from HEAD and repeat.
- Synthetic recovery. From repo-workflow run
  `bun test tests/tool.test.ts tests/delivery.test.ts -t 'interrupted install|doctor validates the task ledger|recovery guard excludes'`.
- On interruption discard the affected clone and recreate it. Stop only the scratch cluster with its own pg_ctl before
  discarding D. Both clones finished clean and the server stopped.

## Browser probe

Install Playwright 1.66.1 and axe-core 4.14.1 in D. Save the first block in the Ledgerly copy as `apps/web/probe.tsx`.
From that directory run `bun build probe.tsx --outfile "$D/probe.js" --target browser --production`, then remove the
scratch entry. Run the second block as `node browser.mjs` in D. Chrome 159.0.8154.108 at 375 and 1280 pixels rendered no
empty wrapper, retained keyboard focus and exposed the error alert. Each error state had 19 passing axe rules, zero
violations and zero incomplete rules. This component harness omits product styles, full navigation and assistive
technology testing.

```tsx
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ActionResultContext, ActionResultMessage } from "./app/components/action-result";
function Probe() {
  const [failed, setFailed] = useState(false);
  return (
    <ActionResultContext.Provider
      value={{
        placement: { slot: "card" },
        seq: Number(failed),
        result: failed ? { ok: false, error: "Save failed" } : { ok: true },
      }}
    >
      <button onClick={() => setFailed(true)}>Save</button>
      <ActionResultMessage slot="card" />
    </ActionResultContext.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <RouterProvider router={createMemoryRouter([{ path: "/", element: <Probe /> }])} />,
);
```

```js
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const browser = await chromium.launch({ channel: "chrome" });
try {
  console.log(browser.version());
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, offline: true });
    page.on("pageerror", console.error);
    await page.setContent(
      '<!doctype html><html lang="en"><title>Result probe</title><body><main><h1>Settings</h1><div id="root"></div></main></body></html>',
    );
    await page.addScriptTag({ path: "probe.js" });
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") });
    const button = page.getByRole("button");
    await button.waitFor({ timeout: 3000 });
    assert.equal(await page.locator("[data-result-slot]").count(), 0);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.getByRole("alert").waitFor({ timeout: 3000 });
    assert.equal(await page.getByRole("alert").innerText(), "Save failed");
    assert(await button.evaluate((el) => document.activeElement === el));
    const result = await page.evaluate(() => axe.run());
    console.log(
      width,
      result.passes.length,
      result.incomplete.map((x) => x.id),
    );
    assert.deepEqual(
      result.violations.map((x) => x.id),
      [],
    );
    await page.close();
  }
} finally {
  await browser.close();
}
```

## PostgreSQL probes

On macOS arm64 use psql and `@embedded-postgres/darwin-arm64@17.12.0-beta.19` installed in D. Initialize once with
`"$D"/node_modules/@embedded-postgres/*/native/bin/initdb -D "$D/db" -U probe --no-locale -E UTF8 -A trust`. Run each
block with Bash in order. Trust is confined to the private socket directory with TCP disabled. Require the injected
division error, empty enum catalog after each rollback, identical catalog rows after commit and PASS. This covers the
two enums in the real types migration, excluding the full Supabase chain, policies, live data and production downgrade.

```bash
set -eu
cd "$D/af"
bin=$(echo "$D"/node_modules/@embedded-postgres/*/native/bin)
"$bin/pg_ctl" -D "$D/db" -l "$D/pg.log" -o "-h '' -k $D" -w start
trap '"$bin/pg_ctl" -D "$D/db" -m fast -w stop' EXIT
sql(){ psql -X -qAt -h "$D" -U probe -d postgres -v ON_ERROR_STOP=1 "$@"; }
sql -c 'select version(); create schema queue'
for f in 000000100_types 000000120_entities_queue; do
 git show "57669d0^:supabase/migrations/$f.sql" | grep -E '^CREATE TYPE (public."MemberRole"|queue."TaskStatus")'
done > "$D/old.sql"
git show 57669d0:supabase/migrations/000000100_types.sql > "$D/new.sql"
q="select n.nspname,t.typname,e.enumlabel from pg_enum e join pg_type t on t.oid=e.enumtypid join pg_namespace n on n.oid=t.typnamespace order by 1,2,e.enumsortorder"
sql -c BEGIN -f "$D/old.sql" -c "$q" -c ROLLBACK > "$D/old.out"
test "$(wc -l < "$D/old.out")" -eq 11
if sql -c BEGIN -f "$D/new.sql" -c 'select 1/0'; then exit 1; fi
test -z "$(sql -c "$q")"
sql -c BEGIN -f "$D/new.sql" -c "$q" -c ROLLBACK > "$D/new.out"
test -z "$(sql -c "$q")"
diff "$D/old.out" "$D/new.out"
sql -1 -f "$D/new.sql"
sql -c "$q" > "$D/replay.out"
diff "$D/old.out" "$D/replay.out"
echo PASS
```

The second probe uses a synthetic row with the real queue type. One session exits with an uncommitted write. Require a
lock timeout for the competitor, the original PENDING after disconnect, then DONE on one retry. Recreate the cluster
from scratch before repeating.

```bash
set -eu
bin=$(echo "$D"/node_modules/@embedded-postgres/*/native/bin)
"$bin/pg_ctl" -D "$D/db" -l "$D/pg.log" -o "-h '' -k $D" -w start
trap '"$bin/pg_ctl" -D "$D/db" -m fast -w stop' EXIT
sql(){ psql -X -qAt -h "$D" -U probe -d postgres -v ON_ERROR_STOP=1 "$@"; }
sql -c "create table queue.probe (s queue.\"TaskStatus\"); insert into queue.probe values ('PENDING')"
sql -c "begin; update queue.probe set s='FAILED'; select pg_sleep(2)" &
pid=$!
for i in {1..30}; do
 test "$(sql -c "select count(*) from pg_locks where relation='queue.probe'::regclass and granted and mode='RowExclusiveLock'")" = 1 && break
 sleep .03
done
write="set lock_timeout='100ms'; update queue.probe set s='DONE' where s='PENDING'"
if sql -c "$write" 2>"$D/error"; then exit 1; fi
grep 'lock timeout' "$D/error"
wait "$pid"
test "$(sql -c 'select s from queue.probe')" = PENDING
sql -c "$write"
test "$(sql -c 'select s from queue.probe')" = DONE
echo PASS
```
