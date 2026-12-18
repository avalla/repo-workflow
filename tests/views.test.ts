import {afterEach, expect, test} from 'bun:test';
import * as fs from 'node:fs';
import {tmpdir} from 'node:os';
import {canonical, digest, SOURCE} from '../src/io';
import {context, doctor, inspect} from '../src/cli';
import {plan, apply} from '../src/lifecycle';

const roots: string[] = [];
afterEach(() => {for (const root of roots.splice(0)) fs.rmSync(root, {recursive: true, force: true});});
function fixture(name = 'library-cli') {
  const root = fs.realpathSync(fs.mkdtempSync(tmpdir() + '/views-')); roots.push(root);
  const config = JSON.parse(fs.readFileSync(SOURCE + '/tests/fixtures/projects/' + name + '.json', 'utf8'));
  const save = () => fs.writeFileSync(root + '/.repo-workflow.json', canonical(config));
  save(); return {root, config, save};
}
function run(root: string, ...args: string[]) {
  const p = Bun.spawnSync([process.execPath, SOURCE + '/src/cli.tsx', '--root', root, ...args]);
  const text = (p.stdout.length ? p.stdout : p.stderr).toString();
  return {code: p.exitCode, text, value: JSON.parse(text)};
}

test('policy changes require update independently of managed edits and custom entry text', () => {
  const {root, config, save} = fixture();
  fs.writeFileSync(root + '/AGENTS.md', 'custom\n');
  apply(plan(root), root);
  const codes = () => doctor(root, 'docs', ['README.md']).findings.map(f => f.code);
  expect(codes()).toEqual([]);
  config.review.external = {policy: 'required', provider: 'codex'}; save();
  expect(codes()).toEqual(['policy-update-required:AGENTS.md', 'policy-update-required:.repo-workflow/effective.json']);
  apply(plan(root, 'update'), root);
  expect(codes()).toEqual([]);
  expect(fs.readFileSync(root + '/AGENTS.md', 'utf8')).toStartWith('custom\n');
  fs.appendFileSync(root + '/.repo-workflow/effective.json', ' ');
  expect(codes()).toEqual(['managed-content-drift:.repo-workflow/effective.json']);
});

test('compact output preserves diagnostics and exit codes, summary excludes only false gates', () => {
  const {root} = fixture(); apply(plan(root), root);
  for (const command of ['inspect', 'doctor']) {
    const args = [command, '--affected', 'src/main.ts'];
    const full = run(root, ...args, '--full'), compact = run(root, ...args, '--compact');
    expect(full.code).toBe(command === 'doctor' ? 1 : 0);
    expect(compact.code).toBe(full.code);
    expect(compact.value).toEqual(full.value);
    expect(compact.text.trim().split('\n')).toHaveLength(1);
    expect(compact.text.length).toBeLessThan(full.text.length * 0.8);
  }
  const short = run(root, 'doctor', '--summary', '--affected', 'src/main.ts');
  expect(short.code).toBe(1);
  expect(short.value.findings).toEqual([{code: 'unbound-gate:component:main/consumer', result: 'BLOCKED'}]);
  expect(short.value.gates['component:main/packaging']).toBeUndefined();
  expect(run(root, 'doctor', '--summary').value.gates['component:main/consumer'].applicable).toBeNull();
  expect(run(root, 'doctor', '--task', 'docs', '--affected', 'README.md').code).toBe(0);
});

test('review views identify the full plan, preserve conflicts and cannot be applied', () => {
  const {root} = fixture(), full = plan(root);
  const summary = run(root, 'plan', '--summary', '--compact');
  expect(summary.value.planId).toBe(digest(canonical(full)));
  expect(summary.value.changes).toHaveLength(full.changes.length);
  expect(summary.text.length).toBeLessThan(canonical(full).length / 5);
  const view = run(root, 'plan', '--file', 'AGENTS.md').value;
  expect(view.planId).toBe(summary.value.planId);
  expect(view.change).toEqual(full.changes.find(c => c.path === 'AGENTS.md'));
  for (const value of [view, summary.value]) expect(() => apply(value, root)).toThrow('stale-plan');
  expect(run(root, 'plan', '--file', 'missing').code).toBe(2);
  expect(run(root, 'apply', '--summary').code).toBe(2);
  expect(run(root, 'plan', '--summary', '--full').code).toBe(2);
  fs.mkdirSync(root + '/.repo-workflow');
  fs.writeFileSync(root + '/.repo-workflow/index.md', 'local');
  const conflict = run(root, 'plan', '--summary');
  expect(conflict.code).toBe(1); expect(conflict.value.conflicts).toEqual(plan(root).conflicts);
});

test('role briefs retain policy and diagnostics, isolate review and reject ambiguous assignments', () => {
  const {root, config, save} = fixture('mixed-monorepo');
  config.state.tasks = 'tasks.json'; config.execution = {mode: 'orchestrated'}; save();
  apply(plan(root), root);
  const task = {id: 'web', kind: 'bugfix', title: 'repair', acceptance: ['works'], paths: ['apps/web'],
    owner: 'writer', branch: 'bugfix/web', worktree: '../web', dependsOn: [], stage: 'reviewing',
    candidate: 'a'.repeat(40), evidence: ['docs/test.md'], blocker: 'author conclusion', reviewIterations: 1};
  const write = (tasks: unknown[]) => fs.writeFileSync(root + '/tasks.json', canonical({schemaVersion: 1, tasks}));
  write([task]);
  const paths = ['apps/web/src/a.ts'];
  const worker = context(root, 'worker', 'web', paths);
  expect(worker.task).toEqual(task);
  expect(worker.skill).toBe('debug-investigation');
  for (const [kind, skill] of Object.entries({feature: 'deliver-slice', docs: 'update-docs', research: null, release: 'software-versioning'})) {
    write([{...task, kind}]);
    const brief = context(root, 'worker', task.id, paths);
    expect(brief.skill).toBe(skill);
    expect(brief.route).toBe(config.workflow[kind]);
  }
  write([task]);
  expect(worker.route).toBe(config.workflow.bugfix);
  expect(worker.rules).toEqual(inspect(root).rules.filter((r: any) => r.scope !== 'component:worker'));
  expect(worker.rules.some((r: any) => r.scope === 'project')).toBe(true);
  expect(context(root, 'worker', 'web').rules).toEqual(inspect(root).rules);
  expect(context(root, 'principal').ledger).toHaveLength(1);
  const review = run(root, 'context', '--role', 'reviewer', '--task', 'web', '--affected', paths[0], '--compact');
  expect(review.text).not.toContain('author conclusion');
  expect(review.value.task.candidate).toBe(task.candidate);
  expect(review.value.task.evidence).toEqual(task.evidence);
  expect(review.value.findings).toEqual(doctor(root, 'bugfix', paths).findings);
  expect(review.value.gates).toEqual(worker.gates);
  expect(review.value.completion).toBe(false);
  expect(() => context(root, 'worker')).toThrow('task-id-required');
  expect(() => context(root, 'reviewer', 'missing')).toThrow('unknown-or-ambiguous-task');
  write([{...task, candidate: null}]);
  expect(context(root, 'reviewer', 'web').findings).toContainEqual({code: 'missing-review-candidate:web', result: 'BLOCKED'});
  write([task, task]);
  expect(() => context(root, 'worker', 'web')).toThrow('unknown-or-ambiguous-task');
});
