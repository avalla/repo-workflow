import type {Document} from './io';
import type {Finding} from './diagnostics';

function assignments(tasks: Document[], feature: string) {
  return tasks.filter(t => t.feature === feature && t.stage !== 'abandoned');
}

function technical(gate?: Document) {
  return gate && (gate.binding || gate.procedure) &&
    !['approval', 'review', 'documentation', 'delivery', 'ci'].includes(gate.category);
}

// Doctor sees the whole backlog. A task brief or transition concerns only its own feature.
export function specification(features: Document[], tasks: Document[], findings: Finding[], gates: Document, task?: Document) {
  const selected = task ? features.filter(f => f.id === task.feature) : features;
  const block = (code: string) => findings.push({code, result: 'BLOCKED'});
  for (const t of task ? [task] : tasks) {
    if (t.feature && !selected.some(f => f.id === t.feature)) block('unknown-feature:' + t.id + ':' + t.feature);
  }
  const seen = new Set<string>();
  for (const f of selected) {
    if (seen.has(f.id)) block('duplicate-feature:' + f.id);
    seen.add(f.id);
    for (const d of f.decisions) block('open-decision:' + f.id + ':' + d.owner + ':' + d.question);
    const assigned = assignments(tasks, f.id);
    const ids = new Set<string>();
    for (const c of f.criteria) {
      if (ids.has(c.id)) block('duplicate-criterion:' + f.id + ':' + c.id);
      ids.add(c.id);
      if (!technical(gates[c.gate])) block('invalid-criterion-gate:' + f.id + ':' + c.id);
      if (!assigned.some(t => t.acceptance.includes(c.id))) block('unassigned-criterion:' + f.id + ':' + c.id);
    }
    for (const t of assigned) {
      for (const id of t.acceptance) if (!ids.has(id)) block('unknown-criterion:' + t.id + ':' + id);
      if (new Set(t.acceptance).size !== t.acceptance.length) block('duplicate-acceptance:' + t.id);
    }
  }
  return selected[0];
}

export function trace(feature: Document | undefined, task: Document, tasks: Document[], gates: Document,
  results: Document, reports: Map<string, Document[]>, block: (code: string) => void) {
  if (!feature) return {};
  const review = 'project/independent-review';
  const members = assignments(tasks, feature.id);
  const coverage = feature.criteria.map((criterion: Document) => {
    const {id, gate} = criterion;
    const assigned = members.filter(t => t.acceptance.includes(id)).map(t => t.id);
    const row = {id, tasks: assigned, gate};
    if (!assigned.includes(task.id)) return {...row, status: assigned.length ? 'OTHER-TASK' : 'UNASSIGNED'};
    function outcome(key: string) {
      const result = results[key]?.result;
      if (result !== 'PASS') return {result: result ?? 'NOT APPLICABLE'};
      const report = reports.get(key)![0];
      return report.criteria?.includes(id) ? {result, evidence: report.evidence} : {result: 'UNCOVERED'};
    }
    const check = gates[gate];
    const verification = check?.applicable === true && technical(check)
      ? outcome(gate) : {result: 'INVALID-GATE'};
    const independent = outcome(review);
    if (verification.result !== 'PASS') block('criterion-verification:' + id + ':' + verification.result);
    if (results[review].due && independent.result !== 'PASS') block('criterion-review:' + id + ':' + independent.result);
    return {...row, verification, review: independent};
  });
  return {feature: feature.id, coverage};
}
