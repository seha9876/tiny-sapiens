// 一年のふり返り（SPEC §15）のテスト
import { describe, expect, it } from 'vitest';
import { newGame } from './setup';
import { getYearReview } from './yearReview';

describe('一年のふり返り', () => {
  it('1 年たつまでは null', () => {
    expect(getYearReview({ ...newGame(1), week: 47 })).toBeNull();
  });

  it('終わった年の記録だけを数え、思い出は種類ごとに 1 件・3 つまで・古い順', () => {
    const s = newGame(1);
    s.week = 96;
    s.history = [{ week: 0, population: 6, food: 0 }, { week: 48, population: 9, food: 0 }, { week: 96, population: 6, food: 0 }];
    s.chronicle = [
      { week: 10, kind: 'birth', text: '去年' },
      { week: 48, kind: 'birth', text: 'a' },
      { week: 50, kind: 'invention', text: '火' },
      { week: 60, kind: 'invention', text: '槍' },
      { week: 70, kind: 'legend', text: '伝説' },
      { week: 80, kind: 'hunt', text: '狩り' },
      { week: 85, kind: 'tribe', text: '部族' },
      { week: 95, kind: 'death', text: 'b' },
      { week: 96, kind: 'birth', text: '今年' },
    ];
    expect(getYearReview(s)).toEqual({ year: 2, births: 1, deaths: 1, inventions: 2, populationFrom: 9, populationTo: 6, memories: ['槍', '伝説', '部族'] });
  });
});
