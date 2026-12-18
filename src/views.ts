import {canonical, digest, requireThat as req, type Document} from './io';
import {touches} from './compose';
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
  const relevant = ({scope}: Document) => !affected.length || scope === 'project' ||
    affected.some(p => touches(p, config.components[scope.slice(10)].path));
  const assignments = tasks.map(({id, stage, dependsOn, paths, candidate}) => ({id, stage, dependsOn, paths, candidate}));
  const principal = role === 'principal', reviewer = role === 'reviewer';
  const assignment = reviewer && task ? {
    id: task.id, kind: task.kind, title: task.title, acceptance: task.acceptance, paths: task.paths,
    candidate: task.candidate, evidence: task.evidence,
  } : task;
  const {current, map, decisions, evidence} = config.state;
  return {
    role, task: assignment, kind: task?.kind ?? 'feature', affected, execution: effective.execution, delivery: effective.delivery,
    route: task ? config.workflow[task.kind] : config.workflow.feature,
    state: principal ? config.state : {map, decisions, evidence, current: reviewer ? undefined : current},
    ledger: principal ? assignments : reviewer ? undefined : assignments.filter(t => task?.dependsOn.includes(t.id)),
    skill: principal && effective.execution.mode === 'orchestrated' ? 'orchestrate-delivery' :
      reviewer ? 'review-change' : firstSkill[task?.kind ?? 'feature'],
    rules: effective.rules.filter(relevant), prerequisites: report.prerequisites.filter(relevant),
    gates: relevantGates(report.gates), findings: report.findings, completion: false, commandsExecuted: [],
  };
}
