// わざ（槍投げ・木の実つみ・石割り・足あとたどり）に共通の決まり（SPEC §37）
import type { GameState } from './types';

type Played = { week: number } | undefined;

/** また遊べるまでの週。わざは 1 週に 1 つだけなので、ほかのわざをした週は、次の週まで待つ */
export function weeksUntilSkill(state: GameState, last: Played, rule: { fromWeek?: number; cooldownWeeks: number }): number {
  const own = last ? last.week + rule.cooldownWeeks : (rule.fromWeek ?? 0);
  const busy = [state.spear, state.berries, state.knapping, state.tracking].some((p: Played) => p?.week === state.week);
  return Math.max(0, own - state.week, busy ? 1 : 0);
}
