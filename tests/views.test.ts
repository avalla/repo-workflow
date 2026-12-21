import {afterEach, expect, test} from 'bun:test';
import * as fs from 'node:fs';
import {tmpdir} from 'node:os';
import {canonical, digest, SOURCE} from '../src/io';
import {usage} from '../src/usage';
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

test('React and TypeScript guides install independently and stay outside inline briefs', () => {
  const {root, config, save} = fixture('mixed-monorepo');
  const select = (name: string, component: string) => config.components[component].profiles.push({
    id: 'technology-' + name, version: '0.1.0', scope: 'component:' + component,
  });
  const brief = (name: string) => context(root, 'principal', undefined, ['apps/' + name + '/index.ts']);
  const gates = brief('web').gates;
  select('typescript', 'worker'); save(); apply(plan(root), root);
  const docs = root + '/.repo-workflow/docs/';
  expect(fs.existsSync(docs + 'TYPESCRIPT.md')).toBe(true);
  expect(fs.existsSync(docs + 'REACT.md')).toBe(false);
  const js = fixture('web');
  js.config.components.main.stack = ['javascript'];
  js.config.components.main.profiles.push({id: 'technology-react', version: '0.1.0', scope: 'component:main'});
  js.save(); apply(plan(js.root), js.root);
  expect(fs.existsSync(js.root + '/.repo-workflow/docs/REACT.md')).toBe(true);
  expect(fs.existsSync(js.root + '/.repo-workflow/docs/TYPESCRIPT.md')).toBe(false);
  select('typescript', 'web'); select('react', 'web'); save(); apply(plan(root, 'update'), root);
  for (const file of ['TYPESCRIPT.md', 'REACT.md']) {
    expect(fs.readFileSync(docs + file)).toEqual(fs.readFileSync(SOURCE + '/docs/' + file));
    expect(JSON.stringify(brief('web').rules)).toContain(file);
  }
  expect(JSON.stringify(brief('worker').rules)).not.toContain('REACT.md');
  expect(JSON.stringify(brief('web'))).not.toContain('Review changed behavior');
  expect(brief('web').gates).toEqual(gates);
  expect(plan(root, 'update').changes).toHaveLength(0);
});

test('Airbnb guidance is opt-in and scoped without changing gates', () => {
  const {root, config, save} = fixture('mixed-monorepo');
  const brief = (component: string) => context(root, 'principal', undefined, ['apps/' + component + '/index.ts']);
  const before = brief('web');
  expect(JSON.stringify(before.rules)).not.toContain('Airbnb');
  config.components.web.profiles.push({id: 'technology-javascript', version: '0.1.0', scope: 'component:web'});
  save();
  apply(plan(root), root);
  const after = brief('web');
  expect(JSON.stringify(after.rules)).toContain('Airbnb');
  expect(JSON.stringify(brief('worker').rules)).not.toContain('Airbnb');
  expect(after.gates).toEqual(before.gates);
  expect(plan(root, 'update').changes).toHaveLength(0);
});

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
  expect(worker.documentation.report).toBe(config.state.evidence + '/web.md');
  for (const name of [config.state.current, config.state.map, config.state.roadmap, config.state.tasks]) {
    expect(context(root, 'worker', 'web', [name.toUpperCase()]).findings)
      .toContainEqual({code: 'principal-only:' + name, result: 'BLOCKED'});
  }
  const evidence = config.state.evidence;
  write([task, {...task, id: 'api', paths: [worker.documentation.report]}]);
  expect(context(root, 'worker', 'web').findings).toContainEqual({code: 'task-report-overlap:web:api', result: 'BLOCKED'});
  expect(context(root, 'worker', 'web', [evidence + '/api.md']).findings)
    .toContainEqual({code: 'reserved-report:api', result: 'BLOCKED'});
  config.state.evidence = 'docs'; save();
  write([{...task, id: 'status'}]);
  expect(context(root, 'worker', 'status').findings)
    .toContainEqual({code: 'principal-only:' + config.state.current, result: 'BLOCKED'});
  config.state.evidence = evidence; save(); write([task]);
  const summary = (reuse?: string) => context(root, 'worker', task.id, paths, true, reuse);
  fs.mkdirSync(root + '/apps/web/src', {recursive: true});
  fs.writeFileSync(root + '/' + paths[0], 'initial');
  for (const scope of [[], ['apps/web'], ['missing']]) {
    const id = context(root, 'worker', task.id, scope, true).contextId;
    expect(context(root, 'worker', task.id, scope, true, id).reused).toBe(false);
  }
  const first = summary();
  expect(summary()).toEqual(first);
  expect(first.findings).toEqual(worker.findings);
  expect(Object.keys(first.gates)).toEqual(Object.keys(worker.gates));
  expect(summary(first.contextId).reused).toBe(true);
  const other = context(root, 'reviewer', task.id, paths, true, first.contextId);
  expect(other.reused).toBe(false);
  expect(JSON.stringify(other)).not.toContain('author conclusion');
  fs.writeFileSync(root + '/' + paths[0], 'one');
  const second = summary(first.contextId);
  expect(second.reused).toBe(false);
  fs.writeFileSync(root + '/' + paths[0], 'two');
  expect(summary(second.contextId).reused).toBe(false);
  const current = summary();
  write([{...task, dependsOn: ['upstream']}]);
  expect(summary(current.contextId).reused).toBe(false);
  write([task]);
  const before = summary();
  config.review.external = {policy: 'required', provider: 'codex'}; save();
  expect(summary(before.contextId).reused).toBe(false);
  config.review = JSON.parse(fs.readFileSync(SOURCE + '/tests/fixtures/projects/mixed-monorepo.json', 'utf8')).review; save();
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

test('adaptive routing preserves gates in narrow briefs and escalates mixed scope', () => {
  const {root, config, save} = fixture();
  expect(inspect(root)).not.toHaveProperty('routing');
  config.state.tasks = 'tasks.json'; config.execution = {mode: 'orchestrated'};
  config.routing = [{path: 'docs', level: 'light'}, {path: 'src', level: 'standard'},
    ...['src/auth', 'src/payments', 'db/migrations'].map(path => ({path, level: 'critical'}))];
  config.gates[0].required = true;
  config.gates[0].applicability = {paths: ['src/auth'], components: [], tasks: []};
  config.approvals[0].applicability.tasks = [];
  save(); apply(plan(root), root);
  const route = (kind: string, ...paths: string[]) => inspect(root, kind, paths).routing!;
  expect(route('docs', 'docs/a.md').level).toBe('light');
  expect(route('feature', 'docs/a.md').level).toBe('standard');
  expect(route('feature', 'src/app.ts').level).toBe('standard');
  expect(route('release', 'docs/a.md').level).toBe('critical');
  for (const path of ['src/auth/a', 'src/payments/b', 'db/migrations/c', 'src', 'docs-old/a']) {
    const mixed = route('docs', 'docs/a.md', path);
    expect(mixed.level).toBe('critical');
    expect(mixed).toEqual(doctor(root, 'docs', [path, 'docs/a.md']).routing!);
  }
  const alias = inspect(root, 'docs', ['src/Auth/file.ts']);
  expect(alias.routing!.level).toBe('critical');
  expect(alias.gates['project/synthetic'].applicable).toBe(true);
  expect(route('docs').reasons).toContain('missing-paths');
  const write = (paths: string[]) => fs.writeFileSync(root + '/tasks.json', canonical({schemaVersion: 1, tasks: [{
    id: 'a', title: 'edit', kind: 'docs', acceptance: ['works'], paths, dependsOn: [], stage: 'reviewing',
    owner: 'writer', branch: 'docs/a', worktree: '../a', candidate: 'a'.repeat(40), evidence: [], blocker: null, reviewIterations: 1,
  }]}));
  write(['docs', 'src']);
  for (const role of ['principal', 'worker', 'reviewer']) {
    const b = context(root, role, 'a', ['docs/a.md']);
    expect(b.routing.level).toBe('critical');
    expect(b.routing.delegation).toBe('serialize-writes');
    expect(b.gates['project/synthetic'].required).toBe(true);
    expect(b.gates['project/independent-review'].required).toBe(true);
    expect(b.gates['project/approval-publish'].required).toBe(true);
    expect(b.gates).toEqual(context(root, role, 'a', ['src/auth/a', 'docs/a.md']).gates);
  }
  write(['docs']);
  const light = context(root, 'reviewer', 'a', ['docs/a.md']);
  expect(light.routing.delegation).toBe('one-writer');
  expect(light.gates['project/independent-review'].required).toBe(true);
  expect(light.gates['project/approval-publish'].required).toBe(true);
  expect(context(root, 'worker', 'a').routing.level).toBe('critical');
  config.routing.reverse(); save();
  expect(route('docs', 'src/auth/a').level).toBe('critical');
  config.routing[0].level = 'light'; save();
  expect(doctor(root).findings.some(f => f.code.startsWith('policy-update-required:'))).toBe(true);
  config.routing[0].bypass = true; save();
  expect(() => inspect(root)).toThrow();
});

test('usage aggregates exclusive invocations and blocks gaps without silently counting aggregates', () => {
  const {root} = fixture();
  const p = {id: 'p', role: 'principal', accounting: 'exclusive', children: ['w'], input: 1, cacheRead: 2,
    cacheWrite: 3, output: 4, toolTurns: 5, retries: 1};
  const w = {...p, id: 'w', role: 'worker', children: ['r']};
  const r = {...w, id: 'r', role: 'reviewer', children: []};
  const report = usage([r, p, w]);
  expect(report.total).toEqual({input: 3, cacheRead: 6, cacheWrite: 9, output: 12, toolTurns: 15, retries: 3, tokens: 30});
  expect(report.byRole.reviewer.tokens).toBe(10);
  expect(usage([p, {...w, input: null}]).findings.map(f => f.code)).toEqual(['missing-usage:w:input', 'missing-child:r']);
  for (const rows of [[p, p], [p, {...p, id: 'b'}], [{...p, accounting: 'inclusive'}],
    [{...p, children: []}, {...w, children: ['w']}], [{...p, unknown: true}], [{...p, retries: -1}]])
    expect(() => usage(rows)).toThrow();
  const file = root + '/usage.json';
  fs.writeFileSync(file, canonical([p, w]));
  expect(run(root, 'usage', '--file', file).code).toBe(1);
  fs.writeFileSync(file, canonical([p, w, r]));
  expect(run(root, 'usage', '--file', file).value).toEqual(report);
});
