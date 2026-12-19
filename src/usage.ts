import {requireThat as req, type Document} from './io';

const metrics = ['input', 'cacheRead', 'cacheWrite', 'output', 'toolTurns', 'retries'] as const;
const roles = ['principal', 'worker', 'reviewer'];
const validId = (id: unknown) => typeof id === 'string' && /^[a-zA-Z0-9._-]{1,128}$/.test(id);
function totals() {
  return {input: 0, cacheRead: 0, cacheWrite: 0, output: 0, toolTurns: 0, retries: 0, tokens: 0};
}

// One exclusive record per invocation. Parent aggregates cannot be mixed with child observations.
export function usage(records: unknown) {
  req(Array.isArray(records), 'expected-usage-array');
  const byId = new Map<string, Document>(), parents = new Set<string>();
  const byRole = Object.fromEntries(roles.map(role => [role, totals()])), total = totals();
  const findings: {code: string; result: 'BLOCKED'}[] = [];
  const missing = (code: string) => findings.push({code, result: 'BLOCKED'});
  for (const r of records) {
    req(r && validId(r.id) && roles.includes(r.role) && r.accounting === 'exclusive' &&
      Object.keys(r).every(k => ['id', 'role', 'children', 'accounting', ...metrics].includes(k)), 'invalid-usage-record');
    req(!byId.has(r.id), 'duplicate-usage:' + r.id);
    byId.set(r.id, r);
    req(Array.isArray(r.children), 'expected-child-list');
    for (const id of r.children) {
      req(validId(id) && !parents.has(id), 'duplicate-or-invalid-child');
      parents.add(id);
    }
    for (const key of metrics) {
      const n = r[key];
      if (n === null || n === undefined) {missing('missing-usage:' + r.id + ':' + key); continue;}
      req(Number.isSafeInteger(n) && n >= 0, 'invalid-counter:' + key);
      for (const group of [total, byRole[r.role]]) {
        group[key] += n;
        if (key !== 'toolTurns' && key !== 'retries') group.tokens += n;
        req(Number.isSafeInteger(group[key]) && Number.isSafeInteger(group.tokens), 'usage-overflow');
      }
    }
  }
  const roots = [...byId.values()].filter(r => !parents.has(r.id));
  req(roots.length === 1 && roots[0].role === 'principal', 'expected-one-principal-root');
  let visited = 0;
  while (roots.length) {
    const row = roots.pop()!;
    visited++;
    for (const id of row.children) {
      const child = byId.get(id);
      if (child) roots.push(child); else missing('missing-child:' + id);
    }
  }
  req(visited === byId.size, 'disconnected-usage-cycle');
  return {complete: !findings.length, total, byRole, findings};
}
