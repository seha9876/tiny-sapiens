// 形見（SPEC §31）のテスト
import { describe, expect, it } from 'vitest';
import { KEEPSAKES } from '../data/keepsakes';
import { getKeepsakeOptions } from './keepsakes';
import { getBonus, getModifier } from './modifiers';
import { newGame } from './setup';
import type { GameState } from './types';

const ended = (patch: Partial<GameState> = {}): GameState => ({ ...newGame(1), status: 'lost', week: 20, ...patch });

describe('形見', () => {
  it('終わった部族だけが、3 つの候補を残す', () => {
    expect(getKeepsakeOptions(newGame(1))).toEqual([]);
    const ids = getKeepsakeOptions(ended()).map((k) => k.id);
    expect(ids.slice().sort()).toEqual(['clay_doll', 'ember_pot', 'worn_axe']);
    expect(getKeepsakeOptions(ended()).map((k) => k.id)).toEqual(ids);
  });

  it('くらしぶりで残る形見が、先に候補になる', () => {
    const s = ended({ legendsSlain: ['great_antler'] });
    s.stats.kills = { deer: 12 };
    s.stats.deepestCave = 4;
    expect(getKeepsakeOptions(s).map((k) => k.id).sort()).toEqual(['black_spear', 'great_fang', 'red_handprint']);
  });

  it('持って始めると効く。はじまりの部族と土地は変わらない', () => {
    const plain = newGame(5);
    for (const k of KEEPSAKES) {
      const s = newGame(5, 'normal', { keepsake: k.id });
      expect(s.keepsake).toBe(k.id);
      expect(s.members).toEqual(plain.members);
      expect(s.region).toEqual(plain.region);
      expect(s.rngState).toBe(plain.rngState);
      expect(s.food).toBe(plain.food + (k.start?.food ?? 0));
      expect(s.materials.bone).toBe(plain.materials.bone + (k.start?.bone ?? 0));
      for (const m of k.modifiers ?? []) expect(getModifier(s, m.target)).toBeCloseTo(getModifier(plain, m.target) * m.mult);
      for (const b of k.bonuses ?? []) expect(getBonus(s, b.type)).toBeCloseTo(getBonus(plain, b.type) + b.amount);
    }
    expect(newGame(5, 'normal', { keepsake: 'nope' }).keepsake).toBeUndefined();
  });
});
