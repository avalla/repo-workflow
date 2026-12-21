import {canonical, digest, requireThat as req, type Document} from './io';
import {overlapsScope, touches} from './compose';
import type {Plan} from './lifecycle';

export function planView(plan: Plan, file?: string) {
  const {root, operation, diagnostics, conflicts, changes} = plan;
  const header = {root, operation, diagnostics, conflicts, planId: digest(canonical(plan)), reviewOnly: true};
  if (file !== undefined) {
    const change = changes.find(c => c.path === file);
    req(change, 'unknown-plan-file');
    return {...header, change};
  }
  return {...header, changes: changes.map(({path, owner, before, content}) => ({
    path, owner, action: before === null ? 'create' : content === null ? 'delete' : 'modify',
    before: before === null ? null : digest(before), after: content === null ? null : digest(content),
  }))};
}

export function relevantGates(gates: Document) {
  return Object.fromEntries(Object.entries(gates).filter(([, g]) => g.applicable !== false));
}

// First procedure on the task route. Research follows WORKFLOWS directly.
const firstSkill: Record<string, string | null> = {
  feature: 'deliver-slice', bugfix: 'debug-investigation', docs: 'update-docs',
  research: null, release: 'software-versioning',
};

export function brief(config: Document, effective: Document, report: Document, role: string,
  task: Document | undefined, tasks: Document[], affected: string[]) {
  // A directory assignment cannot establish the complete set of affected files.
  const relevant = ({scope}: Document) => report.routing?.level === 'critical' || !affected.length || scope === 'project' ||
    affected.some(p => {
      const root = config.components[scope.slice(10)].path;
      return report.routing ? overlapsScope(p, root) : touches(p, root);
    });
  const assignments = tasks.map(({id, stage, dependsOn, paths, candidate}) => ({id, stage, dependsOn, paths, candidate}));
  const principal = role === 'principal', reviewer = role === 'reviewer';
  const dependencies = assignments.filter(t => task?.dependsOn.includes(t.id));
  const ledger = principal ? (report.routing?.level === 'light' ? assignments.filter(t =>
    t.id === task?.id || dependencies.includes(t)) : assignments) : reviewer ? undefined : dependencies;
  const assignment = reviewer && task ? {
    id: task.id, kind: task.kind, title: task.title, acceptance: task.acceptance, paths: task.paths,
    ...(task.principalPaths ? {principalPaths: task.principalPaths} : {}), candidate: task.candidate, evidence: task.evidence,
  } : task;
  const {current, map, decisions, evidence} = config.state;
  return {
    ...(report.routing ? {routing: report.routing} : {}), role, task: assignment, kind: task?.kind ?? 'feature', affected, execution: effective.execution, delivery: effective.delivery,
    route: task ? config.workflow[task.kind] : config.workflow.feature,
    state: principal ? config.state : {map, decisions, evidence, current: reviewer ? undefined : current},
    ledger,
    skill: principal && effective.execution.mode === 'orchestrated' ? 'orchestrate-delivery' :
      reviewer ? 'review-change' : firstSkill[task?.kind ?? 'feature'],
    rules: effective.rules.filter(relevant), prerequisites: report.prerequisites.filter(relevant),
    gates: relevantGates(report.gates), findings: report.findings, completion: false, commandsExecuted: [],
  };
}

// The caller owns the cache. Only reuse the exact role projection, never a verdict or a conversation.
export function contextSummary(view: Document, inputs: Document, reuse?: string, reusable = true) {
  req(reuse === undefined || /^[a-f0-9]{64}$/.test(reuse), 'invalid-context-id');
  const gates = Object.fromEntries(Object.entries(view.gates as Document).map(([key, gate]) => {
    const {origins, clauses, scope, id, ...detail} = gate;
    return [key, detail];
  }));
  const summary = {...view, gates};
  const contextId = digest(canonical({summary, inputs}));
  if (reusable && reuse === contextId) return {contextId, reused: true, role: view.role, findings: view.findings, completion: false};
  return {...summary, contextId, reused: false};
}
