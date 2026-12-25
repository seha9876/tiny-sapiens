// 食事の量（SPEC §33）のテスト
import { describe, expect, it } from 'vitest';
import { computeConsumption } from './food';
import { getMeal, nextMeal, setMeal } from './meals';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { GameState } from './types';

const base = (): GameState => {
  const s = { ...newGame(3), food: 100 };
  for (const m of s.members) m.health = 60;
  return s;
};
const plan = { gather: 2, hunt: 0, craft: 0, scout: 0 };
const health = (s: GameState) => s.members.reduce((t, m) => t + m.health, 0) / s.members.length;

describe('食事の量', () => {
  it('欄のない昔のセーブは「ふつう」', () => {
    expect(getMeal({}).id).toBe('normal');
  });

  it('ひと回りして元にもどる', () => {
    let s = base();
    const seen = [];
    for (let i = 0; i < 3; i++) {
      s = setMeal(s, nextMeal(s));
      seen.push(getMeal(s).id);
    }
    expect(seen).toEqual(['plenty', 'less', 'normal']);
    expect(setMeal(s, 'normal')).toBe(s);
  });

  it('ひかえめは食料が減りにくく体力が下がり、たっぷりはその逆', () => {
    const s = base();
    const less = setMeal(s, 'less');
    const plenty = setMeal(s, 'plenty');
    expect(computeConsumption(less)).toBeCloseTo(computeConsumption(s) * 0.8);
    expect(computeConsumption(plenty)).toBeCloseTo(computeConsumption(s) * 1.25);
    const after = (x: GameState) => health(advanceTurnWith(x, plan, { events: false }).state);
    expect(after(less)).toBeCloseTo(after(s) - 3);
    expect(after(plenty)).toBeCloseTo(after(s) + 3);
  });
});
