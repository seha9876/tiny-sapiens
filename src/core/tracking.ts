// 足あとたどり（SPEC §36）。偵察の前に、見えて消えた獣の足あとを、順にたどりなおす。
// 道すじと出来の数え方はここで決める。画面は、押したマスを渡すだけ。
import { BALANCE } from '../data/balance';
import { headcount, type ClampedAssignments } from './commands';
import { skillPupils, teachBySkill, weeksUntilSkill } from './crafts';
import { createRng, int, pick, type Rng } from './rng';
import type { GameState } from './types';

const T = BALANCE.tracking;

export interface TrackView {
  /** 最高の出来なら経験を積むネームド */
  pupils: string[];
  /** 通るマスの番号（左上が 0、右下が cols × rows − 1）。下から上へ進む */
  path: number[];
  cols: number;
  rows: number;
  /** 1 歩ごとに見せる秒数 */
  stepSeconds: number;
  weeksLeft: number;
  /** 出来（0〜3）ごとの効果の文 */
  effects: string[];
}

export interface TrackState {
  /** 正しくたどれた歩数 */
  steps: number;
  misses: number;
  /** まちがえてよい残りの回数 */
  missesLeft: number;
  over: boolean;
  grade: number;
}

/** その週の足あと。同じ週なら、いつも同じ */
export function trackPath(state: Pick<GameState, 'seed' | 'week' | 'difficulty'>): number[] {
  const rng = createRng(Math.imul(state.seed ^ 0x5bd1e995, 0x9e3779b1) ^ Math.imul(state.week + 1, 0x27d4eb2f));
  // 行き止まりになったら、同じ乱数の続きで引きなおす
  for (;;) {
    const path = walk(rng, T.steps[state.difficulty]);
    if (path) return path;
  }
}

/** 下の端から上の端まで、ちょうど length 歩で着く道。着けなければ null */
function walk(rng: Rng, length: number): number[] | null {
  const { cols, rows } = T;
  let col = int(rng, 0, cols - 1);
  let row = rows - 1;
  const path = [row * cols + col];
  while (path.length < length) {
    const sideways = [col - 1, col + 1].filter((c) => c >= 0 && c < cols && !path.includes(row * cols + c));
    if (row > 0 && (sideways.length === 0 || int(rng, 0, 1) === 0)) row--;
    else if (sideways.length > 0) col = pick(rng, sideways)!;
    else return null;
    path.push(row * cols + col);
  }
  return row === 0 ? path : null;
}

/** 押したマスの順から、どこまでたどれたかを出す */
export function trackState(path: readonly number[], taps: readonly number[]): TrackState {
  let steps = 0;
  let misses = 0;
  for (const cell of taps) {
    if (steps >= path.length || misses > T.maxMisses) break;
    if (cell === path[steps]) steps++;
    else misses++;
  }
  const lost = misses > T.maxMisses;
  const done = steps >= path.length;
  return { steps, misses, missesLeft: Math.max(0, T.maxMisses - misses), over: lost || done, grade: done && !lost ? T.rewards.length - 1 - misses : 0 };
}

/** 足あとたどりの案内。偵察に誰も出ていない・もう移住先が見つかっているときは null */
export function getTrackView(state: GameState, a: ClampedAssignments): TrackView | null {
  if (state.status !== 'playing' || headcount(state, a, 'scout') === 0 || state.migrationOptions.length > 0) return null;
  const last = state.tracking;
  return {
    path: trackPath(state), cols: T.cols, rows: T.rows, stepSeconds: T.stepSeconds[state.difficulty],
    pupils: skillPupils(state, 'scout'),
    weeksLeft: weeksUntilSkill(state, last, T),
    effects: T.rewards.map((r) => (r.scout === 0 ? 'なにも見つからなかった' : `偵察 +${r.scout}${r.food > 0 ? `・食料 +${r.food}` : ''}`)),
  };
}

/** たどった結果を、その場で足す。土地が見つかる最後の 1 歩は、週の偵察に残す */
export function finishTracking(state: GameState, a: ClampedAssignments, taps: readonly number[]): GameState {
  const view = getTrackView(state, a);
  if (!view || view.weeksLeft > 0) return state;
  const { grade } = trackState(view.path, taps);
  const reward = T.rewards[grade]!;
  const next: GameState = {
    ...state,
    food: state.food + reward.food,
    scoutProgress: Math.max(state.scoutProgress, Math.min(BALANCE.scout.threshold - 1, state.scoutProgress + reward.scout)),
    tracking: { week: state.week, grade, perfects: (state.tracking?.perfects ?? 0) + (grade === T.rewards.length - 1 ? 1 : 0) },
  };
  return teachBySkill(next, 'scout', grade === T.rewards.length - 1);
}
