// 祖霊の加護（SPEC §15）のテスト
import { describe, expect, it } from 'vitest';
import { BLESSINGS } from '../data/blessings';
import { BLESSING_BONDS } from '../data/bonds';
import { chooseBlessing, getActiveBonds, getBlessingOffer, offerBlessings } from './blessings';
import { getModifier } from './modifiers';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { BlessingId, GameState } from './types';

/** 冬の最後の週（次の週は春） */
function lastWinterWeek(patch: Partial<GameState> = {}): GameState {
  return { ...newGame(3), week: 47, food: 500, winterKind: 'normal', weather: 'sunny', ...patch };
}
const spring = (s: GameState) => advanceTurnWith(s, { gather: 0, hunt: 0, craft: 0, scout: 0 }, { events: false }).state;

describe('加護の結び', () => {
  it('どの加護にも相手がいて、同じ組はない', () => {
    for (const b of BLESSINGS) expect(BLESSING_BONDS.some((x) => x.pair.includes(b.id)), b.id).toBe(true);
    expect(new Set(BLESSING_BONDS.map((x) => [...x.pair].sort().join())).size).toBe(BLESSING_BONDS.length);
  });

  it('2 つそろうと目ざめ、効果が重なり、年代記に残る', () => {
    const s: GameState = { ...newGame(1), blessings: ['tree'], blessingOffer: ['river', 'owl', 'ant'] };
    const offer = getBlessingOffer(s);
    expect(offer[0]!.awakens.map((x) => x.name)).toEqual(['みどりの岸辺']);
    expect(offer[1]!.awakens).toEqual([]);
    expect(offer[1]!.partners).toContain('太陽の子');
    const r = chooseBlessing(s, 'river');
    expect(getActiveBonds(r.state).map((x) => x.id)).toEqual(['green_bank']);
    expect(getModifier(r.state, 'gather')).toBeCloseTo(1.12 * 1.12);
    expect(r.log).toHaveLength(2);
    expect(r.state.chronicle.at(-1)!.text).toContain('みどりの岸辺');
    expect(getActiveBonds(chooseBlessing(s, 'owl').state)).toEqual([]);
  });
});

describe('加護の候補', () => {
  it('誰も欠けずに冬を越えると 4 つ', () => {
    const s = spring(lastWinterWeek());
    expect(s.blessingOffer).toHaveLength(4);
    expect(new Set(s.blessingOffer).size).toBe(4);
  });

  it('冬に亡くなった者がいれば 3 つ', () => {
    const s = spring(lastWinterWeek({ chronicle: [{ week: 40, kind: 'death', text: 'x' }] }));
    expect(s.blessingOffer).toHaveLength(3);
  });

  it('冬以外の週では出ない', () => {
    expect(spring({ ...newGame(3), food: 500 }).blessingOffer).toEqual([]);
  });

  it('授かっていないものだけが、重複なく出る', () => {
    const owned = BLESSINGS.slice(0, -2).map((b) => b.id);
    const s = { ...newGame(1), blessings: owned };
    offerBlessings(s, createRng(5), true);
    expect([...s.blessingOffer].sort()).toEqual(BLESSINGS.slice(-2).map((b) => b.id).sort());
  });

  it('1 つ授かると候補は消え、効果が出る。元の state は変えない', () => {
    const s: GameState = { ...newGame(1), blessingOffer: ['tree', 'owl', 'ant'] };
    const before = structuredClone(s);
    const r = chooseBlessing(s, 'tree');
    expect(s).toEqual(before);
    expect(r.state.blessings).toEqual(['tree']);
    expect(r.state.blessingOffer).toEqual([]);
    expect(getModifier(r.state, 'gather')).toBeCloseTo(1.12);
    expect(r.state.chronicle.at(-1)).toMatchObject({ kind: 'blessing' });
  });

  it('候補にないものは無視する', () => {
    const s: GameState = { ...newGame(1), blessingOffer: ['tree'] as BlessingId[] };
    expect(chooseBlessing(s, 'owl')).toEqual({ state: s, log: [] });
  });

  it('候補が残っていても週は進められる', () => {
    const s: GameState = { ...newGame(1), blessingOffer: ['tree', 'owl', 'ant'] };
    const n = spring(s);
    expect(n.week).toBe(1);
    expect(getBlessingOffer(n).map((b) => b.id)).toEqual(['tree', 'owl', 'ant']);
  });
});
