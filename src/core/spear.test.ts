// 槍投げ（SPEC §28）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { clampAssignments } from './commands';
import { huntSuccessChance } from './hunting';
import { getModifier } from './modifiers';
import { newGame } from './setup';
import { finishSpear, getSpearView, preyPosition, spearHits } from './spear';
import type { GameState } from './types';

const base = (patch: Partial<GameState> = {}): GameState => ({ ...newGame(1), prey: 'deer', ...patch });
const a = (s: GameState, hunt = 2) => clampAssignments(s, { gather: 0, hunt, craft: 0, scout: 0 });

describe('槍投げ', () => {
  it('狩りに出ていて、手ごたえのある獲物の週だけ', () => {
    const s = base();
    for (const m of s.members) if (m.named) m.named.job = 'gather';
    expect(getSpearView(s, a(s))).toMatchObject({ weeksLeft: 0, hitsThisWeek: null });
    expect(getSpearView(s, a(s, 0))).toBeNull();
    expect(getSpearView({ ...s, prey: 'rabbit' }, a(s))).toBeNull();
    const legend = { id: 'great_antler' as const, hp: 9, maxHp: 34, leaveWeek: 9 };
    expect(getSpearView({ ...s, prey: 'rabbit', legend, huntTarget: 'legend' }, a(s))!.target.legend).toBe('great_antler');
  });

  it('当てた数だけ、その週の狩りが有利になる。次の週には残らない', () => {
    const s = base();
    const chance = [0, 1, 2, 3].map((n) => huntSuccessChance(finishSpear(s, a(s), n), { hunt: 2 }));
    expect(chance[0]).toBe(huntSuccessChance(s, { hunt: 2 }));
    for (let i = 1; i < 4; i++) expect(chance[i]!).toBeGreaterThan(chance[i - 1]!);
    const done = finishSpear(s, a(s), 3);
    expect(done.spear!.perfects).toBe(1);
    expect(getModifier({ ...done, week: 1 }, 'hunt')).toBe(getModifier({ ...s, week: 1 }, 'hunt'));
  });

  it('続けては投げられない', () => {
    const s = finishSpear(base(), a(base()), 1);
    expect(finishSpear(s, a(s), 3)).toBe(s);
    const later = { ...s, week: BALANCE.spear.cooldownWeeks };
    expect(finishSpear(later, a(later), 99).spear!.hits).toBe(3);
  });

  it('でたらめに投げるより、見こして投げるほうがずっと当たる', () => {
    for (const d of [2, 3, 4, 5]) {
      const times = Array.from({ length: 4000 }, (_, i) => i * 0.01);
      for (const t of times) {
        expect(preyPosition(t, d)).toBeGreaterThan(0);
        expect(preyPosition(t, d)).toBeLessThan(1);
      }
      const share = times.filter((t) => spearHits(t, d)).length / times.length;
      expect(share, `強さ ${d}`).toBeGreaterThan(0.15);
      expect(share, `強さ ${d}`).toBeLessThan(0.45);
      // 1 回の当たりの間は、人が反応できる長さがある
      const runs = times.map((t) => (spearHits(t, d) ? '1' : '0')).join('').match(/01+(?=0)/g)!.map((r) => (r.length - 1) * 10);
      expect(Math.min(...runs), `強さ ${d}`).toBeGreaterThanOrEqual(130);
    }
  });
});
