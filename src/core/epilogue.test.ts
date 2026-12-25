// 勝ったあとの物語（SPEC §25）のテスト
import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { checkAchievements } from './achievements';
import { canContinue, continueAfterVictory, getEpilogueView, getWarmthView, improveWarmth } from './epilogue';
import { canResearch, research } from './inventions';
import { getModifier } from './modifiers';
import { buildShareText } from './report';
import { newGame } from './setup';
import { getAllianceView } from './tribes';
import { advanceTurn } from './turn';
import type { GameState } from './types';

function winner(): GameState {
  const s = { ...newGame(1), week: 100, wisdom: 900, food: 500, materials: { hide: 99, bone: 99, herb: 99 } };
  s.inventions = INVENTIONS.filter((i) => !i.victory).map((i) => i.id);
  return research(s, 'agriculture').state;
}

describe('勝ったあとの物語', () => {
  it('勝った部族だけが始められ、勝ち方は残る', () => {
    expect(canContinue(newGame(1))).toBe(false);
    const w = winner();
    expect(w.status).toBe('won');
    const s = continueAfterVictory(w).state;
    expect(s).toMatchObject({ status: 'playing', victory: 'agriculture', epilogueFrom: 100 });
    expect(canContinue(s)).toBe(false);
    expect(canContinue({ ...s, status: 'won' })).toBe(false);
    expect(w.status).toBe('won');
    expect(advanceTurn(s, { gather: 3, hunt: 0, craft: 0, scout: 0 }).state.week).toBe(101);
  });

  it('ほかの新しい時代の発明をしても終わらず、補正が効く。大集会は開けない', () => {
    const s = continueAfterVictory(winner()).state;
    expect(canResearch(s, 'pastoralism').ok).toBe(true);
    const r = research(s, 'pastoralism').state;
    expect(r).toMatchObject({ status: 'playing', victory: 'agriculture' });
    expect(getModifier(r, 'consumption')).toBeLessThan(getModifier(s, 'consumption'));
    expect(getAllianceView(s).reason).toBe('新しい時代は、もうはじまっている');
  });

  it('寒さへの工夫は、重ねるほど高くなり、実りが増える', () => {
    expect(getWarmthView(winner())).toBeNull();
    const s = { ...continueAfterVictory(winner()).state, week: 145, wisdom: 200 };
    const before = getModifier(s, 'gather');
    const r = improveWarmth(s).state;
    expect(r).toMatchObject({ warmth: 1, wisdom: 120 });
    expect(r.materials.hide).toBe(s.materials.hide - 6);
    expect(getModifier(r, 'gather')).toBeCloseTo(before * 1.1);
    expect(getEpilogueView(r)!.yieldPercent).toBe(86);
    expect(getWarmthView(r)!.wisdom).toBe(112);
    expect(improveWarmth({ ...r, wisdom: 111 }).state.warmth).toBe(1);
    expect(getWarmthView({ ...r, materials: { hide: 0, bone: 99, herb: 0 } })!.reason).toBe('毛皮が足りない');
  });

  it('越えた冬を数え、10 年目を越えると実績になる', () => {
    const s = continueAfterVictory(winner()).state;
    expect(getEpilogueView(newGame(1))).toBeNull();
    expect(getEpilogueView({ ...s, week: 145 })).toEqual({ year: 4, weeksSince: 45, winters: 1, yieldPercent: 78 });
    expect(checkAchievements({ ...s, week: 479 })).not.toContain('epilogue_ten');
    expect(checkAchievements({ ...s, week: 480 })).toContain('epilogue_ten');
    expect(buildShareText({ ...s, status: 'lost', week: 300, members: [] })).toContain('7 年の物語');
    expect(checkAchievements({ ...newGame(1), week: 480 })).not.toContain('epilogue_ten');
  });
});
