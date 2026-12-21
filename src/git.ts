import {execFileSync} from 'node:child_process';

export function git(root: string, ...args: string[]) {
  const bytes = execFileSync('git', ['--no-optional-locks', '--no-replace-objects', '-c', 'core.fsmonitor=false',
    '-c', 'core.hooksPath=/dev/null', ...args], {cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
      GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: ''}});
  return new TextDecoder('utf-8', {fatal: true}).decode(bytes);
}
