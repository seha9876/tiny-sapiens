// 贈り物・盟約・大集会（SPEC §4.5）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { TRIBES } from '../data/tribes';
import { getModifier } from './modifiers';
import { createRng } from './rng';
import { newGame } from './setup';
import { getAllianceView, getTribesView, giveGift, holdAlliance, leaveNeighbors, makePact, settleRelations } from './tribes';
import type { GameState, Neighbor, TribeId } from './types';

const T = BALANCE.tribe;

function nb(id: TribeId, patch: Partial<Neighbor> = {}): Neighbor {
  const d = TRIBES.find((t) => t.id === id)!;
  return { id, relation: d.initialRelation, strength: d.strength, metWeek: 0, lastTradePeriod: -1, ...patch };
}

function setup(neighbors: Neighbor[], patch: Partial<GameState> = {}): GameState {
  const s = newGame(1);
  return { ...s, food: 200, materials: { hide: 20, bone: 20, herb: 20 }, neighbors, ...patch };
}

function populate(s: GameState, n: number): GameState {
  const c = structuredClone(s);
  while (c.members.length < n) c.members.push({ ...structuredClone(c.members[0]!), id: 1000 + c.members.length, named: undefined });
  return c;
}

describe('贈り物', () => {
  it('好む素材を渡すと仲がよくなり、しばらくは贈れない', () => {
    const s = setup([nb('stone_clan')]);
    const r = giveGift(s, 'stone_clan').state;
    expect(r.neighbors[0]!.relation).toBe(T.gift.relationGain);
    expect(r.materials.bone).toBe(20 - T.gift.materials);
    expect(giveGift(r, 'stone_clan').state).toBe(r);
    expect(getTribesView(r)[0]!.gift.reason).toBe(`あと ${T.gift.cooldownWeeks} 週で、また贈れる`);
    expect(giveGift({ ...r, week: r.week + T.gift.cooldownWeeks }, 'stone_clan').state.neighbors[0]!.relation).toBe(2 * T.gift.relationGain);
  });

  it('素材が足りない・会っていないときは何も変えない', () => {
    const s = setup([nb('stone_clan')], { materials: { hide: 9, bone: T.gift.materials - 1, herb: 9 } });
    expect(giveGift(s, 'stone_clan').state).toBe(s);
    expect(giveGift(s, 'river_folk').state).toBe(s);
  });
});

describe('盟約', () => {
  it('親友でなければ結べない。結ぶと代価を払い、年代記に残り、力が効く', () => {
    const low = setup([nb('river_folk', { relation: T.pact.minRelation - 1 })]);
    expect(makePact(low, 'river_folk').state).toBe(low);
    const s = setup([nb('river_folk', { relation: T.pact.minRelation })]);
    const before = getModifier(s, 'gather');
    const r = makePact(s, 'river_folk').state;
    expect(r.neighbors[0]!.pact).toBe(true);
    expect(r.food).toBe(200 - T.pact.food);
    expect(r.materials.hide).toBe(20 - T.pact.materials);
    expect(getModifier(r, 'gather')).toBeCloseTo(before * 1.06);
    expect(r.chronicle.at(-1)!.text).toContain('盟約');
    expect(makePact(r, 'river_folk').state).toBe(r);
  });

  it('移住しても離れず、仲は「親友」に落ち着く', () => {
    for (let seed = 0; seed < 20; seed++) {
      const s = setup([nb('wolf_fang', { relation: 80, pact: true })]);
      leaveNeighbors(s, createRng(seed), []);
      expect(s.neighbors[0]!.relation).toBe(80);
      for (let i = 0; i < 60; i++) settleRelations(s);
      expect(s.neighbors[0]!.relation).toBe(T.pact.settleAt);
    }
  });
});

describe('大集会', () => {
  const ids: TribeId[] = ['river_folk', 'stone_clan', 'shell_traders'];
  const ready = () => populate(setup(ids.map((id) => nb(id, { relation: 70, pact: true }))), T.alliance.minPopulation);

  it('盟約・人口・食料がそろうと開けて、勝ちになる', () => {
    const s = ready();
    expect(getAllianceView(s)).toMatchObject({ ok: true, pacts: 3, needed: 3 });
    const r = holdAlliance(s).state;
    expect(r).toMatchObject({ status: 'won', victory: 'alliance', food: 200 - T.alliance.food });
    expect(holdAlliance(r).state).toBe(r);
  });

  it('どれかが欠けると開けず、理由が出る', () => {
    const s = ready();
    const cases: [GameState, string][] = [
      [{ ...s, neighbors: s.neighbors.slice(1) }, '盟約があと 1 つ必要'],
      [{ ...s, members: s.members.slice(1) }, `人口が ${T.alliance.minPopulation} 人必要`],
      [{ ...s, food: T.alliance.food - 1 }, `食料が ${T.alliance.food} 必要`],
    ];
    for (const [c, reason] of cases) {
      expect(getAllianceView(c).reason).toBe(reason);
      expect(holdAlliance(c).state).toBe(c);
    }
  });
});
