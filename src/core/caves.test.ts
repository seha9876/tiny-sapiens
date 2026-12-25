// 洞窟たんけん（SPEC §30）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { enterCave, getCaveView, goDeeper, leaveCave } from './caves';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { GameState } from './types';

const base = (seed = 1): GameState => ({ ...newGame(seed), week: 10, food: 50 });
const start = (seed = 1) => {
  const s = base(seed);
  return enterCave(s, getCaveView(s).heroes[0]!.id);
};

describe('洞窟たんけん', () => {
  it('時期・間隔・食料・元気なネームドがそろうときだけ入れる', () => {
    expect(getCaveView(base()).ok).toBe(true);
    expect(getCaveView({ ...base(), week: 0 }).ok).toBe(false);
    expect(getCaveView({ ...base(), food: 1 }).reason).toContain('食料');
    const s = start();
    expect(s.food).toBe(50 - BALANCE.cave.foodCost);
    const back = leaveCave(s).state;
    expect(back.cave).toBeUndefined();
    expect(getCaveView(back).ok).toBe(false);
    expect(getCaveView({ ...back, week: 10 + BALANCE.cave.cooldownWeeks }).ok).toBe(true);
    const hurt = base();
    for (const m of hurt.members) m.injured = true;
    expect(getCaveView(hurt).reason).toContain('ネームド');
    const unnamed = base();
    expect(enterCave(unnamed, unnamed.members.find((m) => !m.named)!.id)).toBe(unnamed);
  });

  it('同じ道を選べば、いつも同じ結果。元の state は変えない', () => {
    const s = start();
    const before = structuredClone(s);
    expect(goDeeper(s, 0)).toEqual(goDeeper(s, 0));
    expect(s).toEqual(before);
    expect(goDeeper(s, 9)).toEqual({ state: s, log: [] });
  });

  it('引き返せば全部、しくじれば半分。進むほど危ない', () => {
    let injured = 0;
    let deep = 0;
    let first = 0;
    for (let seed = 1; seed <= 400; seed++) {
      let s = start(seed);
      while (s.cave) {
        const prev = s;
        const r = goDeeper(s, 0);
        s = r.state;
        if (s.cave) continue;
        const hero = s.members.find((m) => m.id === prev.cave!.heroId)!;
        if (hero.injured) {
          injured++;
          if (prev.cave!.depth === 0) first++;
          expect(s.food - prev.food).toBe(Math.floor((prev.cave!.loot.food ?? 0) / 2));
        } else {
          deep++;
          expect(s.stats.deepestCave).toBe(BALANCE.cave.maxDepth);
          expect(s.wisdom).toBeGreaterThanOrEqual(prev.wisdom + BALANCE.cave.treasure.wisdom);
        }
      }
    }
    expect(injured + deep).toBe(400);
    expect(deep).toBeGreaterThan(20);
    expect(deep).toBeLessThan(200);
    expect(first).toBeLessThan(90);
  });

  it('たんけんの途中で週を進めても、持ち物は失われず、本流の乱数も変わらない', () => {
    const s = start();
    expect(s.rngState).toBe(base().rngState);
    const inside: GameState = { ...s, cave: { ...s.cave!, depth: 1, loot: { tools: 5 } } };
    const r = advanceTurnWith(inside, { gather: 0, hunt: 0, craft: 0, scout: 0 }, { events: false }).state;
    expect(r.cave).toBeUndefined();
    expect(r.tools).toBeGreaterThan(5);
  });
});
