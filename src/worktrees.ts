import {execFileSync} from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {candidate} from './candidate';
import {checkLedger} from './diagnostics';
import {atomic, canonical, decode, digest, requireThat as req, validate, type Document} from './io';
import {verifiedMerge} from './verify';
import {configuration} from './lifecycle';

function git(root: string, ...args: string[]) {
  const bytes = execFileSync('git', ['--no-optional-locks', '--no-replace-objects', '-c', 'core.fsmonitor=false',
    '-c', 'core.hooksPath=/dev/null', ...args], {cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
      GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: ''}});
  return new TextDecoder('utf-8', {fatal: true}).decode(bytes);
}

function inventory(root: string) {
  req(git(root, 'rev-parse', '--show-prefix') === '\n', 'checkout-root-required');
  return git(root, 'worktree', 'list', '--porcelain', '-z').split('\0\0').filter(Boolean).map(record => {
    const fields = record.split('\0');
    const field = (key: string) => fields.find(v => v.startsWith(key + ' '))?.slice(key.length + 1);
    const flag = (key: string) => fields.some(v => v === key || v.startsWith(key + ' '));
    return {path: field('worktree')!, head: field('HEAD'), ref: field('branch'), locked: flag('locked'), prunable: flag('prunable')};
  });
}

export function startup(root: string) {
  if (!fs.existsSync(path.join(root, '.git'))) return;
  try {
    const rows = inventory(root);
    return {secondary: rows.length - 1, locked: rows.filter(r => r.locked).length,
      prunable: rows.filter(r => r.prunable).length, inspect: 'worktrees'};
  } catch {return {error: 'inventory-unavailable'};}
}

function github(root: string, branch: string, base: string, head: string) {
  const url = git(root, 'remote', 'get-url', 'origin').trim();
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w-]+)\/([\w.-]+?)(?:\.git)?$/.exec(url);
  req(match && !['.', '..'].includes(match[2]), 'unsupported-origin');
  const repo = match[1] + '/' + match[2];
  const query = new URLSearchParams({state: 'closed', head: match[1] + ':' + branch, base, per_page: '100'});
  const pulls = decode(execFileSync('gh', ['api', '--hostname', 'github.com', 'repos/' + repo + '/pulls?' + query],
    {cwd: root, timeout: 20000, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe']}));
  const matches = pulls.filter((pr: Document) => pr.state === 'closed' && pr.merged_at && pr.head.sha === head &&
    pr.head.ref === branch && pr.base.ref === base && [pr.head, pr.base].every(side =>
      side.repo?.full_name?.toLowerCase() === repo.toLowerCase()) && /^[a-f0-9]{40}$/.test(pr.merge_commit_sha) &&
    Number.isSafeInteger(pr.number) && pr.number > 0);
  req(matches.length === 1, 'no-unique-merged-pr');
  return {mergeCommit: matches[0].merge_commit_sha, pullRequest: 'https://github.com/' + repo + '/pull/' + matches[0].number};
}

const inside = (parent: string, child: string) => child === parent || child.startsWith(parent + path.sep);
function clean(dir: string, base: string, task: Document, common: string) {
  req(fs.lstatSync(path.join(dir, '.git')).isFile() &&
    git(dir, 'rev-parse', '--path-format=absolute', '--git-common-dir') === common, 'wrong-repository');
  req(fs.realpathSync(dir) === dir && git(dir, 'symbolic-ref', 'HEAD').trim() === 'refs/heads/' + task.branch, 'checkout-mismatch');
  const admin = git(dir, 'rev-parse', '--absolute-git-dir').trimEnd();
  for (const name of ['MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'rebase-apply', 'rebase-merge', 'sequencer', 'BISECT_START', 'index.lock'])
    req(!fs.existsSync(path.join(admin, name)), 'operation-in-progress');
  // Git can skip nested repository metadata. Reject every extra entry, including ignored files.
  const tracked = new Set(git(dir, 'ls-files', '-z').split('\0').filter(Boolean));
  function walk(prefix: string) {
    for (const entry of fs.readdirSync(path.join(dir, prefix), {withFileTypes: true})) {
      const name = prefix + entry.name;
      if (name === '.git') continue;
      req(entry.name.toLowerCase() !== '.git', 'nested-repository');
      if (entry.isDirectory()) walk(name + '/');
      else req(entry.isFile() && tracked.delete(name), 'untracked-or-ignored');
    }
  }
  walk('');
  req(!tracked.size, 'missing-tracked-file');
  const check = candidate(dir, base, '');
  req(check.identity.head === task.candidate && !check.dirty.length, 'dirty-or-changed');
  return check.tip;
}

export function worktrees(root: string, remote = false, token?: string): Document {
  const project = configuration(root), {config, target, source, effective} = project;
  root = target.root;
  const rows = inventory(root), file = config.state.tasks;
  const common = git(root, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  const journal = path.join(common.slice(0, -1), 'repo-workflow-cleanup.json');
  const pending = fs.existsSync(journal);
  const original = file ? target.text(file) : '';
  const ledger = file ? decode(original) : {schemaVersion: 1, tasks: []};
  validate(source, 'tasks', ledger);
  const tasks: Document[] = ledger.tasks;
  const blocked = checkLedger(root, tasks, effective.execution).findings.some(f => f.result === 'BLOCKED');
  const {base, integration} = effective.delivery;
  const resolve = (t: Document) => {
    const dir = path.resolve(root, t.worktree || '.');
    return fs.existsSync(dir) ? fs.realpathSync(dir) : dir;
  };
  const entries = rows.map((row, i): Document => {
    const dir = row.path;
    const keep = (reason: string) => ({...row, action: 'keep', reason});
    if (!i || inside(dir, root) || inside(dir, process.cwd())) return keep('protected-checkout');
    if (row.locked || row.prunable || !row.ref || row.ref === 'refs/heads/' + base) return keep('protected-ref-or-path');
    if (rows.some(other => other !== row && inside(dir, other.path))) return keep('nested-worktree');
    const owners = tasks.filter(t => resolve(t) === dir || t.branch && row.ref === 'refs/heads/' + t.branch);
    if (owners.length !== 1) return keep('unowned-or-shared');
    const [task] = owners;
    if (!task.worktree || resolve(task) !== dir || row.ref !== 'refs/heads/' + task.branch ||
        !task.candidate || row.head !== task.candidate || task.cleanup) return keep('identity-mismatch');
    const external = integration === 'pr' && task.stage === 'pr-open';
    if (pending || blocked || !task.owner?.trim() || task.blocker || !(external || task.stage === 'done')) return keep('ledger-not-ready');
    if (!base || tasks.some(t => t !== task && inside(dir, resolve(t)))) return keep('protected-assignment');
    try {
      const proof: Document = remote && integration !== 'direct-merge' ? github(root, task.branch, base, task.candidate) : {};
      if (external && !proof.pullRequest) return keep('remote-required');
      const tip = clean(dir, base, task, common);
      if (!proof.pullRequest) {
        if (integration === 'direct-merge' && effective.delivery.mergeMethod !== 'merge') {
          const report = verifiedMerge(project, task, dir, ledger.features?.find((f: Document) => f.id === task.feature));
          req(/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(report.mergeCommit) && report.mergeCommit !== report.candidate.base, 'missing-merge-proof');
          git(root, 'merge-base', '--is-ancestor', report.candidate.base, report.mergeCommit);
          git(root, 'merge-base', '--is-ancestor', report.mergeCommit, tip);
          req(git(root, 'rev-parse', report.mergeCommit + '^{tree}') === git(root, 'rev-parse', row.head + '^{tree}'), 'different-tree');
          proof.mergeCommit = report.mergeCommit;
        } else git(root, 'merge-base', '--is-ancestor', task.candidate, tip);
        proof.baseTip = tip;
      }
      const {dev, ino, birthtimeMs} = fs.statSync(dir);
      const plan = {root, ...row, dev, ino, birthtimeMs, task: task.id, base, tip, proof, ledger: digest(original), config: digest(canonical(config))};
      return {...row, action: 'remove', task: task.id, proof, tip, token: digest(canonical(plan))};
    } catch (e) {
      const reason = e instanceof Error ? e.message : '';
      return keep(/^[a-z-]+$/.test(reason) ? reason : 'unverified');
    }
  });
  if (token === undefined) return {dryRun: true, entries, ...(pending ? {journal, findings: [{code: 'cleanup-interrupted', result: 'BLOCKED'}]} : {})};
  const item = entries.find(e => e.action === 'remove' && e.token === token);
  req(item, 'stale-or-unsafe-cleanup');
  const task = tasks.find(t => t.id === item.task)!;
  const name = target.track(file);
  const receipt = {...item.proof, head: item.head, removedAt: new Date().toISOString()};
  task.cleanup = receipt;
  validate(source, 'tasks', ledger);
  fs.writeFileSync(journal, canonical({name, task: task.id, path: item.path, receipt}), {flag: 'wx', mode: 0o600});
  let attempted = false;
  try {
    req(clean(item.path, base, task, common) === item.tip && target.text(file) === original &&
      canonical(inventory(root)) === canonical(rows) && canonical(target.json('.repo-workflow.json')) === canonical(config), 'cleanup-input-changed');
    attempted = true;
    git(root, 'worktree', 'remove', '--', item.path);
    req(target.text(file) === original, 'ledger-changed-see-cleanup-journal');
    atomic(name, canonical(ledger), fs.statSync(name).mode & 0o777);
    fs.unlinkSync(journal);
    return {dryRun: false, removed: item.path, task: task.id, receipt};
  } finally {
    if (!attempted) fs.unlinkSync(journal);
  }
}
