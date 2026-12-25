// 季節の行事（SPEC §26）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { RITES } from '../data/rites';
import { getModifier } from './modifiers';
import { getRiteView, holdRite, riteCost } from './rites';
import { newGame } from './setup';

describe('季節の行事', () => {
  it('どの季節にも 2 つずつある', () => {
    for (const week of [0, 12, 24, 36]) expect(getRiteView({ ...newGame(1), week }).options).toHaveLength(2);
    expect(new Set(RITES.map((r) => r.id)).size).toBe(8);
  });

  it('食料を使って開き、6 週で終わる。同じ季節には 1 回だけ', () => {
    const s = { ...newGame(1), week: 48, food: 100 };
    const base = getModifier(s, 'birth');
    const r = holdRite(s, 'budding').state;
    expect(r.food).toBe(100 - riteCost(s));
    expect(getModifier(r, 'birth')).toBeCloseTo(base * 2);
    expect(getRiteView(r)).toMatchObject({ ok: false, reason: 'この季節は、もう開いた', active: { weeksLeft: BALANCE.rite.weeks } });
    expect(holdRite(r, 'pathfinding').state).toBe(r);
    const ended = { ...r, week: 48 + BALANCE.rite.weeks };
    expect(getModifier(ended, 'birth')).toBeCloseTo(base);
    expect(getRiteView(ended).active).toBeNull();
    expect(getRiteView({ ...r, week: 60 }).ok).toBe(true);
  });

  it('最初の季節は開けず、たくわえが心ぼそければ注意が出る', () => {
    expect(getRiteView({ ...newGame(1), food: 100 })).toMatchObject({ ok: false, reason: 'あと 12 週で開ける' });
    const s = { ...newGame(1), week: 48 };
    expect(getRiteView({ ...s, food: 100 }).warning).toBeNull();
    expect(getRiteView({ ...s, food: riteCost(s) + 1 }).warning).toContain('0 週ぶん');
  });

  it('食料が足りない・季節がちがう行事は開けない', () => {
    const s = { ...newGame(1), week: 48 };
    const poor = { ...s, food: riteCost(s) - 1 };
    expect(holdRite(poor, 'budding').state).toBe(poor);
    const rich = { ...s, food: 100 };
    expect(holdRite(rich, 'harvest').state).toBe(rich);
  });

  it('「行事を開く」願いがかなう', () => {
    const s = { ...newGame(1), week: 48, food: 100 };
    s.quest = { id: 'hold_rite', target: 1, progress: 0, deadline: 60, baseline: 0, done: false };
    const r = holdRite(s, 'budding');
    expect(r.state.quest!.done).toBe(true);
    expect(r.state.rite!.count).toBe(1);
    expect(r.log.length).toBeGreaterThan(1);
  });
});
