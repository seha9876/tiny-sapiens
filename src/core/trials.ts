// 試練（SPEC §22）。
import { TRIALS } from '../data/trials';
import type { AchievementId, GameState, TrialDef, TrialId } from './types';

export function getTrialDefs(ids: readonly TrialId[] | undefined): TrialDef[] {
  return TRIALS.filter((t) => ids?.includes(t.id));
}

/** 試練の分の得点の倍率（1 + それぞれの上乗せの合計） */
export function trialScore(ids: readonly TrialId[] | undefined): number {
  return Math.round((1 + getTrialDefs(ids).reduce((t, d) => t + d.score, 0)) * 100) / 100;
}

export function blessingsSilenced(state: Pick<GameState, 'trials'>): boolean {
  return getTrialDefs(state.trials).some((d) => d.noBlessings);
}

/** 試練は、一度でも勝つと選べるようになる */
export function trialsUnlocked(achievements: Partial<Record<AchievementId, unknown>>): boolean {
  return (['win_agriculture', 'win_pastoralism', 'win_village', 'win_alliance'] as const).some((id) => achievements[id] !== undefined);
}

export function listTrials(): TrialDef[] {
  return TRIALS;
}
