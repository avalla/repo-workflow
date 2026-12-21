import {afterEach, expect, test} from 'bun:test';
import {execFileSync} from 'node:child_process';
import * as fs from 'node:fs';
import {tmpdir} from 'node:os';
import {canonical, digest, SOURCE, type Document} from '../src/io';
import {context, doctor, verify} from '../src/cli';
import {apply, plan} from '../src/lifecycle';

const dirs: string[] = [];
afterEach(() => {for (const dir of dirs.splice(0)) fs.rmSync(dir, {recursive: true, force: true});});
function fixture(integration = 'pr', external = 'disabled', requireApproval = false) {
  const parent = fs.realpathSync(fs.mkdtempSync(tmpdir() + '/verify-')); dirs.push(parent);
  const root = parent + '/principal', checkout = parent + '/code';
  fs.mkdirSync(root);
  const config = JSON.parse(fs.readFileSync(SOURCE + '/tests/fixtures/projects/library-cli.json', 'utf8'));
  config.state.tasks = 'docs/tasks.json';
  config.execution = {mode: 'orchestrated'};
  config.delivery = {integration, base: 'main'};
  config.integrations.ci = 'build';
  config.commands['synthetic-check'].argv = ['touch', parent + '/ran'];
  config.gates[0].applicability = {tasks: ['docs', 'feature'], paths: [], components: []};
  config.gates[0].required = true;
  if (external !== 'disabled') config.review.external = {policy: external, provider: 'codex'};
  if (integration !== 'pr') config.delivery.mergeMethod = 'squash';
  if (integration !== 'pr' || requireApproval) {
    config.approvals.push({id: 'merge', scope: 'project', applicability: {components: [], paths: [], tasks: []},
      authority: 'owner', policy: 'required'});
  }
  const save = (name: string, value: any) => fs.writeFileSync(root + '/' + name, canonical(value));
  save('.repo-workflow.json', config); apply(plan(root), root);
  fs.cpSync(root, checkout, {recursive: true});
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Tester', '-c', 'user.email=test@example.org',
    '-c', 'commit.gpgSign=false', '-c', 'core.hooksPath=/dev/null', ...args], {cwd: checkout, encoding: 'utf8'}).trim();
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(checkout + '/old', 'old');
  git('add', '.'); git('commit', '-qm', 'base'); git('checkout', '-qb', 'docs/t');
  fs.unlinkSync(checkout + '/old'); fs.writeFileSync(checkout + '/new', 'new');
  git('add', '-A'); git('commit', '-qm', 'change');
  const head = git('rev-parse', 'HEAD');
  const task: Document = {id: 't', kind: 'docs', title: 'docs', acceptance: ['updated'], owner: 'writer', paths: ['old', 'new'],
    dependsOn: [], branch: 'docs/t', worktree: '../code', stage: 'reviewing', candidate: head, reviewIterations: 1, evidence: [], blocker: null};
  const features: Document[] = [], tasks = [task];
  const ledger = () => save(config.state.tasks, {schemaVersion: 1, tasks, ...(features.length ? {features} : {})});
  const check = (to = 'integrating') => {ledger(); return verify(root, checkout, 't', to);};
  const identity = check().candidate;
  fs.writeFileSync(root + '/log.txt', 'proof');
  function report(gateId: string, extra: Document = {}, name = gateId + '.json') {
    if (!task.evidence.includes(name)) task.evidence.push(name);
    save(name, {gateId, candidate: identity, result: 'PASS', evidence: 'log.txt', artifactHash: digest('proof'),
      verifiedAt: '2026-01-01T00:00:00Z', environment: 'local', observation: 'checked', reviewContext: null, ...extra});
  }
  const review = {independent: true, reviewContext: 'reviewer', findingsResolved: true};
  report('documentation-current'); report('synthetic'); report('independent-review', review);
  const ci = {scope: 'integration', provider: 'build', checkedHead: head};
  const pr = {checkedHead: head, url: 'https://example.org/pr/1', findingsResolved: true};
  return {root, checkout, parent, features, tasks, ledger, check, report, git, task, head, identity, review, ci, pr};
}

test('verify binds Git trees, untracked and staged files, task policy and artifacts', () => {
  const {check, checkout, identity, report, task, git, root} = fixture();
  expect(identity.files).toEqual({new: digest('new'), old: 'deleted'});
  expect(check().ready).toBe(true);
  report('documentation-current', {candidate: {...identity, files: {new: digest('new')}}});
  expect(check().gates['project/documentation-current'].result).toBe('STALE');
  report('documentation-current');
  task.acceptance.push('extra'); expect(check().gates['project/independent-review'].result).toBe('STALE'); task.acceptance.pop();
  fs.writeFileSync(checkout + '/other', 'dirty'); expect(check().dirty).toEqual(['other']);
  git('add', 'other'); expect(check().ready).toBe(false); git('reset', '-q'); fs.unlinkSync(checkout + '/other');
  fs.writeFileSync(checkout + '/new', 'dirty'); expect(check().ready).toBe(false); git('restore', 'new');
  fs.writeFileSync(checkout + '/new', 'revised'); git('commit', '-qam', 'revision');
  task.candidate = git('rev-parse', 'HEAD');
  expect(check().gates['project/independent-review'].result).toBe('STALE');
  expect(check().reviewFocus).toBe('full');
  git('reset', '--hard', identity.head); task.candidate = identity.head;
  report('synthetic', {artifactHash: digest('different')}); expect(check().ready).toBe(false); report('synthetic');
  git('commit', '--allow-empty', '-qm', 'new head'); task.candidate = git('rev-parse', 'HEAD');
  const repeat = check();
  const review = {independent: true, reviewContext: 'reviewer', findingsResolved: true};
  report('independent-review', {...review, candidate: {base: identity.base, files: identity.files}});
  expect(check().reviewFocus).toBe('full');
  report('independent-review', review);
  expect(repeat.reviewFocus).toBe('commit history and head-bound checks');
  expect(repeat.ready).toBe(false);
  task.acceptance.push('extra'); expect(check().reviewFocus).toBe('full'); task.acceptance.pop();
  fs.writeFileSync(checkout + '/other', 'dirty'); expect(check().reviewFocus).toBe('full'); fs.unlinkSync(checkout + '/other');
  expect(check().gates['project/independent-review'].result).toBe('STALE');
  git('reset', '--hard', identity.head); task.candidate = identity.head;
  git('branch', '-f', 'main', git('commit-tree', 'main^{tree}', '-m', 'different base'));
  expect(check().gates['project/independent-review'].result).toBe('STALE');
  fs.unlinkSync(root + '/synthetic.json'); expect(check().ready).toBe(false);
}, 60000);

test('CLI only reads, rejects stale, conflicting and self reviews and illegal transitions', () => {
  const {root, checkout, check, report, review, parent, task} = fixture();
  const run = (...args: string[]) => Bun.spawnSync([process.execPath, SOURCE + '/src/cli.tsx', 'verify', '--compact',
    '--root', root, '--checkout', checkout, '--task', 't', '--to', 'integrating', ...args]);
  check();
  task.worktree = '.'; expect(check().findings.map(f => f.code)).toContain('checkout-mismatch');
  task.worktree = '../code'; check();
  const before = fs.readFileSync(root + '/docs/tasks.json');
  const pass = run();
  expect(pass.exitCode).toBe(0);
  expect(JSON.parse(pass.stdout.toString())).toMatchObject({ready: true, authorized: false, completion: false, commandsExecuted: []});
  expect(fs.readFileSync(root + '/docs/tasks.json')).toEqual(before);
  expect(run('--affected', 'new').exitCode).toBe(2);
  report('independent-review', {...review, reviewContext: task.owner}); expect(run().exitCode).toBe(1);
  report('independent-review', review); expect(check('pr-open').ready).toBe(false);
  report('independent-review', {...review, result: 'FAIL'}, 'duplicate.json');
  expect(check().gates['project/independent-review'].result).toBe('CONFLICT');
  expect(fs.existsSync(parent + '/ran')).toBe(false);
}, 60000);

test('optional external review needs an explicit reason when unavailable', () => {
  const {check, report, task} = fixture('pr', 'optional');
  task.stage = 'external-review';
  expect(check().ready).toBe(false);
  report('external-review', {result: 'NOT RUN', observation: 'provider unavailable'});
  expect(check().ready).toBe(true);
  report('external-review', {result: 'FAIL'}); expect(check().ready).toBe(false);
}, 60000);

test('plain PR preserves an explicit project approval named merge', () => {
  const {check, report, task, ci, pr} = fixture('pr', 'disabled', true);
  task.stage = 'integrating'; report('pull-request', pr); report('ci', ci);
  expect(check('pr-open').ready).toBe(false);
  report('approval-merge', {authority: 'owner'});
  expect(check('pr-open').ready).toBe(true);
}, 60000);

test('PR needs exact-head CI and cannot authorize a merge', () => {
  const {task, check, report, ci, pr} = fixture();
  task.stage = 'integrating'; report('pull-request', pr);
  expect(check('pr-open').ready).toBe(false);
  for (const result of ['QUEUED', 'RUNNING', 'SKIPPED', 'CANCELLED', 'FAIL']) {
    report('ci', {...ci, result}); expect(check('pr-open').ready).toBe(false);
  }
  report('ci', {...ci, checkedHead: 'a'.repeat(40)}); expect(check('pr-open').ready).toBe(false);
  report('ci', ci); expect(check('pr-open').ready).toBe(true);
  task.stage = 'pr-open'; expect(check('merged').ready).toBe(false);
}, 60000);

for (const mode of ['pr-auto-merge', 'direct-merge']) test(mode + ' requires external review, approval and merge safeguards', () => {
  const {task, check, report, review, pr, ci, git, head} = fixture(mode, 'required');
  expect(check('external-review').ready).toBe(true);
  task.stage = 'external-review'; expect(check().ready).toBe(false);
  report('external-review', {...review, provider: 'wrong'}); expect(check().ready).toBe(false);
  report('external-review', {...review, provider: 'codex'}); expect(check().ready).toBe(false);
  report('external-review', {...review, provider: 'codex', reviewContext: 'external', verifiedAt: '2025-01-01T00:00:00Z'});
  expect(check().ready).toBe(false);
  report('external-review', {...review, provider: 'codex', reviewContext: 'external'}); expect(check().ready).toBe(true);
  task.stage = mode === 'direct-merge' ? 'integrating' : 'pr-open';
  if (mode !== 'direct-merge') report('pull-request', pr);
  report('ci', ci);
  const mergeCommit = git('commit-tree', head + '^{tree}', '-p', 'main', '-m', 'squashed');
  git('branch', '-f', 'main', mergeCommit);
  const merge = {mergeCommit, findingsResolved: true};
  report('merge', merge); report('approval-merge', {authority: 'owner'}); expect(check('merged').ready).toBe(false);
  report('merge', {...merge, protection: true, queueRequired: false, postMergeChecks: true});
  expect(check('merged').ready).toBe(true);
  report('merge', {...merge, mergeCommit: head, protection: true, queueRequired: false, postMergeChecks: true});
  expect(check('merged').findings.map(f => f.code)).toContain('merge-tip-mismatch');
  report('merge', {...merge, protection: true, queueRequired: false, postMergeChecks: true});
  task.stage = 'merged'; expect(check('done').ready).toBe(true);
  task.stage = mode === 'direct-merge' ? 'integrating' : 'pr-open';
  report('approval-merge', {authority: 'wrong'}); expect(check('merged').ready).toBe(false);
  task.evidence = task.evidence.filter((name: string) => name !== 'approval-merge.json');
  expect(check('merged').ready).toBe(false);
}, 60000);

test('feature specification through PR handoff requires current evidence per criterion', () => {
  const {root, features, tasks, ledger, check, task, report, review, ci, pr, git} = fixture();
  const gate = 'project/synthetic';
  const spec = {id: 'rename', need: 'Consumers need the new entry point', scope: 'Replace old with new',
    exclusions: 'No packaging changes', compatibility: 'Old path removed', rollback: 'Revert the rename',
    edgeCases: 'Existing old file', assumptions: ['No parallel readers'],
    decisions: [{question: 'Keep an alias?', owner: 'maintainer'}],
    criteria: [{id: 'add', requirement: 'new contains new', gate}, {id: 'remove', requirement: 'old is absent', gate}]};
  features.push(spec);
  Object.assign(task, {kind: 'feature', feature: 'rename', acceptance: ['add'], stage: 'verifying'});
  ledger();
  expect(doctor(root).findings.map(f => f.code)).toContain('unassigned-criterion:rename:remove');
  const worker = context(root, 'worker', 't', ['new']);
  expect(worker.specification).toEqual(spec);
  expect(worker.findings.some((f: Document) => f.code.startsWith('open-decision:rename:maintainer'))).toBe(true);
  expect(check('reviewing').coverage[1].status).toBe('UNASSIGNED');
  spec.decisions = [];
  const other = {...task, id: 'b', paths: ['other'], stage: 'abandoned', acceptance: ['remove']};
  tasks.push(other);
  expect(check('reviewing').coverage[1].status).toBe('UNASSIGNED');
  expect(doctor(root).findings.map(f => f.code)).toContain('unassigned-criterion:rename:remove');
  other.stage = 'planned';
  expect(check('reviewing').coverage[1]).toEqual({id: 'remove', tasks: ['b'], gate, status: 'OTHER-TASK'});
  other.stage = 'abandoned';
  other.acceptance = ['retired'];
  task.acceptance.push('remove');
  const candidate = check('reviewing').candidate;
  const criteria = ['add', 'remove'];
  report('documentation-current', {candidate});
  report('synthetic', {candidate, criteria: ['add']});
  expect(check('reviewing').ready).toBe(false);
  report('synthetic', {candidate, criteria});
  expect(check('reviewing').ready).toBe(true);
  task.stage = 'reviewing';
  report('independent-review', {...review, candidate, criteria: ['remove']});
  const partial = check();
  expect(partial.ready).toBe(false);
  git('commit', '--allow-empty', '-qm', 'repeat'); task.candidate = git('rev-parse', 'HEAD');
  expect(check().reviewFocus).toBe('full');
  git('reset', '--hard', candidate.head); task.candidate = candidate.head; ledger();
  expect(partial.coverage[0].review.result).toBe('UNCOVERED');
  expect(context(root, 'reviewer', 't').specification).toEqual(spec);
  report('independent-review', {...review, candidate, criteria});
  expect(check().ready).toBe(true);
  spec.criteria[0].requirement = 'new contains exactly three bytes';
  const changed = check();
  expect(changed.ready).toBe(false);
  expect(changed.coverage[0].verification.result).toBe('STALE');
  expect(changed.coverage[0].review.result).toBe('STALE');
  const current = {candidate: changed.candidate, criteria};
  report('synthetic', current); report('documentation-current', current);
  report('independent-review', {...review, ...current});
  expect(check().ready).toBe(true);
  task.stage = 'integrating';
  report('ci', {...ci, ...current}); report('pull-request', {...pr, ...current});
  const handoff = check('pr-open');
  expect(handoff.ready).toBe(true);
  expect(handoff.coverage[0]).toEqual({id: 'add', tasks: ['t'], gate,
    verification: {result: 'PASS', evidence: 'log.txt'}, review: {result: 'PASS', evidence: 'log.txt'}});
  spec.criteria[0].gate = 'project/independent-review';
  expect(check('pr-open').coverage[0].verification.result).toBe('INVALID-GATE');
  spec.need = 'x'.repeat(401);
  expect(() => check('pr-open')).toThrow('schema-validation: tasks');
}, 60000);

test('principal contributions preserve bounded worker paths and bind the final review', () => {
  const {checkout, git, task, check, report, review} = fixture();
  task.paths.push('docs/sessions/t.md');
  fs.mkdirSync(checkout + '/docs/sessions', {recursive: true});
  fs.writeFileSync(checkout + '/docs/sessions/t.md', 'local report');
  fs.appendFileSync(checkout + '/docs/STATUS.md', 'consolidated');
  git('add', '.'); git('commit', '-qm', 'handoff');
  task.candidate = git('rev-parse', 'HEAD');
  expect(check().findings).toContainEqual({code: 'outside-task-scope', result: 'BLOCKED'});
  task.principalPaths = ['docs/STATUS.md'];
  const candidate = check().candidate;
  report('documentation-current', {candidate}); report('synthetic', {candidate});
  report('independent-review', {...review, candidate});
  expect(check().ready).toBe(true);
  task.principalPaths.push('ROADMAP.md');
  expect(check().gates['project/independent-review'].result).toBe('STALE');
  task.principalPaths.push('docs/tasks.json');
  expect(check().findings).toContainEqual({code: 'invalid-principal-path:t', result: 'BLOCKED'});
});
