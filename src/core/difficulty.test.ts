// 難易度・シード（SPEC §12.1）のテスト
import { describe, expect, it } from 'vitest';
import { DIFFICULTIES } from '../data/difficulty';
import { EVENTS } from '../data/events';
import { TRIBES } from '../data/tribes';
import { clampAssignments, headcounts } from './commands';
import { getDifficultyDef, listDifficulties, seedFromText } from './difficulty';
import { rollEvent } from './events';
import { computeConsumption, forecastFood } from './food';
import { canResearch, getResearchCost } from './inventions';
import { createRng } from './rng';
import { newGame } from './setup';
import type { Assignments, Difficulty, GameState, LogEntry, Neighbor, TribeId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const withDifficulty = (s: GameState, d: Difficulty): GameState => ({ ...s, difficulty: d });

function neighbor(id: TribeId, patch: Partial<Neighbor> = {}): Neighbor {
  const def = TRIBES.find((t) => t.id === id)!;
  return { id, relation: def.initialRelation, strength: def.strength, metWeek: 0, lastTradePeriod: -1, ...patch };
}

describe('newGame の難易度とシード', () => {
  it('既定はふつう。難易度とシードを state に持つ', () => {
    const s = newGame(5);
    expect(s.difficulty).toBe('normal');
    expect(s.seed).toBe(5);
    expect(s.schemaVersion).toBe(10);
    const h = newGame(9, 'hard');
    expect(h.difficulty).toBe('hard');
    expect(h.seed).toBe(9);
  });

  it('最初の食料は やさしい 50 / ふつう 30 / きびしい 20', () => {
    expect(newGame(1, 'easy').food).toBe(50);
    expect(newGame(1, 'normal').food).toBe(30);
    expect(newGame(1, 'hard').food).toBe(20);
  });

  it('同じシードなら、難易度が違っても初期の仲間と土地は同じ', () => {
    const a = newGame(7, 'easy');
    const b = newGame(7, 'hard');
    expect(a.members).toEqual(b.members);
    expect(a.region).toEqual(b.region);
  });

  it('難易度の表は 3 つで、listDifficulties は やさしい・ふつう・きびしい の順', () => {
    expect(DIFFICULTIES.length).toBe(3);
    expect(listDifficulties().map((d) => d.name)).toEqual(['やさしい', 'ふつう', 'きびしい']);
    expect(getDifficultyDef('hard').score).toBe(1.5);
  });
});

describe('倍率が効く', () => {
  it('食料の消費に掛かる（見通しの消費も同じ）', () => {
    const s = newGame(2);
    const normal = computeConsumption(withDifficulty(s, 'normal'));
    expect(computeConsumption(withDifficulty(s, 'easy'))).toBeCloseTo(normal * 0.85, 9);
    expect(computeConsumption(withDifficulty(s, 'hard'))).toBeCloseTo(normal * 1.18, 9);
    expect(forecastFood(withDifficulty(s, 'hard'), none).consumption).toBeCloseTo(normal * 1.18, 9);
  });

  it('発明の知恵のコストに掛かる（切り上げ。割引のあとに掛ける）', () => {
    const s = newGame(2);
    // 石器 10
    expect(getResearchCost(withDifficulty(s, 'normal'), 'stone_tools').wisdom).toBe(10);
    expect(getResearchCost(withDifficulty(s, 'easy'), 'stone_tools').wisdom).toBe(9);
    expect(getResearchCost(withDifficulty(s, 'hard'), 'stone_tools').wisdom).toBe(11);
    // 火 15 → やさしい 13.5 → 14、きびしい 16.5 → 17
    expect(getResearchCost(withDifficulty(s, 'easy'), 'fire').wisdom).toBe(14);
    expect(getResearchCost(withDifficulty(s, 'hard'), 'fire').wisdom).toBe(17);
    // baseWisdom は元のコストのまま
    expect(getResearchCost(withDifficulty(s, 'hard'), 'fire').baseWisdom).toBe(15);
    // 犬 75 を wolf_pup で半分（37.5）にしてから ×0.9 → 33.75 → 34
    const dog = withDifficulty({ ...s, flags: ['wolf_pup'] }, 'easy');
    expect(getResearchCost(dog, 'dog')).toMatchObject({ wisdom: 34, discounted: true });
  });

  it('足りるかどうかも難易度のコストで決まる', () => {
    const s = newGame(2);
    s.wisdom = 10;
    expect(canResearch(withDifficulty(s, 'normal'), 'stone_tools').ok).toBe(true);
    expect(canResearch(withDifficulty(s, 'hard'), 'stone_tools')).toEqual({ ok: false, reason: '知恵が足りない' });
  });

  it('悪いイベントは 11（略奪は略奪の倍率だけが掛かるので外す）', () => {
    expect(EVENTS.filter((e) => e.bad).map((e) => e.id).sort()).toEqual(
      ['beast_attack', 'bitter_night', 'cold_wind', 'flood', 'plague', 'storm_warning', 'tool_break', 'tribe_quarrel', 'earthquake', 'locusts', 'thin_ice'].sort(),
    );
  });

  /** 同じ状態から 1500 回抽選して、悪いイベントが選ばれた割合 */
  function badShare(d: Difficulty, patch: Partial<GameState> = {}): number {
    let events = 0;
    let bad = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const s = { ...newGame(3, d), week: 40, tools: 3, ...patch };
      const a = headcounts(s, clampAssignments(s, none));
      const log: LogEntry[] = [];
      rollEvent(s, createRng(seed), a, log);
      const title = log[0]?.text.match(/^【(.+?)】/)?.[1];
      if (!title) continue;
      events += 1;
      if (EVENTS.find((e) => e.title === title)?.bad) bad += 1;
    }
    return bad / events;
  }

  it('悪いイベントの重みが、やさしいで下がり、きびしいで上がる', () => {
    const easy = badShare('easy');
    const normal = badShare('normal');
    const hard = badShare('hard');
    expect(easy).toBeLessThan(normal);
    expect(normal).toBeLessThan(hard);
  });

  it('略奪は、悪いイベントの倍率にさらに略奪の倍率が掛かる', () => {
    const raidShare = (d: Difficulty) => {
      let raid = 0;
      let all = 0;
      for (let seed = 1; seed <= 2000; seed++) {
        const s = { ...newGame(3, d), week: 5, neighbors: [neighbor('wolf_fang', { relation: -50 })] };
        const log: LogEntry[] = [];
        rollEvent(s, createRng(seed), headcounts(s, clampAssignments(s, none)), log);
        if (!log[0]) continue;
        all += 1;
        if (s.pendingEvent?.id === 'tribe_raid') raid += 1;
      }
      return raid / all;
    };
    const easy = raidShare('easy');
    const normal = raidShare('normal');
    const hard = raidShare('hard');
    expect(easy).toBeLessThan(normal);
    expect(normal).toBeLessThan(hard);
    expect(normal).toBeGreaterThan(0);
  });
});

describe('seedFromText', () => {
  it('数字だけならその数（前後の空白は無視する）', () => {
    expect(seedFromText('42')).toBe(42);
    expect(seedFromText(' 7 ')).toBe(7);
    expect(seedFromText('0')).toBe(0);
    expect(seedFromText('2147483647')).toBe(2147483647);
  });

  it('文字列は 32 bit のハッシュで、同じ文字は同じシード、違う文字は違うシード', () => {
    const a = seedFromText('たんぽぽ');
    expect(seedFromText('たんぽぽ')).toBe(a);
    expect(seedFromText('  たんぽぽ  ')).toBe(a);
    expect(Number.isInteger(a)).toBe(true);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(2 ** 32);
    expect(seedFromText('abc')).not.toBe(seedFromText('abd'));
    expect(seedFromText('hello')).toBe(seedFromText('hello'));
  });

  it('大きすぎる数字・数字まじりの文字もハッシュにする（同じ文字は同じシード）', () => {
    const big = seedFromText('99999999999999');
    expect(big).toBe(seedFromText('99999999999999'));
    expect(big).toBeLessThan(2 ** 32);
    expect(seedFromText('12a')).toBe(seedFromText('12a'));
    expect(seedFromText('12a')).not.toBe(12);
  });

  it('作ったシードで同じゲームが始まる', () => {
    expect(newGame(seedFromText('mammoth')).members).toEqual(newGame(seedFromText('mammoth')).members);
  });
});
