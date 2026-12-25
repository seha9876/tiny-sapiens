import { BALANCE } from '../data/balance';
import { getModifier } from './modifiers';
import { effectiveJob, namedWorkPower, namedWorkers } from './named';
import { averageEfficiency, getAgeStage, getAssignableCount, getUnnamedAssignable } from './population';
import type { Assignments, CommandId, GameState, Member, WorkId } from './types';

export type ClampedAssignments = Required<Assignments>;

const REDUCE_ORDER = ['scout', 'craft', 'hunt', 'gather'] as const;

function clean(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

/** 割り振りを補正する（人数はネームド以外の分）。超過分は scout, craft, hunt, gather の順に減らし、rest は残り全部 */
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
 * 実メンバーへ割り振る。ネームドは自分の仕事（ケガ・子どもは休養）に就く。
 * ネームド以外は、疲れていない者（健康 45 以上）→ 疲れた者、その中で 大人 → 老人の順、同じ段階では健康が高い順（同じなら id 順）に
 * gather, hunt, craft, scout を埋め、残りと子ども・ケガ人は rest。
 * 健康が低い者から自動的に休むので、プレイヤーは「何人休ませるか」だけを決めればよい。収穫量は平均効率で出すので、これは健康・ケガの対象を決めるためだけに使う。
 */
export function assignMembers(
  state: Pick<GameState, 'members'>,
  a: ClampedAssignments,
): Record<CommandId, Member[]> {
  const rank = (m: Member) => (m.health < BALANCE.health.tired ? 2 : 0) + (getAgeStage(m) === 'adult' ? 0 : 1);
  const workers = getUnnamedAssignable(state).sort((x, y) => rank(x) - rank(y) || y.health - x.health || x.id - y.id);
  let i = 0;
  const take = (n: number) => {
    const part = workers.slice(i, i + n);
    i += n;
    return part;
  };
  const named = state.members.filter((m) => m.named);
  const byJob = (job: CommandId) => named.filter((m) => effectiveJob(m) === job);
  const gather = [...byJob('gather'), ...take(a.gather)];
  const hunt = [...byJob('hunt'), ...take(a.hunt)];
  const craft = [...byJob('craft'), ...take(a.craft)];
  const scout = [...byJob('scout'), ...take(a.scout)];
  const assigned = new Set([...gather, ...hunt, ...craft, ...scout].map((m) => m.id));
  const rest = state.members.filter((m) => !assigned.has(m.id));
  return { gather, hunt, craft, scout, rest };
}

/** 今の割り振りで、だれがどの仕事をするか（表示用。仲間の id → 仕事） */
export function getMemberJobs(state: Pick<GameState, 'members'>, assignments: Assignments): Map<number, CommandId> {
  const groups = assignMembers(state, clampAssignments(state, assignments));
  const jobs = new Map<number, CommandId>();
  for (const id of Object.keys(groups) as CommandId[]) for (const m of groups[id]) jobs.set(m.id, id);
  return jobs;
}

/** その仕事に就く人数（ネームドをふくむ。道具のすり減り・狩りのケガの人数・イベントの条件に使う） */
export function headcount(state: Pick<GameState, 'members'>, a: Partial<Record<WorkId, number>>, work: WorkId): number {
  return (a[work] ?? 0) + namedWorkers(state, work).length;
}

/** 全仕事の headcount（イベントの条件用） */
export function headcounts(state: Pick<GameState, 'members'>, a: ClampedAssignments): ClampedAssignments {
  return {
    gather: headcount(state, a, 'gather'),
    hunt: headcount(state, a, 'hunt'),
    craft: headcount(state, a, 'craft'),
    scout: headcount(state, a, 'scout'),
    rest: a.rest,
  };
}

/**
 * 実効人数。ネームド以外の人数 × ネームド以外の平均作業効率 + Σ ネームドの（作業効率 × 腕前倍率 × 性格 × 相棒 × 悲しみ。SPEC §3.2）。
 * 採集・狩猟の収穫、狩りの成功率、道具づくり、偵察、豊かさの減少はすべてこれを使う。
 */
export function crewPower(state: Pick<GameState, 'members'>, a: Partial<Record<WorkId, number>>, work: WorkId): number {
  const unnamed = (a[work] ?? 0) * averageEfficiency(state);
  const named = namedWorkers(state, work).reduce((t, m) => t + namedWorkPower(state, m, work), 0);
  return unnamed + named;
}

/** 道具づくりの結果（予想値） */
export function computeCraft(state: GameState, a: ClampedAssignments): { tools: number; wisdom: number } {
  const eff = crewPower(state, a, 'craft') * getModifier(state, 'craft');
  return { tools: BALANCE.craft.toolsPerPerson * eff, wisdom: BALANCE.craft.wisdomPerPerson * eff };
}

export function computeScout(state: GameState, a: ClampedAssignments): number {
  return BALANCE.scout.pointsPerPerson * crewPower(state, a, 'scout') * getModifier(state, 'scout');
}
