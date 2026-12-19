import {overlapsScope, touches} from './compose';
import {relative, type Document} from './io';

const levels = ['light', 'standard', 'critical'] as const;
type Level = typeof levels[number];
const guidance = {
  light: {context: 'focused', delegation: 'one-writer', review: 'complete diff and source accuracy'},
  standard: {context: 'affected-components', delegation: 'split-disjoint-work', review: 'complete diff and affected regressions'},
  critical: {context: 'all-components', delegation: 'serialize-writes', review: 'complete diff, cross-component impact, failure modes and rollback'},
};

// Guidance only. The level never filters gate applicability or changes execution authority.
export function routing(config: Document, kind: string, paths: string[]) {
  if (!config.routing) return {};
  const rules: {path: string; level: Level}[] = config.routing;
  const floor = kind === 'docs' ? 0 : ['feature', 'bugfix', 'research'].includes(kind) ? 1 : 2;
  let rank = floor;
  const reasons = new Set(['task:' + kind + ':' + levels[floor]]);
  if (!paths.length) { rank = 2; reasons.add('missing-paths'); }
  for (const path of paths) {
    relative(path);
    let covered = false;
    for (const rule of rules) {
      // A directory assignment may contain a higher-risk subtree.
      if (touches(path, rule.path)) covered = true;
      else if (!overlapsScope(path, rule.path)) continue;
      rank = Math.max(rank, levels.indexOf(rule.level));
      reasons.add('path:' + rule.path + ':' + rule.level);
    }
    if (!covered) { rank = 2; reasons.add('unclassified:' + path); }
  }
  const level = levels[rank];
  const advice = guidance[level];
  const delegation = config.execution?.mode === 'orchestrated' ? advice.delegation : 'single-agent';
  return {routing: {level, reasons: [...reasons].sort(), ...advice, delegation}};
}
