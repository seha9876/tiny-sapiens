// おまかせ割り振りとまとめて進める処理（SPEC §20）、ターンの要約のテスト
import { describe, expect, it } from 'vitest';
import { advanceWeeks, suggestAssignments } from './advisor';
import { getAssignableCount, getUnnamedAssignable } from './population';
import { newGame } from './setup';
import { summarizeTurn } from './summary';
import { advanceTurn } from './turn';
import type { GameState } from './types';

const sum = (a: { gather: number; hunt: number; craft: number; scout: number }) => a.gather + a.hunt + a.craft + a.scout;
const work = { gather: 2, hunt: 0, craft: 0, scout: 0 };

describe('おまかせ割り振り', () => {
  it('人数の上限を守り、負の数がない', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const food of [0, 30, 500]) {
        const s = { ...newGame(seed), food };
        const a = suggestAssignments(s);
        expect(sum(a)).toBeLessThanOrEqual(getAssignableCount(s));
        for (const n of [a.gather, a.hunt, a.craft, a.scout]) expect(n).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('健康 45 未満の者の人数ぶんは働かせない', () => {
    const s = newGame(1);
    const able = getUnnamedAssignable(s);
    able[0]!.health = 44;
    able[1]!.health = 10;
    expect(sum(suggestAssignments(s))).toBe(able.length - 2);
  });
});

describe('まとめて進める', () => {
  it('同じ回数だけ advanceTurn したのと同じ state になり、週ごとに見出しが付く', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const start = { ...newGame(seed), food: 200 };
      const before = structuredClone(start);
      const r = advanceWeeks(start, work, 3);
      expect(start).toEqual(before);
      expect(r.weeks).toBeGreaterThanOrEqual(1);
      expect(r.weeks).toBeLessThanOrEqual(3);
      let s: GameState = start;
      for (let i = 0; i < r.weeks; i++) s = advanceTurn(s, work).state;
      expect(r.state).toEqual(s);
      expect(r.log.filter((e) => e.heading)).toHaveLength(r.weeks);
      expect(r.log[0]!.heading).toBe(true);
    }
  });

  it('イベントの選択待ちなら進まない', () => {
    const s: GameState = { ...newGame(1), pendingEvent: { id: 'cold_wind' }, week: 36 };
    expect(advanceWeeks(s, work)).toMatchObject({ weeks: 0, log: [], state: s });
  });

  it('季節の変わり目で止まる', () => {
    expect(advanceWeeks({ ...newGame(1), week: 11, food: 500 }, work).weeks).toBe(1);
  });

  it('飢えで止まる', () => {
    expect(advanceWeeks({ ...newGame(1), food: 0 }, { ...work, gather: 0 }).weeks).toBe(1);
  });

  it('既定では最大 4 週まで', () => {
    for (let seed = 1; seed <= 30; seed++) {
      expect(advanceWeeks({ ...newGame(seed), food: 500 }, work).weeks).toBeLessThanOrEqual(4);
    }
  });
});

describe('ターンの要約', () => {
  it('前後の増減を、値は切り捨て・差は小数 1 桁で返す', () => {
    const s = { ...newGame(1), food: 10.55, tools: 2, wisdom: 1 };
    const after = { ...s, food: 7.25, tools: 3.25, wisdom: 1, members: s.members.slice(1) };
    const d = Object.fromEntries(summarizeTurn(s, after).map((x) => [x.key, [x.before, x.after, x.delta]]));
    expect(d).toEqual({
      population: [s.members.length, s.members.length - 1, -1],
      food: [10, 7, -3.3],
      tools: [2, 3, 1.3],
      wisdom: [1, 1, 0],
    });
  });
});

describe('advanceWeeks の止まりどき', () => {
  it('同じ週に死亡と出生があって人数が変わらなくても、死亡の週で止まる', () => {
    const s = { ...newGame(13), food: 500, blessings: ['rabbit' as const] };
    s.members = s.members.map((m) => (m.ageWeeks === 400 ? { ...m, ageWeeks: 575 } : m));
    const r = advanceWeeks(s, { gather: 3, hunt: 0, craft: 0, scout: 0 });
    expect(r.state.stats.deaths).toBe(1);
    expect(r.weeks).toBe(1);
  });
});
