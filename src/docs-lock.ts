import * as fs from 'node:fs';
import * as path from 'node:path';
import {randomUUID} from 'node:crypto';
import {git} from './git';
import {canonical, decode, digest, requireThat as req, snapshot, type Document} from './io';
import {configuration} from './lifecycle';

export function sharedDocs({current, map, roadmap, tasks}: Document): string[] {
  return [current, map, roadmap, tasks].filter(Boolean);
}

function version(root: string) {
  const {config, effective} = configuration(root);
  const files = Object.fromEntries(sharedDocs(config.state).map(name => [name, snapshot(root, name)]));
  const head = git(root, 'rev-parse', '--verify', 'HEAD').trim();
  const base = effective.delivery.base;
  const refs = base ? git(root, 'for-each-ref', '--format=%(refname) %(objectname)',
    'refs/heads/' + base, 'refs/remotes/origin/' + base) : '';
  const branch = git(root, 'rev-parse', '--abbrev-ref', 'HEAD').trim();
  const index = git(root, '--literal-pathspecs', 'ls-files', '--stage', '-z', '--', ...Object.keys(files));
  const revision = digest(canonical({root, config, files, head, branch, refs, index}));
  return {revision, files, head, branch, base, refs};
}

function holder(dir: string) {
  const stat = fs.lstatSync(dir, {throwIfNoEntry: false});
  if (!stat) return null;
  req(stat.isDirectory(), 'unsafe-docs-lock');
  const names = fs.readdirSync(dir);
  req(names.length === 1 && /^[a-f0-9]{64}$/.test(names[0]), 'invalid-docs-lock');
  const file = path.join(dir, names[0]);
  req(fs.lstatSync(file).isFile(), 'unsafe-docs-lock');
  const content = fs.readFileSync(file);
  req(digest(content) === names[0], 'invalid-docs-lock');
  return {...decode(content), token: names[0]};
}

// Unique marker names prevent delayed releases from unlinking a successor's lock.
function drop(dir: string, token: string) {
  fs.unlinkSync(path.join(dir, token));
  fs.rmdirSync(dir);
}

type Options = {acquire?: string; owner?: string; check?: string; release?: string; recover?: string};
export function docsLock(root: string, options: Options = {}): Document {
  const {acquire, owner, check, release, recover} = options;
  const args = [acquire, check, release, recover].filter(v => v !== undefined);
  req(args.length <= 1 && args.every(v => /^[a-f0-9]{64}$/.test(v!)) &&
    (acquire === undefined ? owner === undefined : owner && /^[a-z0-9][a-z0-9.-]{0,127}$/.test(owner)), 'invalid-docs-action');
  root = fs.realpathSync(root);
  req(git(root, 'rev-parse', '--show-prefix') === '\n', 'checkout-root-required');
  const dir = path.join(git(root, 'rev-parse', '--path-format=absolute', '--git-common-dir').slice(0, -1), 'repo-workflow-docs.lock');
  const lock = holder(dir);
  if (!args.length) return {lock, ...version(root)};
  if (acquire) {
    req(!lock, 'docs-lock-busy');
    const data = canonical({root, owner, revision: acquire, created: new Date().toISOString(), nonce: randomUUID()});
    const token = digest(data);
    const temp = fs.mkdtempSync(dir + '-');
    try {
      fs.writeFileSync(path.join(temp, token), data, {flag: 'wx', mode: 0o600});
      fs.renameSync(temp, dir);
    } catch (error) {
      fs.rmSync(temp, {recursive: true, force: true});
      throw error;
    }
    try {
      req(version(root).revision === acquire, 'stale-docs-version');
      return {owner, token, revision: acquire};
    } catch (error) {drop(dir, token); throw error;}
  }
  req(lock && lock.token === args[0] && (recover || lock.root === root), 'docs-lock-mismatch');
  if (check) {
    req(version(root).revision === lock.revision && holder(dir)?.token === check, 'stale-docs-version');
    return {checked: true, owner: lock.owner};
  }
  drop(dir, lock.token);
  return {released: true, recovered: Boolean(recover), owner: lock.owner};
}
