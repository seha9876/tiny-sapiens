// 部族ごとのつづきもの（SPEC §8.1）のテスト
import { describe, expect, it } from 'vitest';
import { TRIBE_STORIES } from '../data/tribeStories';
import { TRIBES } from '../data/tribes';
import { meetsCondition, resolveEvent } from './events';
import { newGame } from './setup';
import type { GameState, TribeId } from './types';

const none = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const def = (id: string) => TRIBE_STORIES.find((e) => e.id === id)!;

function met(id: TribeId): GameState {
  const s = newGame(3);
  s.week = 20;
  s.food = 100;
  s.tools = 10;
  s.materials = { hide: 9, bone: 9, herb: 9 };
  s.neighbors = [{ id, relation: 0, strength: 5, metWeek: 0, lastTradePeriod: -1 }];
  return s;
}
const play = (s: GameState, id: string, choice: number, tribeId: TribeId) => resolveEvent({ ...s, pendingEvent: { id, tribeId } }, choice);

describe('部族のつづきもの', () => {
  const pairs = TRIBES.map((t) => {
    const [a, b] = TRIBE_STORIES.filter((e) => e.condition?.tribe?.id === t.id);
    return { tribe: t.id, a: a!, b: b! };
  });

  it.each(pairs)('$tribe: どの選び方でも 20 週あとに 2 話めへ進み、くり返さない', ({ tribe, a, b }) => {
    const s = met(tribe);
    expect(meetsCondition(s, a.condition, none as never)).toBe(true);
    expect(meetsCondition(s, b.condition, none as never)).toBe(false);
    for (let i = 0; i < a.choices!.length; i++) {
      const after = play(s, a.id, i, tribe).state;
      expect(after).not.toBe(s);
      expect(meetsCondition(after, a.condition, none as never)).toBe(false);
      expect(meetsCondition({ ...after, week: 39 }, b.condition, none as never)).toBe(false);
      const later = { ...after, week: 40 };
      expect(meetsCondition(later, b.condition, none as never)).toBe(true);
      expect(meetsCondition({ ...later, neighbors: [] }, b.condition, none as never)).toBe(false);
      for (let j = 0; j < b.choices!.length; j++) {
        const end = play(later, b.id, j, tribe).state;
        expect(end.flags).toEqual([a.condition!.lacksFlag]);
        expect(meetsCondition({ ...end, week: 99 }, b.condition, none as never)).toBe(false);
      }
    }
  });

  it('1 話めの選び方で、2 話めの結果が変わる', () => {
    const s = met('wolf_fang');
    const end = (choice: number) => play({ ...play(s, 'wolf_warrior', choice, 'wolf_fang').state, week: 40 }, 'wolf_warrior_2', 0, 'wolf_fang').log[0]!;
    expect(end(0).text).toContain('借りは返す');
    expect(end(1).tone).toBe('bad');
    expect(end(2).text).toContain('おまえを見た');
    expect(def('wolf_warrior').title).toBe('傷ついた戦士');
  });
});
