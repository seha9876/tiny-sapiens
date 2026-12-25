// 槍投げ（SPEC §28）。狩りの前に、動く獲物へ槍を投げる。当てた数で、その週の狩りが有利になる。
// 動きと当たり判定も純粋関数にして、画面は時刻を渡すだけにする。
import { BALANCE } from '../data/balance';
import { skillPupils, teachBySkill, weeksUntilSkill } from './crafts';
import { getAnimalDef } from './defs';
import { getLegendDef, isHuntingLegend } from './legends';
import { headcount, type ClampedAssignments } from './commands';
import type { AnimalId, GameState, LegendId } from './types';

const S = BALANCE.spear;

export interface SpearTarget {
  name: string;
  animal: AnimalId;
  legend?: LegendId;
  difficulty: number;
  /** 難易度による速さの倍率 */
  pace: number;
}

export interface SpearView {
  /** 最高の出来なら経験を積むネームド */
  pupils: string[];
  target: SpearTarget;
  /** 今週もう投げていれば、その当たりの数 */
  hitsThisWeek: number | null;
  /** また投げられるまでの週。0 なら投げられる */
  weeksLeft: number;
  /** 当てた数（0〜throws）ごとの、狩りの効果の文 */
  rewards: string[];
  throws: number;
}

function effectText(hits: number, legend: boolean): string {
  const [success, amount] = S.rewards[hits]!;
  if (legend && amount !== 1) return `与える傷 ×${amount}`;
  return success === 1 && amount === 1 ? '変わらない' : `成功率 ×${success}・とれる量 ×${amount}`;
}

/** 槍投げの案内。狩りに誰も出ていない・手ごたえのない小物の週は null */
export function getSpearView(state: GameState, a: ClampedAssignments): SpearView | null {
  if (state.status !== 'playing' || headcount(state, a, 'hunt') === 0) return null;
  const legend = isHuntingLegend(state) && state.legend ? getLegendDef(state.legend.id) : undefined;
  const prey = getAnimalDef(state.prey);
  if (!legend && prey.difficulty < S.minDifficulty) return null;
  const last = state.spear;
  const pace = S.pace[state.difficulty];
  return {
    target: legend
      ? { name: legend.name, animal: legend.animal, legend: legend.id, difficulty: 5, pace }
      : { name: prey.name, animal: prey.id, difficulty: prey.difficulty, pace },
    hitsThisWeek: last && last.week === state.week ? last.hits : null,
    pupils: skillPupils(state, 'hunt'),
    weeksLeft: weeksUntilSkill(state, last, S),
    rewards: S.rewards.map((_, i) => effectText(i, !!legend)),
    throws: S.throws,
  };
}

/** 当てた数を記録する。その週の狩りだけに効く */
export function finishSpear(state: GameState, a: ClampedAssignments, hits: number): GameState {
  const view = getSpearView(state, a);
  if (!view || view.weeksLeft > 0) return state;
  const n = Math.min(S.throws, Math.max(0, Math.floor(hits)));
  return teachBySkill({ ...state, spear: { week: state.week, hits: n, perfects: (state.spear?.perfects ?? 0) + (n === S.throws ? 1 : 0) } }, 'hunt', n === S.throws);
}

/** t 秒のときの獲物の横の位置（0〜1）。強い獲物ほど速く、足どりが少し乱れる */
export function preyPosition(t: number, difficulty: number, pace = 1): number {
  const w = (S.speedBase + S.speedPerDifficulty * difficulty) * pace;
  return 0.5 + S.swing * Math.sin(w * t + 0.7 * Math.sin(0.6 * w * t));
}

/** t 秒に投げた槍（まんなかへ飛ぶ）が、届いたときに当たるか */
export function spearHits(t: number, difficulty: number, pace = 1): boolean {
  return Math.abs(preyPosition(t + S.flightSeconds, difficulty, pace) - 0.5) <= S.hitWidth + S.hitWidthPerDifficulty * difficulty;
}
