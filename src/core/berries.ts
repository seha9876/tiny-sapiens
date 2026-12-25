// 木の実つみ（SPEC §32）。採集の前に、短い時間で赤い実をつみ、毒きのこをよける。
// 何がいつどこに出るかも、点の数え方もここで決める。画面は時刻と、押したものを渡すだけ。
import { BALANCE } from '../data/balance';
import { currentSeason } from './climate';
import { headcount, type ClampedAssignments } from './commands';
import { skillPupils, teachBySkill, weeksUntilSkill } from './crafts';
import { createRng, chance, int } from './rng';
import type { GameState } from './types';

const B = BALANCE.berries;

export interface BerryItem {
  /** 0 〜 slots-1 の茂み */
  slot: number;
  kind: 'ripe' | 'poison';
  /** 出る時刻と消える時刻（秒） */
  from: number;
  to: number;
}

export interface BerryView {
  /** 最高の出来なら経験を積むネームド */
  pupils: string[];
  items: BerryItem[];
  slots: number;
  seconds: number;
  /** 今週もうつんでいれば、その出来 */
  gradeThisWeek: number | null;
  weeksLeft: number;
  /** 出来（0〜3）ごとの、必要な点と効果の文 */
  grades: { score: number; effect: string }[];
}

/** その週の実のならびかた。同じ週なら、いつも同じ */
export function berryPlan(state: Pick<GameState, 'seed' | 'week' | 'difficulty'>): BerryItem[] {
  const rng = createRng(Math.imul(state.seed ^ 0x3c6ef372, 0x9e3779b1) ^ Math.imul(state.week + 1, 0x85ebca6b));
  const show = B.showSeconds * B.pace[state.difficulty];
  const items: BerryItem[] = [];
  for (let from = 0.2; from + show <= B.seconds; from += B.everySeconds) {
    const busy = new Set(items.filter((i) => i.to + 0.15 > from).map((i) => i.slot));
    const free = Array.from({ length: B.slots }, (_, i) => i).filter((i) => !busy.has(i));
    items.push({ slot: free[int(rng, 0, free.length - 1)]!, kind: chance(rng, B.poisonChance) ? 'poison' : 'ripe', from, to: from + show });
  }
  return items;
}

/** つんだもの（items の番号）から、点と出来を出す。赤い実 +1、毒きのこ -poisonPenalty */
export function scoreBerries(items: BerryItem[], picked: readonly number[]): { score: number; grade: number } {
  let score = 0;
  for (const i of new Set(picked)) if (items[i]) score += items[i]!.kind === 'ripe' ? 1 : -B.poisonPenalty;
  score = Math.max(0, score);
  const ripe = items.filter((i) => i.kind === 'ripe').length;
  return { score, grade: B.gradeShares.filter((g) => score >= Math.ceil(ripe * g)).length };
}

/** 木の実つみの案内。採集に誰も出ていない・実のならない冬は null */
export function getBerryView(state: GameState, a: ClampedAssignments): BerryView | null {
  if (state.status !== 'playing' || headcount(state, a, 'gather') === 0 || currentSeason(state).gather < B.minSeason) return null;
  const last = state.berries;
  const items = berryPlan(state);
  const ripe = items.filter((i) => i.kind === 'ripe').length;
  return {
    items,
    slots: B.slots,
    seconds: B.seconds,
    gradeThisWeek: last && last.week === state.week ? last.grade : null,
    pupils: skillPupils(state, 'gather'),
    weeksLeft: weeksUntilSkill(state, last, B),
    grades: B.rewards.map((mult, i) => ({ score: i === 0 ? 0 : Math.ceil(ripe * B.gradeShares[i - 1]!), effect: mult === 1 ? '変わらない' : `採集 ×${mult}` })),
  };
}

/** つんだものを記録する。その週の採集だけに効く */
export function finishBerries(state: GameState, a: ClampedAssignments, picked: readonly number[]): GameState {
  const view = getBerryView(state, a);
  if (!view || view.weeksLeft > 0) return state;
  const { grade } = scoreBerries(view.items, picked);
  return teachBySkill({ ...state, berries: { week: state.week, grade, perfects: (state.berries?.perfects ?? 0) + (grade === B.rewards.length - 1 ? 1 : 0) } }, 'gather', grade === B.rewards.length - 1);
}
