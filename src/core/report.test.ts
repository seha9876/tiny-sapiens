import { describe, expect, it } from 'vitest';
import { buildHistoryChart, buildShareText, historyWithNow } from './report';
import { computeScore } from './score';
import { newGame } from './setup';
import type { GameState, HistoryPoint } from './types';

const h = (week: number, population: number, food = 0): HistoryPoint => ({ week, population, food });

describe('buildHistoryChart', () => {
  it('点がなくても壊れない', () => {
    expect(buildHistoryChart([], 100, 50, 'population')).toEqual({
      points: [],
      path: '',
      max: 0,
      maxPoint: null,
      last: 0,
      winters: [],
    });
  });

  it('1 点なら中央に置き、帯は出ない', () => {
    const c = buildHistoryChart([h(40, 6)], 100, 50, 'population');
    expect(c.points).toEqual([{ x: 50, y: 0 }]);
    expect(c.path).toBe('M50 0');
    expect(c.winters).toEqual([]);
  });

  it('0 から最大値までを高さに合わせ、最大と最後の値を返す', () => {
    const c = buildHistoryChart([h(0, 5), h(4, 10), h(8, 2)], 100, 50, 'population');
    expect(c.points).toEqual([
      { x: 0, y: 25 },
      { x: 50, y: 0 },
      { x: 100, y: 40 },
    ]);
    expect(c.path).toBe('M0 25 L50 0 L100 40');
    expect(c.max).toBe(10);
    expect(c.maxPoint).toEqual({ x: 50, y: 0 });
    expect(c.last).toBe(2);
  });

  it('全部 0 でも NaN にならない。key で食料を選べる', () => {
    const c = buildHistoryChart([h(0, 5, 0), h(4, 5, 0)], 100, 50, 'food');
    expect(c.points.map((p) => p.y)).toEqual([50, 50]);
    expect(c.max).toBe(0);
  });

  it('冬の期間を帯にする（途中で切れる冬も）', () => {
    // 冬は各年の 36〜47 週
    const c = buildHistoryChart([h(0, 1), h(96, 1)], 96, 10, 'population');
    expect(c.winters).toEqual([
      { x: 36, width: 12 },
      { x: 84, width: 12 },
    ]);
    expect(buildHistoryChart([h(40, 1), h(44, 1)], 40, 10, 'population').winters).toEqual([{ x: 0, width: 40 }]);
  });
});

describe('historyWithNow', () => {
  it('今の週がまだ記録になければ足し、あればそのまま', () => {
    const s = { ...newGame(1), week: 6, food: 12.4 };
    const added = historyWithNow(s);
    expect(added[added.length - 1]).toEqual({ week: 6, population: s.members.length, food: 12 });
    const same = { ...s, week: 0 };
    expect(historyWithNow(same)).toBe(same.history);
  });
});

describe('buildShareText', () => {
  it('勝ち・今日の部族: 日付、勝ち方、週、人口、伝説、点', () => {
    const s: GameState = {
      ...newGame(1, 'normal', { daily: '2026-12-25' }),
      status: 'won',
      victory: 'agriculture',
      week: 134,
      legendsSlain: ['white_mammoth', 'one_eye_tiger'],
    };
    expect(buildShareText(s)).toBe(
      `tiny sapiens 今日の部族 2026-12-25\n🎉 新石器時代へ！ 134週 / 人口${s.members.length} / 伝説2 / ${computeScore(s).total}点`,
    );
  });

  it('負け・ふだんの遊び: 難易度と起源、最大人口。伝説 0 は出さない', () => {
    const s: GameState = { ...newGame(1, 'hard'), status: 'lost', week: 30, members: [] };
    const text = buildShareText(s);
    expect(text).toContain('（きびしい・旅の民）');
    expect(text).toContain(`30週 / 最大人口${s.stats.peakPopulation} / ${computeScore(s).total}点`);
    expect(text).not.toContain('伝説');
  });
});
