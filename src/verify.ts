import * as path from 'node:path';
import * as fs from 'node:fs';
import {canonical, digest, Inputs, requireThat as req, validate, type Document} from './io';
import {checkLedger, readLedger} from './diagnostics';
import {trace} from './specification';
import {routing} from './routing';
import {candidate} from './candidate';
import {touches} from './compose';
import {configuration} from './lifecycle';

type Project = ReturnType<typeof configuration>;
type Diagnostics = (project: Project, kind: string, paths: string[], remote: false, data: ReturnType<typeof readLedger>, assignment: Document) =>
  {findings: {code: string; result: string}[]; gates: Document};

function transitions(mode: string, external: string): Record<string, string[]> {
  return {
    verifying: ['reviewing'],
    reviewing: external === 'disabled' ? ['integrating'] : ['external-review'],
    'external-review': external === 'disabled' ? [] : ['integrating'],
    integrating: [mode === 'direct-merge' ? 'merged' : 'pr-open'],
    'pr-open': mode === 'pr-auto-merge' ? ['merged'] : [],
    merged: mode === 'pr' ? [] : ['done'],
  };
}

function readReports(target: Inputs, source: Inputs, task: Document, findings: {code: string; result: string}[]) {
  const reports = new Map<string, Document[]>();
  for (const file of task.evidence) {
    if (!file.endsWith('.json')) continue;
    if (!fs.existsSync(target.track(file))) {
      findings.push({code: 'missing-report:' + file, result: 'BLOCKED'}); continue;
    }
    const report = target.json(file);
    validate(source, 'evidence', report);
    const key = (report.scope ?? 'project') + '/' + report.gateId;
    reports.set(key, [...reports.get(key) ?? [], report]);
  }
  return reports;
}

function evaluate(key: string, gate: Document, rows: Document[], identity: Document, task: Document, project: Project) {
  if (!rows.length) return 'NOT RUN';
  if (rows.length !== 1) return 'CONFLICT';
  const [r] = rows, {config, target, effective} = project;
  if (canonical(r.candidate) !== canonical(identity)) return 'STALE';
  if (r.result !== 'PASS') return r.result;
  const artifact = target.track(r.evidence);
  if (!fs.existsSync(artifact) || !fs.statSync(artifact).isFile() || digest(fs.readFileSync(artifact)) !== r.artifactHash)
    return 'INVALID-ARTIFACT';
  if (gate.environment && gate.environment !== r.environment) return 'WRONG-ENVIRONMENT';
  if (key === 'project/independent-review' || key === 'project/external-review') {
    if (!r.independent || !r.findingsResolved || !r.reviewContext?.trim() || r.reviewContext.trim() === task.owner?.trim())
      return 'INVALID-REVIEW';
    if (key === 'project/external-review' && r.provider !== config.review.external.provider) return 'WRONG-PROVIDER';
  }
  const approval = config.approvals.find((a: Document) => a.scope + '/approval-' + a.id === key);
  if (approval && r.authority !== approval.authority) return 'WRONG-AUTHORITY';
  if (key === 'integration/ci' && r.provider !== config.integrations.ci) return 'WRONG-PROVIDER';
  if (gate.category === 'ci' && r.checkedHead !== identity.head) return 'WRONG-HEAD';
  if (key === 'project/pull-request' && (!/^https:\/\/[^\s]+$/.test(r.url ?? '') || r.checkedHead !== identity.head || !r.findingsResolved))
    return 'INVALID-PR';
  if (key === 'project/merge' && effective.delivery.integration !== 'pr' && (!r.mergeCommit || !r.findingsResolved ||
    (effective.delivery.integration === 'pr-auto-merge' ? !r.protection : r.queueRequired !== false || !r.postMergeChecks)))
    return 'INVALID-MERGE';
  return 'PASS';
}

export function candidatePolicy(project: Project, task: Document, feature?: Document) {
  const {config, effective} = project;
  const {stage, candidate: recorded, evidence, reviewIterations, blocker, cleanup, ...scope} = task;
  return digest(canonical({config, effective, scope, feature}));
}

export function verifiedMerge(project: Project, task: Document, checkout: string, feature?: Document) {
  const issues: {code: string; result: string}[] = [];
  const reports = readReports(project.target, project.source, task, issues).get('project/merge') ?? [];
  const report = reports[0];
  req(!issues.length && report?.candidate.base, 'missing-merge-proof');
  const check = candidate(checkout, project.effective.delivery.base, candidatePolicy(project, task, feature), report.candidate.base);
  req(check.integrated && check.identity.head === task.candidate && !check.dirty.length &&
    Object.keys(check.identity.files).length &&
    evaluate('project/merge', project.effective.gates['project/merge'], reports, check.identity, task, project) === 'PASS',
    'invalid-merge-proof');
  return report;
}

export function verify(root: string, checkout: string, id: string, to: string, diagnose: Diagnostics) {
  const project = configuration(root), {target, source, effective, config} = project;
  const code = configuration(checkout);
  req(config.state.tasks && effective.delivery.base, 'verification-requires-ledger-and-base');
  const data = readLedger(target, source, config.state.tasks, effective.execution, config.state);
  const matches = data.tasks.filter(t => t.id === id);
  req(matches.length === 1, 'unknown-or-ambiguous-task');
  const [task] = matches, external = config.review.external.policy;
  const {stage, candidate: recorded, evidence, reviewIterations, blocker} = task;
  const feature = data.features?.find(f => f.id === task.feature);
  const policy = candidatePolicy(project, task, feature);
  const delivery = ['pr-open', 'merged', 'done'].includes(to), merge = ['merged', 'done'].includes(to);
  const reports = readReports(target, source, task, data.findings);
  const receipt = merge ? reports.get('project/merge')?.[0] : undefined;
  const {identity, dirty, currentBranch, tip, integrated, merged, sameTree} =
    candidate(code.target.root, effective.delivery.base, policy, receipt?.candidate.base);
  const paths = Object.keys(identity.files);
  const {findings, gates} = diagnose(code, task.kind, paths, false, data, task);
  const block = (code: string) => findings.push({code, result: 'BLOCKED'});
  if (canonical([config, effective]) !== canonical([code.config, code.effective])) block('policy-mismatch');
  if (!task.worktree || fs.realpathSync(path.resolve(target.root, task.worktree)) !== code.target.root ||
      task.branch !== currentBranch || currentBranch === 'HEAD') block('checkout-mismatch');
  if (delivery && !integrated) block('base-not-integrated');
  if (merge && (!merged || receipt?.mergeCommit !== tip)) block('merge-tip-mismatch');
  if (dirty.length) block('dirty-checkout');
  if (!paths.length) block('empty-candidate');
  if (recorded !== identity.head) block('ledger-head-mismatch');
  if (!task.owner?.trim() || blocker) block('invalid-task-ownership-or-blocker');
  if (paths.some(path => !task.paths.some((p: string) => touches(path, p)) &&
      !task.principalPaths?.includes(path))) block('outside-task-scope');
  if (!transitions(effective.delivery.integration, external)[stage]?.includes(to)) block('invalid-transition');
  const projected = data.tasks.map(t => t === task ? {...task, stage: to} : t);
  for (const f of checkLedger(target.root, projected, effective.execution, config.state).findings)
    if (!findings.some(x => x.code === f.code)) findings.push(f);

  if (config.integrations.ci !== null) gates['integration/ci'] = {category: 'ci', required: true, applicable: true};
  const results: Document = {};
  for (const [key, gate] of Object.entries(gates)) {
    if (gate.applicable === false) continue;
    const due = key === 'project/independent-review' ? to !== 'reviewing' :
      key === 'project/external-review' ? !['reviewing', 'external-review'].includes(to) :
      key === 'project/merge' || key === 'project/approval-merge' ? effective.delivery.integration === 'pr' || merge :
      key === 'project/pull-request' || gate.category === 'ci' ? delivery : true;
    const rows = reports.get(key) ?? [];
    let result = evaluate(key, gate, rows, identity, task, project);
    if (key === 'project/external-review') {
      const first = reports.get('project/independent-review')?.[0], second = rows[0];
      if (result === 'NOT RUN' && !second?.observation.trim()) result = 'MISSING-REASON';
      if (result === 'PASS' && (!first || second.reviewContext.trim() === first.reviewContext?.trim() ||
          Date.parse(second.verifiedAt) < Date.parse(first.verifiedAt))) result = 'INVALID-REVIEW-SEQUENCE';
    }
    const required = gate.required && due;
    results[key] = {required, due, result};
    if (required && result !== 'PASS' || due && key === 'project/external-review' && !['PASS', 'NOT RUN'].includes(result))
      block('gate:' + key + ':' + result);
  }
  // A stale review can guide attention but can never count as a current PASS.
  const key = 'project/independent-review', reviews = reports.get(key) ?? [];
  const previous = reviews[0]?.candidate;
  const unchanged = results[key]?.result === 'STALE' && typeof previous.head === 'string' && previous.head !== identity.head &&
    (!feature || task.acceptance.every((id: string) => reviews[0].criteria?.includes(id))) &&
    integrated && tip === identity.base && !findings.some(f => f.result === 'BLOCKED' && !f.code.startsWith('gate:')) &&
    sameTree(previous.head) &&
    evaluate(key, gates[key], reviews, {...identity, head: previous.head}, task, project) === 'PASS';
  const reviewFocus = unchanged ? 'commit history and head-bound checks' : 'full';
  const coverage = trace(feature, task, data.tasks, gates, results, reports, block);
  return {reviewFocus, ...coverage, ...routing(config, task.kind, paths), task: id, from: stage, to, candidate: identity, baseTip: tip, dirty, gates: results, findings,
    ready: !findings.some(f => f.result === 'BLOCKED'), authorized: false, completion: false, commandsExecuted: []};
}
