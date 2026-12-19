import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as fs from 'node:fs';
import {checked, digest, relative, requireThat as req} from './io';

// Compare raw blobs instead of invoking worktree filters through git status or diff.
export function candidate(root: string, branch: string, policy: string, frozenBase?: string) {
  const run = (...args: string[]) => spawnSync('git',
    ['--no-optional-locks', '--no-replace-objects', '-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null', ...args],
    {cwd: root, env: {PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: ''}, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024});
  const git = (...args: string[]) => {
    const p = run(...args);
    req(p.status === 0, 'git-read-failed:' + args[0]);
    return new TextDecoder('utf-8', {fatal: true}).decode(p.stdout);
  };
  req(git('rev-parse', '--show-prefix') === '\n', 'checkout-root-required');
  const revision = (ref: string) => git('rev-parse', '--verify', ref + '^{commit}').trim();
  const baseRef = 'refs/heads/' + branch, tip = revision(baseRef), head = revision('HEAD');
  const currentBranch = git('rev-parse', '--abbrev-ref', 'HEAD').trim();
  const base = frozenBase && frozenBase.length === head.length && /^[a-f0-9]+$/.test(frozenBase) ? frozenBase : tip;
  const ancestor = (commit: string) => run('merge-base', '--is-ancestor', base, commit).status === 0;
  const integrated = ancestor(head);
  const merged = tip !== base && ancestor(tip) && git('rev-parse', tip + '^{tree}') === git('rev-parse', head + '^{tree}');
  const tree = (ref: string) => new Map(git('ls-tree', '-rz', ref).split('\0').filter(Boolean).map(line => {
    const [meta, name] = line.split('\t');
    req(line.indexOf('\t') === line.lastIndexOf('\t'), 'unsupported-git-path');
    return [relative(name), meta];
  }));
  const before = tree(base), after = tree(head);
  const files = new Map<string, string>(), dirty = new Set<string>();
  const index = new Set(git('ls-files', '--stage', '-z').split('\0').filter(Boolean));
  for (const [name, meta] of after) {
    const [mode, type, oid] = meta.split(' ');
    req(type === 'blob' && ['100644', '100755'].includes(mode), 'unsupported-git-entry:' + name);
    if (!index.delete(mode + ' ' + oid + ' 0\t' + name)) dirty.add(name);
    const file = checked(root, name), stat = fs.lstatSync(file, {throwIfNoEntry: false});
    if (!stat?.isFile()) {dirty.add(name); continue;}
    const bytes = fs.readFileSync(file);
    const blob = createHash(oid.length === 40 ? 'sha1' : 'sha256').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    if (blob !== oid || Boolean(stat.mode & 0o100) !== (mode === '100755')) dirty.add(name);
    if (before.get(name) !== meta) files.set(name, digest(bytes));
  }
  for (const entry of index) dirty.add(entry.slice(entry.indexOf('\t') + 1));
  for (const name of git('ls-files', '--others', '--exclude-standard', '-z').split('\0')) if (name) dirty.add(name);
  for (const name of before.keys()) if (!after.has(name)) files.set(name, 'deleted');
  req(head === revision('HEAD') && tip === revision(baseRef), 'revision-changed');
  const sameTree = (previous: string) => {
    if (previous.length !== head.length || !/^[a-f0-9]+$/.test(previous) ||
        run('merge-base', '--is-ancestor', previous, head).status !== 0) return false;
    return git('rev-parse', previous + '^{tree}') === git('rev-parse', head + '^{tree}');
  };
  return {currentBranch, tip, integrated, merged, sameTree, identity: {head, base, policy, files: Object.fromEntries(files)}, dirty: [...dirty].sort()};
}
