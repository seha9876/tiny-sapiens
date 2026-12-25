// わざくらべ（SPEC §37）。4 つのわざ（槍投げ・木の実つみ・石割り・足あとたどり）だけで遊ぶ 5 本勝負。
// 部族の物語とは別で、状態も乱数も共有しない。1 本ごとに出来 0〜3 がそのまま点になる。
import { BALANCE } from '../data/balance';
import { berryPlan, type BerryView } from './berries';
import { getAnimalDef } from './defs';
import type { KnapView } from './knapping';
import type { SpearView } from './spear';
import { trackPath, type TrackView } from './tracking';
import type { AnimalId, Difficulty, GameState } from './types';

export type ContestId = 'spear' | 'berry' | 'knap' | 'track';

export interface ContestDef {
  id: ContestId;
  name: string;
  text: string;
}

export const CONTESTS: ContestDef[] = [
  { id: 'spear', name: '槍投げ', text: '走る獲物を見こして投げる' },
  { id: 'berry', name: '木の実つみ', text: '赤い実をつみ、毒きのこをよける' },
  { id: 'knap', name: '石割り', text: '音を聞いて、割れる前にやめる' },
  { id: 'track', name: '足あとたどり', text: '消えた足あとを思い出す' },
];

/** 1 本ごとの難しさと、槍投げの獲物。だんだん手ごわくなる */
const ROUNDS: { difficulty: Difficulty; prey: AnimalId }[] = [
  { difficulty: 'easy', prey: 'deer' }, { difficulty: 'normal', prey: 'boar' }, { difficulty: 'normal', prey: 'wolf' },
  { difficulty: 'hard', prey: 'rhino' }, { difficulty: 'hard', prey: 'mammoth' },
];

export const CONTEST_ROUNDS = ROUNDS.length;
export const CONTEST_MAX = ROUNDS.length * 3;
/** 「わざの達人」に必要な点 */
export const CONTEST_MASTER = 13;

const POINTS = ['0 点', '1 点', '2 点', '3 点'];

export type ContestRound =
  | { id: 'spear'; view: SpearView }
  | { id: 'berry'; view: BerryView }
  | { id: 'knap'; view: KnapView; stone: Pick<GameState, 'seed' | 'week' | 'difficulty'> }
  | { id: 'track'; view: TrackView };

/** round 本目（0 から）の出題。seed が同じなら、いつも同じ */
export function contestRound(id: ContestId, seed: number, round: number): ContestRound {
  const { difficulty, prey } = ROUNDS[Math.min(round, ROUNDS.length - 1)]!;
  const source = { seed, week: round + 1, difficulty };
  switch (id) {
    case 'spear': {
      const animal = getAnimalDef(prey);
      return { id, view: { pupils: [], target: { name: animal.name, animal: animal.id, difficulty: animal.difficulty, pace: BALANCE.spear.pace[difficulty] }, hitsThisWeek: null, weeksLeft: 0, rewards: POINTS, throws: BALANCE.spear.throws } };
    }
    case 'berry': {
      const B = BALANCE.berries;
      const items = berryPlan(source);
      const ripe = items.filter((i) => i.kind === 'ripe').length;
      return { id, view: { pupils: [], items, slots: B.slots, seconds: B.seconds, gradeThisWeek: null, weeksLeft: 0, grades: POINTS.map((effect, i) => ({ score: i === 0 ? 0 : Math.ceil(ripe * B.gradeShares[i - 1]!), effect })) } };
    }
    case 'knap': {
      const K = BALANCE.knapping;
      return { id, stone: source, view: { pupils: [], weeksLeft: 0, blows: { soft: K.soft.sharp, hard: K.hard.sharp }, grades: POINTS.map((effect, i) => ({ sharp: i === 0 ? 0 : K.grades[i - 1]!, effect })) } };
    }
    case 'track': {
      const T = BALANCE.tracking;
      return { id, view: { pupils: [], path: trackPath(source), cols: T.cols, rows: T.rows, stepSeconds: T.stepSeconds[difficulty], weeksLeft: 0, effects: POINTS } };
    }
  }
}

/** 5 本の合計への、ひとこと */
export function contestVerdict(total: number): string {
  if (total >= CONTEST_MAX) return '非のうちどころがない！ 語りつがれるわざだ';
  if (total >= CONTEST_MASTER) return 'わざの達人だ！';
  if (total >= 9) return 'みんなが手本にするうでまえだ';
  if (total >= 5) return 'なかなかのうでまえだ';
  return 'つぎは、もっとうまくいく';
}

/** 結果を人に伝える文。1 本ごとの出来を、3 点 ◎・2 点 ○・1 点 △・0 点 × で並べる */
export function contestShareText(id: ContestId, points: readonly number[]): string {
  const total = points.reduce((a, b) => a + b, 0);
  return `tiny sapiens わざくらべ「${CONTESTS.find((c) => c.id === id)!.name}」\n${points.map((p) => '×△○◎'[p]).join('')} ${total}/${CONTEST_MAX} 点\n${contestVerdict(total)}`;
}
