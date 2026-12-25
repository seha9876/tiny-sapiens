// 今日の部族（SPEC §19）。日付から、誰でも同じになる始まり方を決める。純粋関数。
import { ORIGINS } from '../data/origins';
import { TRIALS } from '../data/trials';
import { seedFromText } from './difficulty';
import { chance, createRng, pick } from './rng';
import type { OriginId, TrialId } from './types';

/** 試練がつく日の割合 */
const TRIAL_CHANCE = 0.4;

export interface DailySetup {
  seed: number;
  origin: OriginId;
  trials: TrialId[];
  /** 「森の民・試練『長い氷』」のような表示用の文 */
  label: string;
}

/** date は YYYY-MM-DD。まだ解除していない起源も、この日だけ遊べる */
export function getDailySetup(date: string): DailySetup {
  // 部族そのもののシードとは別の列から選ぶ
  const rng = createRng(seedFromText(`daily-setup-${date}`));
  const origin = pick(rng, ORIGINS)!;
  const trial = chance(rng, TRIAL_CHANCE) ? pick(rng, TRIALS) : undefined;
  return {
    seed: seedFromText(`daily-${date}`),
    origin: origin.id,
    trials: trial ? [trial.id] : [],
    label: `${origin.name}${trial ? `・試練「${trial.name}」` : ''}`,
  };
}
