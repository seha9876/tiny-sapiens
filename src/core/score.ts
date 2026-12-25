// スコア（SPEC §12.2）。
import { getAnimalDef } from './defs';
import { difficultyOf } from './difficulty';
import { skillLevel, WORK_IDS } from './named';
import { getOriginDef } from './origins';
import { trialScore } from './trials';
import type { AnimalId, GameState } from './types';

export interface ScoreItem {
  label: string;
  value: number;
}

export interface ScoreResult {
  items: ScoreItem[];
  /** 難易度の倍率 × 起源の倍率 × 試練の倍率 */
  multiplier: number;
  /** （項目の合計 × 倍率）を四捨五入した値。0 未満にはしない */
  total: number;
}

const SCORE = {
  win: 1000,
  speedBase: 300,
  speedPerWeek: 3,
  weekLost: 2,
  survivor: 30,
  peak: 10,
  invention: 25,
  skillLevel: 5,
  bigGame: 10,
  /** この難しさ（★）以上の獲物を「大物」とする */
  bigGameDifficulty: 4,
  death: -15,
  legend: 100,
  quest: 20,
} as const;

/** 勝った・負けた（または途中）の state からスコアを出す。勝ったときだけ 勝利・早さ、負けたときだけ 生き延びた週 が入る */
export function computeScore(state: GameState): ScoreResult {
  const items: ScoreItem[] = [];
  if (state.status === 'won') {
    items.push({ label: '勝利', value: SCORE.win });
    items.push({ label: '早さ', value: Math.max(0, SCORE.speedBase - state.week) * SCORE.speedPerWeek });
  } else {
    items.push({ label: '生き延びた週', value: state.week * SCORE.weekLost });
  }
  items.push({ label: '生き残った仲間', value: state.members.length * SCORE.survivor });
  items.push({ label: '最大人口', value: state.stats.peakPopulation * SCORE.peak });
  items.push({ label: '発明', value: state.inventions.length * SCORE.invention });
  let levels = 0;
  for (const m of state.members) {
    if (!m.named) continue;
    for (const w of WORK_IDS) levels += skillLevel(m.named.skills[w]);
  }
  items.push({ label: 'ネームドの腕前', value: levels * SCORE.skillLevel });
  let big = 0;
  for (const [id, n] of Object.entries(state.stats.kills) as [AnimalId, number][]) {
    if (getAnimalDef(id).difficulty >= SCORE.bigGameDifficulty) big += n;
  }
  items.push({ label: '大物の狩り', value: big * SCORE.bigGame });
  if (state.legendsSlain.length > 0) items.push({ label: '伝説の獣', value: state.legendsSlain.length * SCORE.legend });
  if (state.stats.questsDone > 0) items.push({ label: 'かなえた願い', value: state.stats.questsDone * SCORE.quest });
  items.push({ label: '亡くなった仲間', value: state.stats.deaths * SCORE.death });
  const multiplier = Math.round(difficultyOf(state).score * (getOriginDef(state.origin).score ?? 1) * trialScore(state.trials) * 100) / 100;
  const sum = items.reduce((t, i) => t + i.value, 0);
  return { items, multiplier, total: Math.max(0, Math.round(sum * multiplier)) };
}
