import { describe, expect, it } from 'vitest';
import { TRIALS } from '../data/trials';
import { checkAchievements } from './achievements';
import { offerBlessings } from './blessings';
import { newGame } from './index';
import { getModifier } from './modifiers';
import { createRng } from './rng';
import { computeScore } from './score';
import { trialScore, trialsUnlocked } from './trials';

const all = TRIALS.map((t) => t.id);

describe('試練', () => {
  it('選ばなければ空で、何も変わらない', () => {
    const s = newGame(1);
    expect(s.trials).toEqual([]);
    expect(trialScore(s.trials)).toBe(1);
  });

  it('重ねた試練の補正がすべて効く', () => {
    const plain = newGame(1);
    const s = newGame(1, 'normal', { trials: all });
    expect(getModifier(s, 'gather') / getModifier(plain, 'gather')).toBeCloseTo(0.85);
    expect(getModifier(s, 'researchCost')).toBeCloseTo(1.2);
    expect(getModifier(s, 'huntInjury')).toBeCloseTo(2);
  });

  it('得点の倍率は上乗せの合計になる', () => {
    expect(trialScore(all)).toBe(1.95);
    const s = newGame(1, 'normal', { trials: all });
    expect(computeScore(s).multiplier).toBeCloseTo(computeScore(newGame(1)).multiplier * 1.95);
  });

  it('祖霊の沈黙では加護の候補が出ない', () => {
    const s = newGame(1, 'normal', { trials: ['silent_spirits'] });
    offerBlessings(s, createRng(1), true);
    expect(s.blessingOffer).toEqual([]);
  });

  it('一度勝つと選べる', () => {
    expect(trialsUnlocked({ first_winter: 1 })).toBe(false);
    expect(trialsUnlocked({ win_village: 1 })).toBe(true);
  });

  it('試練を重ねて勝つと実績になる', () => {
    const won = { ...newGame(1, 'normal', { trials: all }), status: 'won' as const, victory: 'village' as const };
    expect(checkAchievements(won)).toEqual(expect.arrayContaining(['trial_one', 'trial_all']));
    const one = checkAchievements({ ...won, trials: all.slice(0, 1) });
    expect(one).toContain('trial_one');
    expect(one).not.toContain('trial_all');
  });
});
