// わざ（槍投げ・木の実つみ・石割り・足あとたどり）に共通の決まり（SPEC §37）
import { BALANCE } from '../data/balance';
import { gainExp, namedWorkers } from './named';
import type { GameState, WorkId } from './types';

type Played = { week: number } | undefined;

/** また遊べるまでの週。わざは 1 週に 1 つだけなので、ほかのわざをした週は、次の週まで待つ */
export function weeksUntilSkill(state: GameState, last: Played, rule: { fromWeek?: number; cooldownWeeks: number }): number {
  const own = last ? last.week + rule.cooldownWeeks : (rule.fromWeek ?? 0);
  const busy = [state.spear, state.berries, state.knapping, state.tracking].some((p: Played) => p?.week === state.week);
  return Math.max(0, own - state.week, busy ? 1 : 0);
}

/** 最高の出来のとき、手本を見て育つネームド（その仕事に就いている者）の名前 */
export function skillPupils(state: GameState, work: WorkId): string[] {
  return namedWorkers(state, work).map((m) => m.name);
}

/** 最高の出来なら、その仕事のネームドが経験を積む */
export function teachBySkill(state: GameState, work: WorkId, perfect: boolean): GameState {
  if (!perfect || namedWorkers(state, work).length === 0) return state;
  const s = structuredClone(state);
  for (const m of namedWorkers(s, work)) gainExp(s, m, work, BALANCE.skill.perfectExp, []);
  return s;
}
