import type { Difficulty } from '../core/types';

/** 難易度ごとの倍率（SPEC §12.1）。計算のときに掛ける */
export interface DifficultyDef {
  id: Difficulty;
  name: string;
  description: string;
  /** 食料の消費の倍率 */
  consumption: number;
  /** 悪いイベント（EventDef.bad）の重みの倍率 */
  badEvent: number;
  /** 最初の食料 */
  food: number;
  /** 略奪（tribe_raid）の重みの倍率。悪いイベントの倍率にさらに掛かる */
  raid: number;
  /** 発明の知恵のコストの倍率 */
  research: number;
  /** スコアの倍率 */
  score: number;
}

export const DIFFICULTIES: DifficultyDef[] = [
  { id: 'easy', name: 'やさしい', description: '食料にゆとりがあり、悪いことが起きにくい。', consumption: 0.85, badEvent: 0.6, food: 50, raid: 0.5, research: 0.9, score: 0.7 },
  { id: 'normal', name: 'ふつう', description: 'ほどよい手ごたえの、基本の遊び方。', consumption: 1, badEvent: 1, food: 30, raid: 1, research: 1, score: 1 },
  { id: 'hard', name: 'きびしい', description: '食料はかつかつで、災いも多い。得点は 1.5 倍。', consumption: 1.18, badEvent: 1.4, food: 20, raid: 1.5, research: 1.1, score: 1.5 },
];
