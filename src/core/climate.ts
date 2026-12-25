// 冬の種類と、年ごとにきびしくなる冬（SPEC §16）。季節の係数はここを通して読む。
import { BALANCE } from '../data/balance';
import { WINTER_KINDS } from '../data/winterKinds';
import { getCalendar } from './calendar';
import { getSeasonDef } from './defs';
import { difficultyOf } from './difficulty';
import { weightedPick, type Rng } from './rng';
import type { Difficulty, GameState, SeasonDef, WinterKind, WinterKindDef } from './types';

export type ClimateState = Pick<GameState, 'week'> & { winterKind?: WinterKind | null; difficulty?: Difficulty };

export function getWinterKindDef(kind: WinterKind | null | undefined): WinterKindDef {
  return WINTER_KINDS.find((k) => k.id === kind) ?? WINTER_KINDS.find((k) => k.id === 'normal')!;
}

/** 冬の種類の効果。冬でなければ null */
export function activeWinter(state: Partial<ClimateState>): WinterKindDef | null {
  if (state.week === undefined || getCalendar(state.week).season !== 'winter') return null;
  return getWinterKindDef(state.winterKind);
}

/** 年を追うごとに増える、冬の消費の足し込み。1 年目は 0 */
export function iceAgeAdd(week: number): number {
  const I = BALANCE.iceAge;
  return Math.min(I.max, I.add * (getCalendar(week).year - 1));
}

/** その年の冬の係数（冬の種類と、年ごとのきびしさをふくむ） */
export function winterSeason(state: ClimateState): SeasonDef {
  const base = getSeasonDef('winter');
  const k = getWinterKindDef(state.winterKind);
  return {
    ...base,
    gather: base.gather * k.gather,
    hunt: base.hunt * k.hunt,
    consumption: (base.consumption + iceAgeAdd(state.week)) * k.consumption,
  };
}

/** 今週の季節の係数 */
export function currentSeason(state: ClimateState): SeasonDef {
  const id = getCalendar(state.week).season;
  return id === 'winter' ? winterSeason(state) : getSeasonDef(id);
}

/** 次の冬の種類を抽選する。きびしい冬の重みは、難易度の「悪いイベント」の倍率も掛ける */
export function rollWinterKind(state: ClimateState, rng: Rng): WinterKind {
  const first = getCalendar(state.week).year === 1;
  const bad = difficultyOf(state).badEvent;
  return weightedPick(rng, WINTER_KINDS, (k) => (first ? k.firstWeight : k.weight) * (k.harsh ? bad : 1))?.id ?? 'normal';
}
