// Optional offline measurement. Only the tokenizer needs Python. All CLI calls use disposable fixtures.
import {mkdtempSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {deepStrictEqual, ok} from 'node:assert';
import {SOURCE} from '../src/io';

const samples: Record<string, string[]> = {};
for (const name of ['library-cli', 'web', 'unreal', 'mixed-monorepo']) {
  const root = mkdtempSync(tmpdir() + '/workflow-cost-');
  try {
    copyFileSync(SOURCE + '/tests/fixtures/projects/' + name + '.json', root + '/.repo-workflow.json');
    const run = (...args: string[]) => {
      const p = Bun.spawnSync([process.execPath, SOURCE + '/src/cli.tsx', '--root', root, ...args]);
      ok(p.exitCode === 0, p.stderr.toString());
      return p.stdout.toString();
    };
    const args = ['inspect', '--affected', name === 'mixed-monorepo' ? 'apps/web/src/main.ts' : 'src/main.ts'];
    const full = run(...args), compact = run(...args, '--compact');
    deepStrictEqual(JSON.parse(full), JSON.parse(compact));
    const plan = run('plan'), summary = run('plan', '--summary', '--compact');
    const original = JSON.parse(plan), view = JSON.parse(summary);
    deepStrictEqual(view.conflicts, original.conflicts);
    deepStrictEqual(view.diagnostics, original.diagnostics);
    deepStrictEqual(view.changes.map((c: any) => c.path), original.changes.map((c: any) => c.path));
    samples[name] = [full, compact, plan, summary];
  } finally { rmSync(root, {recursive: true, force: true}); }
}
const tokenizer = Bun.spawnSync(['python3', '-c', [
  'import json,sys,tiktoken',
  'enc=tiktoken.get_encoding("o200k_base")',
  'print(json.dumps({k:[len(enc.encode_ordinary(s)) for s in v] for k,v in json.load(sys.stdin).items()}))',
].join('\n')], {stdin: Buffer.from(JSON.stringify(samples))});
ok(tokenizer.exitCode === 0, tokenizer.stderr.toString());
const counts: Record<string, number[]> = JSON.parse(tokenizer.stdout.toString());
console.log('fixture inspect compact plan manifest');
for (const [name, [full, compact, plan, summary]] of Object.entries(counts)) {
  console.log(name, full, compact, plan, summary);
  ok(compact <= full * 0.7 && summary <= plan * 0.2, 'output budget exceeded: ' + name);
}
