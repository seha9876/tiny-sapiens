import { BALANCE } from '../data/balance';
import { getModifier } from './modifiers';
import { averageEfficiency, getAgeStage, getAssignableCount, getAssignableMembers } from './population';
import type { Assignments, CommandId, GameState, Member } from './types';

export type ClampedAssignments = Required<Assignments>;

const REDUCE_ORDER = ['scout', 'craft', 'hunt', 'gather'] as const;

function clean(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

/** 割り振りを補正する。超過分は scout, craft, hunt, gather の順に減らし、rest は残り全部 */
export function clampAssignments(state: Pick<GameState, 'members'>, assignments: Assignments): ClampedAssignments {
  const cap = getAssignableCount(state);
  const r = {
    gather: clean(assignments.gather),
    hunt: clean(assignments.hunt),
    craft: clean(assignments.craft),
    scout: clean(assignments.scout),
  };
  let over = r.gather + r.hunt + r.craft + r.scout - cap;
  for (const key of REDUCE_ORDER) {
    if (over <= 0) break;
    const cut = Math.min(r[key], over);
    r[key] -= cut;
    over -= cut;
  }
  return { ...r, rest: cap - (r.gather + r.hunt + r.craft + r.scout) };
}

/**
 * 実メンバーへ割り振る。大人 → 老人の順、同じ段階では健康が高い順（同じなら id 順）に
 * gather, hunt, craft, scout を埋め、残りと子ども・ケガ人は rest。
 * 健康が低い者から自動的に休むので、プレイヤーは「何人休ませるか」だけを決めればよい。収穫量は平均効率で出すので、これは健康・ケガの対象を決めるためだけに使う。
 */
export function assignMembers(
  state: Pick<GameState, 'members'>,
  a: ClampedAssignments,
): Record<CommandId, Member[]> {
  const rank = (m: Member) => (getAgeStage(m) === 'adult' ? 0 : 1);
  const workers = getAssignableMembers(state).sort((x, y) => rank(x) - rank(y) || y.health - x.health || x.id - y.id);
  let i = 0;
  const take = (n: number) => {
    const part = workers.slice(i, i + n);
    i += n;
    return part;
  };
  const gather = take(a.gather);
  const hunt = take(a.hunt);
  const craft = take(a.craft);
  const scout = take(a.scout);
  const assigned = new Set([...gather, ...hunt, ...craft, ...scout].map((m) => m.id));
  const rest = state.members.filter((m) => !assigned.has(m.id));
  return { gather, hunt, craft, scout, rest };
}

/** 道具づくりの結果（予想値） */
export function computeCraft(state: GameState, a: ClampedAssignments): { tools: number; wisdom: number } {
  const eff = a.craft * averageEfficiency(state) * getModifier(state.inventions, 'craft');
  return { tools: BALANCE.craft.toolsPerPerson * eff, wisdom: BALANCE.craft.wisdomPerPerson * eff };
}

export function computeScout(state: GameState, a: ClampedAssignments): number {
  return BALANCE.scout.pointsPerPerson * a.scout * averageEfficiency(state);
}
