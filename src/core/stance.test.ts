import { describe, expect, it } from 'vitest';
import { advanceTurn, newGame, previewHunt, previewWork, setHuntStance } from './index';

describe('狩りの構え', () => {
  const base = newGame(3);
  const a = { gather: 0, hunt: 3, craft: 0, scout: 0 };

  it('変えなければ「ふつう」で、同じものを選んでも状態は変わらない', () => {
    expect(base.huntStance).toBe('normal');
    expect(setHuntStance(base, 'normal')).toBe(base);
  });

  it('慎重は危険が半分、大胆は危険が増える。成功率は変わらない', () => {
    const n = previewHunt(base, a);
    const c = previewHunt(setHuntStance(base, 'careful'), a);
    const b = previewHunt(setHuntStance(base, 'bold'), a);
    expect(c.injury).toBeCloseTo(n.injury * 0.5);
    expect(b.injury).toBeCloseTo(n.injury * 1.8);
    expect(b.success).toBe(n.success);
    expect(previewWork(setHuntStance(base, 'bold'), a).hunt).not.toBe(previewWork(base, a).hunt);
  });

  it('大胆な狩りは土地をやせさせ、構えは次の週も続く', () => {
    const n = advanceTurn(base, a).state;
    const b = advanceTurn(setHuntStance(base, 'bold'), a).state;
    expect(b.region.abundance).toBeLessThan(n.region.abundance);
    expect(b.huntStance).toBe('bold');
  });
});
