// 冬の種類と年ごとのきびしさ（SPEC §16）のテスト
import { describe, expect, it } from 'vitest';
import { currentSeason, iceAgeAdd, rollWinterKind } from './climate';
import { getSeasonDef } from './defs';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import { getWinterOutlook } from './winter';
import type { GameState, WinterKind } from './types';

const idle = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const step = (s: GameState) => advanceTurnWith(s, idle, { events: false }).state;
const at = (week: number, patch: Partial<GameState> = {}): GameState => ({ ...newGame(2), week, food: 500, ...patch });

describe('冬の種類', () => {
  it('秋になる週に決まり、春になる週に null へ戻る', () => {
    const autumn = step(at(23));
    expect(autumn.winterKind).not.toBeNull();
    expect(step(at(47, { winterKind: 'mild' })).winterKind).toBeNull();
    expect(step(at(10)).winterKind).toBeNull();
  });

  it('冬の週だけ効く（大雪は採集 ×0.4）', () => {
    const base = getSeasonDef('winter');
    expect(currentSeason({ week: 36, winterKind: 'snowy' }).gather).toBeCloseTo(base.gather * 0.4);
    expect(currentSeason({ week: 24, winterKind: 'snowy' })).toEqual(getSeasonDef('autumn'));
  });

  it('1 年目に獣の冬は出ない。2 年目には出うる', () => {
    const rng = createRng(1);
    const first = new Set(Array.from({ length: 2000 }, () => rollWinterKind({ week: 24 }, rng)));
    const second = new Set(Array.from({ length: 2000 }, () => rollWinterKind({ week: 72 }, rng)));
    expect(first.has('beasts')).toBe(false);
    expect(second.has('beasts')).toBe(true);
  });

  it('年を追うごとに冬の消費が増え、上限は 0.44', () => {
    expect(iceAgeAdd(36)).toBe(0);
    expect(iceAgeAdd(84)).toBeCloseTo(0.11);
    expect(iceAgeAdd(48 * 20)).toBeCloseTo(0.44);
    expect(currentSeason({ week: 84 }).consumption).toBeCloseTo(getSeasonDef('winter').consumption + 0.11);
  });

  it.each<[WinterKind, number]>([['mild', 0], ['normal', 0], ['snowy', 1], ['bitter', 1], ['beasts', 1]])(
    '%s の冬を越えると harshWinters は %i',
    (kind, n) => {
      expect(step(at(47, { winterKind: kind })).stats.harshWinters).toBe(n);
    },
  );

  it('冬の見通しは秋のうちから冬の種類を反映する', () => {
    const s = at(34);
    const need = (winterKind: WinterKind) => getWinterOutlook({ ...s, winterKind }, { ...idle, gather: 4 })!;
    expect(need('snowy').weeklyNet).toBeLessThan(need('normal').weeklyNet);
    expect(need('bitter').weeklyNet).toBeLessThan(need('normal').weeklyNet);
  });
});
