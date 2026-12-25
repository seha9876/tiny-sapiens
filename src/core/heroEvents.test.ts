import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { effectSummary, eligibleHeroes, getPendingEvent, resolveEvent } from './events';
import { newGame } from './index';
import type { GameState } from './types';

function withHero(id: string): { s: GameState; hero: number } {
  const s = newGame(3);
  const hero = s.members.find((m) => m.named)!;
  s.pendingEvent = { id, heroId: hero.id };
  return { s, hero: hero.id };
}

describe('ネームドが主役のできごと', () => {
  it('性格・仕事・相棒の条件で主役を選び、ケガ人は選ばない', () => {
    const s = newGame(3);
    const [a, b] = s.members.filter((m) => m.named);
    a!.named!.trait = 'brave';
    b!.named!.trait = 'swift';
    expect(eligibleHeroes(s, { trait: 'brave' })).toEqual([a]);
    a!.injured = true;
    expect(eligibleHeroes(s, { trait: 'brave' })).toEqual([]);
    expect(eligibleHeroes(s, { partner: true })).toEqual([]);
  });

  it('題名・文・選択肢の {hero} が名前になり、主役の情報が出る', () => {
    const { s, hero } = withHero('hero_diligent');
    const name = s.members.find((m) => m.id === hero)!.name;
    const v = getPendingEvent(s)!;
    expect(v.title).toBe(`休まない${name}`);
    expect(v.hero!.name).toBe(name);
    expect(JSON.stringify(v)).not.toMatch(/\{\w+\}/);
  });

  it('効果は主役だけにかかり、年代記にも名前が残る', () => {
    const { s, hero } = withHero('hero_diligent');
    for (const m of s.members) m.health = 50;
    const before = s.members.find((m) => m.id === hero)!;
    const r = resolveEvent(s, 1).state;
    const after = r.members.find((m) => m.id === hero)!;
    expect(after.health).toBe(35);
    expect(after.named!.skills[after.named!.specialty]).toBe(before.named!.skills[before.named!.specialty] + 4);
    expect(r.members.filter((m) => m.id !== hero).every((m) => m.health === 50)).toBe(true);
    expect(r.chronicle[r.chronicle.length - 1]!.text).toContain(before.name);
  });

  it('{hero} を使うのは、主役の条件があるできごとだけ', () => {
    for (const e of EVENTS) if (JSON.stringify(e).match(/\{hero\}|\{partner\}|"hero[A-Z]/)) expect(e.condition?.hero, e.id).toBeDefined();
    for (const e of EVENTS) if (JSON.stringify(e).includes('{partner}')) expect(e.condition?.hero?.partner, e.id).toBe(true);
  });
});

describe('できごとの結果の数字', () => {
  it('数で表せる効果だけをまとめる', () => {
    expect(effectSummary([{ type: 'food', amount: 12 }, { type: 'injure', count: 1 }, { type: 'material', id: 'hide', amount: -2 }])).toBe('（食料 +12・毛皮 -2）');
    expect(effectSummary([{ type: 'flag', flag: 'x' }])).toBe('');
  });
});
