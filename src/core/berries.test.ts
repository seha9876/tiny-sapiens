// 木の実つみ（SPEC §32）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { berryPlan, finishBerries, getBerryView, scoreBerries } from './berries';
import { clampAssignments } from './commands';
import { getModifier } from './modifiers';
import { newGame } from './setup';
import type { Difficulty, GameState } from './types';

const base = (week = 3): GameState => ({ ...newGame(1), week });
const plan = { gather: 2, hunt: 0, craft: 0, scout: 0 };
const idle = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const ripeOf = (s: GameState) => berryPlan(s).flatMap((x, i) => (x.kind === 'ripe' ? [i] : []));

describe('木の実つみ', () => {
  it('同じ茂みに重ならず、時間内におさまり、赤い実が十分ある', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as Difficulty[]) {
      for (let seed = 1; seed <= 200; seed++) {
        const items = berryPlan({ seed, week: 5, difficulty });
        expect(items).toEqual(berryPlan({ seed, week: 5, difficulty }));
        expect(items.filter((i) => i.kind === 'ripe').length).toBeGreaterThanOrEqual(4);
        for (const [n, x] of items.entries()) {
          expect(x.to).toBeLessThanOrEqual(BALANCE.berries.seconds);
          expect(x.slot).toBeLessThan(BALANCE.berries.slots);
          for (const y of items.slice(n + 1)) if (y.slot === x.slot) expect(y.from).toBeGreaterThan(x.to);
        }
      }
    }
  });

  it('全部つめば最高、毒きのこで下がる。二度おしても 1 つぶん', () => {
    const s = base();
    const items = berryPlan(s);
    const ripe = ripeOf(s);
    const all = items.map((_, i) => i);
    expect(scoreBerries(items, ripe).grade).toBe(3);
    expect(scoreBerries(items, [...ripe, ...ripe]).score).toBe(ripe.length);
    expect(scoreBerries(items, all).score).toBeLessThan(ripe.length);
    expect(scoreBerries(items, [])).toEqual({ score: 0, grade: 0 });
    expect(scoreBerries(items, [999]).score).toBe(0);
  });

  it('その週の採集だけに効き、間をあけないとまたできない', () => {
    const s = base();
    const a = clampAssignments(s, plan);
    const done = finishBerries(s, a, ripeOf(s));
    expect(getModifier(done, 'gather') / getModifier(s, 'gather')).toBeCloseTo(BALANCE.berries.rewards[3]!);
    expect(getModifier({ ...done, week: 4 }, 'gather')).toBeCloseTo(getModifier({ ...s, week: 4 }, 'gather'));
    expect(finishBerries(done, a, [])).toBe(done);
    expect(getBerryView({ ...done, week: 3 + BALANCE.berries.cooldownWeeks }, a)!.weeksLeft).toBe(0);
  });

  it('採集に誰も出ていない週と冬は、出ない', () => {
    const s = base();
    const nobody = { ...s, members: s.members.filter((m) => !m.named) };
    expect(getBerryView(nobody, clampAssignments(nobody, idle))).toBeNull();
    expect(getBerryView({ ...s, week: 40 }, clampAssignments(s, plan))).toBeNull();
  });
});
