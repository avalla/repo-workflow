import {afterEach, expect, test} from 'bun:test';
import {execFileSync} from 'node:child_process';
import * as fs from 'node:fs';
import {tmpdir} from 'node:os';
import {canonical, digest, SOURCE, type Document} from '../src/io';
import {docsLock} from '../src/docs-lock';
import {startup, worktrees} from '../src/worktrees';
import {candidatePolicy} from '../src/verify';
import {configuration} from '../src/lifecycle';

const dirs: string[] = [];
afterEach(() => {for (const dir of dirs.splice(0)) fs.rmSync(dir, {recursive: true, force: true});});
function fixture() {
  const parent = fs.realpathSync(fs.mkdtempSync(tmpdir() + '/cleanup-')); dirs.push(parent);
  const root = parent + '/project', dir = parent + '/feature one';
  fs.mkdirSync(root);
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Tester', '-c', 'user.email=test@example.org',
    '-c', 'commit.gpgSign=false', '-c', 'core.hooksPath=/dev/null', ...args], {cwd: root, encoding: 'utf8'}).trim();
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(root + '/.gitignore', '.env\n');
  git('add', '.'); git('commit', '-qm', 'base'); git('worktree', 'add', '-q', '-b', 'feature/test', dir);
  fs.writeFileSync(dir + '/a', 'new');
  git('-C', dir, 'add', '.'); git('-C', dir, 'commit', '-qm', 'feature');
  const head = git('-C', dir, 'rev-parse', 'HEAD');
  const config = JSON.parse(fs.readFileSync(SOURCE + '/tests/fixtures/projects/library-cli.json', 'utf8'));
  config.state.tasks = 'docs/tasks.json';
  config.execution = {mode: 'orchestrated'};
  config.delivery = {integration: 'pr', base: 'main'};
  fs.writeFileSync(root + '/.repo-workflow.json', canonical(config));
  fs.mkdirSync(root + '/docs');
  const file = root + '/docs/tasks.json';
  const task: Document = {id: 't', kind: 'docs', title: 'docs', acceptance: ['updated'], owner: 'writer', paths: ['a'],
    dependsOn: [], branch: 'feature/test', worktree: '../feature one', stage: 'done', candidate: head, reviewIterations: 1, evidence: [], blocker: null};
  const save = (...others: Document[]) => fs.writeFileSync(file, canonical({schemaVersion: 1, tasks: [task, ...others]}));
  save();
  const entry = () => worktrees(root).entries![1];
  return {parent, root, dir, file, task, save, git, head, entry};
}

test('cleanup plans pin the ledger and candidate, keep branches and record removal once', () => {
  const {root, dir, file, task, save, git, head, entry} = fixture();
  expect(startup(root)?.secondary).toBe(1);
  expect(entry().action).toBe('keep');
  git('merge', '--ff-only', head);
  const journal = root + '/.git/repo-workflow-cleanup.json';
  fs.writeFileSync(journal, '{}');
  expect(worktrees(root).findings[0].code).toBe('cleanup-interrupted');
  expect(entry().action).toBe('keep');
  fs.unlinkSync(journal);
  const token = entry().token;
  expect(token).toHaveLength(64);
  expect(fs.existsSync(dir)).toBe(true);
  task.title = 'changed'; save();
  expect(() => worktrees(root, false, token)).toThrow('stale');
  const current = entry().token;
  fs.writeFileSync(dir + '/.env', 'private');
  expect(() => worktrees(root, false, current)).toThrow('stale');
  fs.unlinkSync(dir + '/.env');
  expect(worktrees(root, false, current).removed).toBe(dir);
  expect(git('rev-parse', 'feature/test')).toBe(head);
  expect(JSON.parse(fs.readFileSync(file, 'utf8')).tasks[0].cleanup.head).toBe(head);
  expect(fs.existsSync(dir)).toBe(false);
  expect(() => worktrees(root, false, current)).toThrow('stale');
});

test('locked, active, shared, dirty, untracked and advanced worktrees stay protected', () => {
  const {dir, task, save, git, head, entry} = fixture();
  git('merge', '--ff-only', head);
  git('worktree', 'lock', dir); expect(entry().action).toBe('keep'); git('worktree', 'unlock', dir);
  task.stage = 'reviewing'; save(); expect(entry().action).toBe('keep');
  task.stage = 'done'; save({...task, id: 'other', stage: 'implementing'}); expect(entry().action).toBe('keep');
  save(); fs.writeFileSync(dir + '/extra', 'local'); expect(entry().action).toBe('keep'); fs.unlinkSync(dir + '/extra');
  fs.mkdirSync(dir + '/inner/.git', {recursive: true});
  expect(entry().reason).toBe('nested-repository');
  fs.rmSync(dir + '/inner', {recursive: true});
  fs.writeFileSync(dir + '/a', 'changed'); expect(entry().action).toBe('keep');
  git('-C', dir, 'add', 'a'); expect(entry().action).toBe('keep');
  git('-C', dir, 'commit', '-qm', 'later'); expect(entry().reason).toBe('identity-mismatch');
});

test('direct squash needs a matching verified merge tree and evidence', () => {
  const {root, git, task, head, save, entry} = fixture();
  const file = root + '/.repo-workflow.json', config = JSON.parse(fs.readFileSync(file, 'utf8'));
  config.delivery = {integration: 'direct-merge', mergeMethod: 'squash', base: 'main'};
  config.gates.push({...config.gates[0], id: 'merge', category: 'delivery', required: true, binding: null});
  config.approvals.push({id: 'merge', scope: 'project', applicability: {components: [], paths: [], tasks: []},
    authority: 'owner', policy: 'required'});
  fs.writeFileSync(file, canonical(config));
  const base = git('rev-parse', 'HEAD');
  const mergeCommit = git('commit-tree', head + '^{tree}', '-p', base, '-m', 'squash');
  git('merge', '--ff-only', mergeCommit);
  expect(entry().action).toBe('keep');
  task.evidence = ['merge.json']; save();
  fs.writeFileSync(root + '/log.txt', 'proof');
  const report = {gateId: 'merge', result: 'PASS', evidence: 'log.txt',
    verifiedAt: '2026-01-01T00:00:00Z', environment: 'local', observation: 'checked', reviewContext: null,
    candidate: {head, base, files: {a: digest('new')}, policy: candidatePolicy(configuration(root), task)},
    mergeCommit, postMergeChecks: true, artifactHash: digest('proof')};
  fs.writeFileSync(root + '/merge.json', canonical(report));
  expect(entry().action).toBe('keep');
  const resolved = {...report, findingsResolved: true, queueRequired: false};
  fs.writeFileSync(root + '/merge.json', canonical({...resolved, environment: 'other'}));
  expect(entry().action).toBe('keep');
  fs.writeFileSync(root + '/merge.json', canonical(resolved));
  expect(entry().action).toBe('remove');
  fs.writeFileSync(root + '/log.txt', 'changed');
  expect(entry().action).toBe('keep');
});

test('plain PR reconciliation requires exact GitHub merge evidence even for rewritten history', () => {
  const {parent, root, dir, file, task, save, git, head, entry} = fixture();
  task.stage = 'pr-open'; save();
  git('remote', 'add', 'origin', 'git@github.com:example/demo.git');
  expect(entry().reason).toBe('remote-required');
  const repo = {full_name: 'example/demo'};
  const pr = {state: 'closed', merged_at: '2026-01-01T00:00:00Z', number: 42, merge_commit_sha: 'a'.repeat(40),
    head: {repo, ref: task.branch, sha: head}, base: {repo, ref: 'main'}};
  fs.writeFileSync(parent + '/gh', '#!/bin/sh\ncat "$MOCK"\n', {mode: 0o755});
  const run = (data: unknown, ...args: string[]) => {
    fs.writeFileSync(parent + '/pr.json', canonical(data));
    const p = Bun.spawnSync([process.execPath, SOURCE + '/src/cli.tsx', 'worktrees', '--root', root, '--remote', ...args],
      {env: {...process.env, MOCK: parent + '/pr.json', PATH: parent + ':' + process.env.PATH}});
    if (p.exitCode) throw new Error(p.stderr.toString());
    return JSON.parse(p.stdout.toString());
  };
  for (const bad of [{merged_at: null}, {head: {...pr.head, sha: 'b'.repeat(40)}}, {base: {...pr.base, ref: 'other'}},
    {head: {...pr.head, repo: {full_name: 'fork/demo'}}}]) expect(run([{...pr, ...bad}]).entries[1].action).toBe('keep');
  const token = run([pr], '--dry-run').entries[1].token;
  expect(token).toHaveLength(64);
  expect(() => run([], '--remove', token)).toThrow('stale');
  expect(run([pr], '--remove', token).removed).toBe(dir);
  const saved = JSON.parse(fs.readFileSync(file, 'utf8')).tasks[0];
  expect(saved.stage).toBe('pr-open');
  expect(saved.cleanup.mergeCommit).toBe(pr.merge_commit_sha);
});

test('three parallel task reports survive serialized consolidation and stale plans fail closed', () => {
  const {root, parent, git} = fixture();
  fs.mkdirSync(root + '/docs/sessions');
  const status = root + '/docs/STATUS.md';
  fs.writeFileSync(status, 'existing\n');
  git('add', '.'); git('commit', '-qm', 'coordination');
  const ids = ['one', 'two', 'three'];
  const workers = ids.map(id => {
    const dir = parent + '/' + id;
    git('worktree', 'add', '-q', '-b', id, dir);
    fs.mkdirSync(dir + '/docs/sessions');
    fs.writeFileSync(dir + '/docs/sessions/' + id + '.md', id);
    git('-C', dir, 'add', '.'); git('-C', dir, 'commit', '-qm', id);
    return dir;
  });
  const initial = docsLock(root).revision;
  for (const [i, id] of ids.entries()) {
    git('merge', '--no-edit', id);
    expect(() => docsLock(root, {owner: id, acquire: initial})).toThrow('stale-docs-version');
    const {token} = docsLock(root, {owner: id, acquire: docsLock(root).revision});
    const other = workers[i];
    expect(docsLock(other).lock.owner).toBe(id);
    expect(() => docsLock(other, {owner: 'other', acquire: docsLock(other).revision})).toThrow('docs-lock-busy');
    expect(() => docsLock(other, {release: token})).toThrow('docs-lock-mismatch');
    expect(docsLock(root, {check: token}).checked).toBe(true);
    fs.appendFileSync(status, fs.readFileSync(root + '/docs/sessions/' + id + '.md', 'utf8') + '\n');
    expect(() => docsLock(root, {check: token})).toThrow('stale-docs-version');
    docsLock(root, {release: token});
    git('commit', '-qam', 'status ' + id);
  }
  expect(fs.readFileSync(status, 'utf8')).toBe('existing\none\ntwo\nthree\n');
  expect(fs.readdirSync(root + '/docs/sessions').sort()).toEqual(['one.md', 'three.md', 'two.md']);
});

test('docs lock pins base, index and map, serializes cleanup and requires exact recovery', () => {
  const {root, dir, git, head, entry} = fixture();
  git('merge', '--ff-only', head);
  const cleanup = entry().token;
  const start = () => docsLock(root, {owner: 'principal', acquire: docsLock(root).revision}).token;
  const token = start();
  expect(() => worktrees(root, false, cleanup)).toThrow('docs-lock-busy');
  expect(fs.existsSync(dir)).toBe(true);
  git('update-ref', 'refs/remotes/origin/main', head);
  expect(() => docsLock(root, {check: token})).toThrow('stale-docs-version');
  expect(() => docsLock(root, {recover: '0'.repeat(64)})).toThrow('docs-lock-mismatch');
  expect(docsLock(dir, {recover: token}).recovered).toBe(true);
  const second = start();
  expect(() => docsLock(root, {release: token})).toThrow('docs-lock-mismatch');
  fs.writeFileSync(root + '/REPO_GRAPH.md', 'new');
  expect(() => docsLock(root, {check: second})).toThrow('stale-docs-version');
  docsLock(root, {release: second});
  const third = start();
  git('add', 'REPO_GRAPH.md');
  expect(() => docsLock(root, {check: third})).toThrow('stale-docs-version');
  docsLock(root, {release: third});
  expect(docsLock(root).lock).toBeNull();
});
