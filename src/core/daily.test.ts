// 今日の部族（SPEC §19）のテスト
import { describe, expect, it } from 'vitest';
import { ORIGINS } from '../data/origins';
import { getDailySetup } from './daily';

describe('今日の部族', () => {
  const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

  it('同じ日付なら同じ、日付がちがえばシードもちがう', () => {
    expect(getDailySetup('2027-01-01')).toEqual(getDailySetup('2027-01-01'));
    expect(new Set(days.map((d) => getDailySetup(d).seed)).size).toBe(365);
  });

  it('1 年のうちに、どの起源もまんべんなく出て、試練の日は 4 割ほど', () => {
    const all = days.map(getDailySetup);
    for (const o of ORIGINS) expect(all.filter((d) => d.origin === o.id).length, o.id).toBeGreaterThan(25);
    const trials = all.filter((d) => d.trials.length > 0).length;
    expect(trials).toBeGreaterThan(105);
    expect(trials).toBeLessThan(190);
  });
});
