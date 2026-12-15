// スコア（SPEC §12.2）のテスト
import { describe, expect, it } from 'vitest';
import { computeScore } from './score';
import { newGame } from './setup';
import type { Difficulty, GameState } from './types';

/** ネームドを外した、数えやすい状態（大人 4・老人 1・子ども 1 の 6 人） */
function plain(d: Difficulty = 'normal'): GameState {
  const s = newGame(1, d);
  for (const m of s.members) delete m.named;
  s.stats.peakPopulation = 6;
  return s;
}
const value = (s: GameState, label: string) => computeScore(s).items.find((i) => i.label === label)?.value;

describe('computeScore', () => {
  it('負けたら 生き延びた週 × 2 が入り、勝利・早さは入らない', () => {
    const s = { ...plain(), status: 'lost' as const, week: 50 };
    expect(value(s, '生き延びた週')).toBe(100);
    expect(value(s, '勝利')).toBeUndefined();
    expect(value(s, '早さ')).toBeUndefined();
  });

  it('勝てば 勝利 1000 と 早さ max(0, 300 − 週) × 3 が入る', () => {
    const won = { ...plain(), status: 'won' as const, week: 120 };
    expect(value(won, '勝利')).toBe(1000);
    expect(value(won, '早さ')).toBe(540);
    expect(value(won, '生き延びた週')).toBeUndefined();
    expect(value({ ...won, week: 400 }, '早さ')).toBe(0);
  });

  it('生き残った仲間 30・最大人口 10・発明 25', () => {
    const s = { ...plain(), inventions: ['fire' as const, 'trap' as const] };
    s.stats.peakPopulation = 9;
    expect(value(s, '生き残った仲間')).toBe(180);
    expect(value(s, '最大人口')).toBe(90);
    expect(value(s, '発明')).toBe(50);
  });

  it('ネームドの腕前は、生きているネームドの全仕事の Lv の合計 × 5', () => {
    const s = newGame(1);
    const named = s.members.filter((m) => m.named);
    expect(named.length).toBe(2);
    // 得意な仕事が Lv2、残り 3 つが Lv1 → 1 人 5 で、2 人 10 → 50 点
    expect(value(s, 'ネームドの腕前')).toBe(50);
    named[0]!.named!.skills.gather = 30; // Lv5
    const before = value(s, 'ネームドの腕前')!;
    const gatherLevel = (m: (typeof named)[number]) => m.named!.specialty === 'gather';
    expect(before).toBe(gatherLevel(named[0]!) ? 50 + (5 - 2) * 5 : 50 + (5 - 1) * 5);
  });

  it('大物の狩りは ★4 以上の獲物をしとめた回数 × 10', () => {
    const s = plain();
    // うさぎ・シカ・イノシシ（★3 以下）は数えない。マンモス・サーベルタイガーは大物
    s.stats.kills = { rabbit: 5, deer: 3, mammoth: 2, tiger: 1 };
    const big = computeScore(s).items.find((i) => i.label === '大物の狩り')!.value;
    expect(big).toBe(30);
  });

  it('亡くなった仲間は 1 人 −15', () => {
    const s = plain();
    s.stats.deaths = 4;
    expect(value(s, '亡くなった仲間')).toBe(-60);
  });

  it('合計は 項目の合計 × 難易度の倍率 を四捨五入した値（やさしい ×0.7・ふつう ×1・きびしい ×1.5）', () => {
    const build = (d: Difficulty): GameState => {
      const s = { ...plain(d), status: 'won' as const, week: 100, inventions: ['fire' as const] };
      s.stats.deaths = 1;
      return s;
    };
    // 1000 + 600 + 180 + 60 + 25 + 0 + 0 − 15 = 1850
    const normal = computeScore(build('normal'));
    expect(normal.multiplier).toBe(1);
    expect(normal.total).toBe(1850);
    expect(normal.items.reduce((t, i) => t + i.value, 0)).toBe(1850);
    const easy = computeScore(build('easy'));
    expect(easy.multiplier).toBe(0.7);
    expect(easy.total).toBe(1295);
    const hard = computeScore(build('hard'));
    expect(hard.multiplier).toBe(1.5);
    expect(hard.total).toBe(2775);
  });

  it('0 未満にはならない', () => {
    const s = { ...plain(), status: 'lost' as const, week: 0, members: [] };
    s.stats.deaths = 50;
    s.stats.peakPopulation = 0;
    expect(computeScore(s).total).toBe(0);
  });
});
