// 野営地の設備（SPEC §14）のテスト
import { describe, expect, it } from 'vitest';
import { build, canBuild, campSlots, getCampView } from './camp';
import { computeTrapFood } from './food';
import { migrate } from './migration';
import { getBonus, getModifier } from './modifiers';
import { newGame } from './setup';
import type { GameState, StructureId } from './types';

/** 素材と道具がたっぷりある状態 */
function rich(patch: Partial<GameState> = {}): GameState {
  return { ...newGame(1), tools: 20, food: 100, materials: { hide: 20, bone: 20, herb: 20 }, ...patch };
}

const withCamp = (s: GameState, ids: StructureId[]): GameState => ({ ...s, camp: { structures: ids, builtWeek: -1 } });

describe('設備を築く', () => {
  it('コストを払い、補正が効き、元の state は変わらない', () => {
    const s = rich();
    const before = structuredClone(s);
    const r = build(s, 'storage_pit');
    expect(s).toEqual(before);
    expect(r.state.tools).toBe(18);
    expect(r.state.camp).toEqual({ structures: ['storage_pit'], builtWeek: 0 });
    expect(r.state.stats.structuresBuilt).toBe(1);
    expect(getModifier(r.state, 'spoilage')).toBeCloseTo(0.6);
    expect(r.state.chronicle.at(-1)).toMatchObject({ kind: 'camp' });
  });

  it('1 週に 1 つだけで、翌週はまた築ける', () => {
    const s = build(rich(), 'storage_pit').state;
    const r = build(s, 'drying_rack');
    expect(r.state).toBe(s);
    expect(r.log[0]!.text).toContain('1 週に 1 つ');
    expect(canBuild({ ...s, week: 1 }, 'drying_rack').ok).toBe(true);
  });

  it('同じ設備は 1 つだけ', () => {
    const s = withCamp(rich(), ['storage_pit']);
    const r = build(s, 'storage_pit');
    expect(r.state).toBe(s);
    expect(r.log[0]!.text).toContain('築いてある');
  });

  it('3 つまで。住居を発明すると 1 つ増える', () => {
    const s = withCamp(rich(), ['storage_pit', 'drying_rack', 'windbreak']);
    expect(campSlots(s)).toBe(3);
    expect(build(s, 'watchtower').state).toBe(s);
    const more: GameState = { ...s, inventions: ['shelter'] };
    expect(campSlots(more)).toBe(4);
    expect(build(more, 'watchtower').state.camp.structures).toHaveLength(4);
  });

  it('発明と水辺の条件がある', () => {
    const s = rich();
    expect(canBuild(s, 'workshop').reason).toContain('発明が必要');
    const dry: GameState = { ...s, inventions: ['fishing'], region: { ...s.region, id: 'grassland' } };
    expect(canBuild(dry, 'fish_weir').reason).toContain('水辺');
    expect(canBuild({ ...dry, region: { ...s.region, id: 'lakeside' } }, 'fish_weir').ok).toBe(true);
  });

  it('材料が足りなければ築けず、理由がログに出る', () => {
    const s = rich({ materials: { hide: 0, bone: 0, herb: 0 } });
    const r = build(s, 'drying_rack');
    expect(r.state).toBe(s);
    expect(r.log[0]!.text).toContain('足りない');
  });

  it('魚の梁は罠の食料を +1.2 する', () => {
    const s = rich();
    const w = withCamp(s, ['fish_weir']);
    expect(getBonus(w, 'trapFood')).toBeCloseTo(1.2);
    expect(computeTrapFood(w)).toBeGreaterThan(computeTrapFood(s));
  });

  it('移住すると全部失い、道具と素材は合計の半分（切り捨て）が戻る', () => {
    // 道具 2+1、骨 2、毛皮 3 → 合計してから半分にする
    const s = withCamp(rich({ migrationOptions: [{ id: 'lakeside', abundance: 1 }] }), ['storage_pit', 'drying_rack', 'windbreak']);
    const before = structuredClone(s);
    const r = migrate(s, 0).state;
    expect(s).toEqual(before);
    expect(r.camp).toEqual({ structures: [], builtWeek: -1 });
    expect(r.tools).toBe(20 + 2); // (2+1+1)/2
    expect(r.materials.bone).toBe(20 + 1);
    expect(r.materials.hide).toBe(20 + 1);
  });

  it('野営地シートの表示: 使った数・枠・築いたかどうか', () => {
    const v = getCampView(withCamp(rich(), ['storage_pit']));
    expect(v).toMatchObject({ used: 1, slots: 3, canBuildAny: true });
    expect(v.structures.find((x) => x.id === 'storage_pit')).toMatchObject({ built: true, ok: false, reason: undefined });
  });
});
