import { describe, expect, it } from 'vitest';
import { getCalendar } from './calendar';
import { clampAssignments } from './commands';
import { ageYears, getAgeStage, getAssignableCount } from './population';
import { chance, createRng, float, int, next, pick, weightedPick } from './rng';
import { newGame } from './setup';
import { getModifier } from './modifiers';

describe('calendar', () => {
  it('computes year/season/week', () => {
    expect(getCalendar(0)).toEqual({ year: 1, season: 'spring', seasonName: '春', weekOfSeason: 1 });
    expect(getCalendar(11)).toMatchObject({ season: 'spring', weekOfSeason: 12 });
    expect(getCalendar(12)).toMatchObject({ season: 'summer', weekOfSeason: 1 });
    expect(getCalendar(24).season).toBe('autumn');
    expect(getCalendar(36)).toMatchObject({ season: 'winter', seasonName: '冬' });
    expect(getCalendar(47)).toMatchObject({ year: 1, season: 'winter', weekOfSeason: 12 });
    expect(getCalendar(48)).toMatchObject({ year: 2, season: 'spring', weekOfSeason: 1 });
  });
});

describe('rng', () => {
  it('is deterministic and in range', () => {
    const a = createRng(123);
    const b = createRng(123);
    const xs = Array.from({ length: 50 }, () => next(a));
    const ys = Array.from({ length: 50 }, () => next(b));
    expect(xs).toEqual(ys);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(a.state).toBe(b.state);
  });
  it('helpers stay in range', () => {
    const r = createRng(7);
    for (let i = 0; i < 200; i++) {
      const f = float(r, 0.3, 1.7);
      expect(f >= 0.3 && f < 1.7).toBe(true);
      const n = int(r, 2, 4);
      expect([2, 3, 4]).toContain(n);
    }
    expect(chance(r, 1)).toBe(true);
    expect(chance(r, 0)).toBe(false);
    expect(pick(r, [])).toBeUndefined();
    expect(weightedPick(r, ['a', 'b'], (x) => (x === 'a' ? 0 : 1))).toBe('b');
  });
});

describe('setup / population', () => {
  it('creates the initial tribe', () => {
    const s = newGame(1);
    expect(s.members.length).toBe(6);
    expect(s.members.filter((m) => getAgeStage(m) === 'adult').length).toBe(4);
    expect(s.members.filter((m) => getAgeStage(m) === 'elder').length).toBe(1);
    expect(s.members.filter((m) => getAgeStage(m) === 'child').length).toBe(1);
    expect(new Set(s.members.map((m) => m.name)).size).toBe(6);
    expect(s).toMatchObject({ food: 30, tools: 2, wisdom: 0, week: 0, weather: 'sunny', status: 'playing' });
    // ネームド 2 人は人数の割り振りには入らない
    expect(s.schemaVersion).toBe(10);
    expect(s.members.filter((m) => m.named).length).toBe(2);
    expect(getAssignableCount(s)).toBe(3);
    expect(newGame(1)).toEqual(s);
  });
  it('age stages and years', () => {
    expect(getAgeStage({ ageWeeks: 47 })).toBe('child');
    expect(getAgeStage({ ageWeeks: 48 })).toBe('adult');
    expect(getAgeStage({ ageWeeks: 383 })).toBe('adult');
    expect(getAgeStage({ ageWeeks: 384 })).toBe('elder');
    // 見た目の年齢: 段階の境目で 13・45 歳、上は 70 歳まで
    expect([0, 47, 48, 383, 384, 576, 9999].map((ageWeeks) => ageYears({ ageWeeks }))).toEqual([0, 12, 13, 44, 45, 70, 70]);
  });
});

describe('clampAssignments', () => {
  const s = newGame(1); // ネームドを外して、割り振れる人数を 5 にする
  for (const m of s.members) delete m.named;
  it('floors, removes negatives, fills rest', () => {
    expect(clampAssignments(s, { gather: 1.9, hunt: -2, craft: 0, scout: 0 })).toEqual({ gather: 1, hunt: 0, craft: 0, scout: 0, rest: 4 });
  });
  it('reduces in order scout, craft, hunt, gather', () => {
    expect(clampAssignments(s, { gather: 3, hunt: 3, craft: 2, scout: 2 })).toEqual({ gather: 3, hunt: 2, craft: 0, scout: 0, rest: 0 });
    expect(clampAssignments(s, { gather: 9, hunt: 0, craft: 0, scout: 0 })).toMatchObject({ gather: 5, rest: 0 });
  });
  it('injured and children are not assignable', () => {
    const t = structuredClone(s);
    t.members[0]!.injured = true;
    expect(getAssignableCount(t)).toBe(4);
    expect(clampAssignments(t, { gather: 5, hunt: 0, craft: 0, scout: 0 }).gather).toBe(4);
  });
});

describe('modifiers', () => {
  it('multiplies same target', () => {
    expect(getModifier(['fire', 'fur_clothes'], 'weatherDamage')).toBeCloseTo(0.25);
    expect(getModifier([], 'hunt')).toBe(1);
    expect(getModifier(['stone_tools', 'spear'], 'hunt')).toBeCloseTo(1.15 * 1.15);
    expect(getModifier(['spear'], 'huntSuccess')).toBeCloseTo(1.2);
  });
});
