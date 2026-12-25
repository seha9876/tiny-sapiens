import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { REGIONS } from '../data/regions';
import { recordDeath } from './chronicle';
import { clampAssignments, computeScout } from './commands';
import { getInventionDef } from './defs';
import { computeProduction, forecastFood } from './food';
import { getRegionInfo } from './hunting';
import { canResearch, getInventionTree, getNextInventionText, getResearchCost, getVictoryInfo, research } from './inventions';
import { getBonus, getModifier } from './modifiers';
import { addMember } from './population';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, GameState, InventionId, RegionId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  s.weather = 'sunny';
  return s;
}

function inRegion(s: GameState, id: RegionId): GameState {
  const def = REGIONS.find((r) => r.id === id)!;
  return { ...s, region: { ...s.region, id, name: def.name, abundance: 1, maxAbundance: 1 } };
}

describe('発明のデータ', () => {
  it('18 個あり、段は 1〜5、勝利は 3 つ', () => {
    expect(INVENTIONS.length).toBe(18);
    expect(new Set(INVENTIONS.map((i) => i.tier))).toEqual(new Set([1, 2, 3, 4, 5]));
    expect(INVENTIONS.filter((i) => i.victory).map((i) => i.victory).sort()).toEqual(['agriculture', 'pastoralism', 'village']);
  });
  it('水辺の土地は 4 つ', () => {
    expect(REGIONS.filter((r) => r.water).map((r) => r.id).sort()).toEqual(['lakeside', 'riverside_forest', 'sea_cave', 'wetland']);
    expect(getRegionInfo('lakeside', 1).water).toBe(true);
    expect(getRegionInfo('grassland', 1).water).toBe(false);
  });
});

describe('3 通りの勝利', () => {
  const rich = (inv: InventionId[]): GameState => {
    const s = base();
    s.wisdom = 500;
    s.materials = { hide: 50, bone: 50, herb: 0 };
    s.inventions = inv;
    return s;
  };
  it('農耕（土器と薬草学）', () => {
    const s = rich(['pottery', 'herbalism']);
    expect(canResearch(s, 'agriculture').ok).toBe(true);
    const r = research(s, 'agriculture');
    expect(r.state.status).toBe('won');
    expect(r.state.victory).toBe('agriculture');
    expect(r.state.wisdom).toBe(290);
    expect(r.state.chronicle.at(-1)!.text).toBe('『農耕』を発明し、部族は新しい時代へ踏み出した。');
  });
  it('牧畜（犬と住居、毛皮 4）', () => {
    const s = rich(['dog', 'shelter']);
    const r = research(s, 'pastoralism');
    expect(r.state.victory).toBe('pastoralism');
    expect(r.state.status).toBe('won');
    expect(r.state.materials.hide).toBe(46);
    expect(canResearch({ ...s, materials: { hide: 3, bone: 50, herb: 0 } }, 'pastoralism')).toEqual({ ok: false, reason: '毛皮が足りない' });
  });
  it('村づくりは人口 18 人以上のときだけ', () => {
    const s = rich(['shelter', 'cave_painting']);
    expect(s.members.length).toBeLessThan(18);
    expect(canResearch(s, 'village')).toEqual({ ok: false, reason: '人口が 18 人必要' });
    expect(research(s, 'village').state.status).toBe('playing');
    const rng = createRng(3);
    while (s.members.length < 18) addMember(s, rng, 100, 80);
    expect(canResearch(s, 'village').ok).toBe(true);
    const r = research(s, 'village');
    expect(r.state.victory).toBe('village');
    expect(r.state.status).toBe('won');
    expect(r.state.materials).toEqual({ hide: 40, bone: 40, herb: 0 });
  });
  it('勝利の見出し', () => {
    expect(getVictoryInfo('agriculture').title).toBe('新石器時代へ！');
    expect(getVictoryInfo('pastoralism').title).toBe('牧畜の民へ！');
    expect(getVictoryInfo('village').title).toBe('はじまりの村！');
  });
});

describe('割引と前提', () => {
  it('犬の家畜化は wolf_pup のフラグで知恵が半分', () => {
    const s = base();
    s.inventions = ['stone_tools', 'spear'];
    expect(getResearchCost(s, 'dog')).toMatchObject({ wisdom: 75, discounted: false });
    s.wisdom = 20;
    expect(canResearch(s, 'dog')).toEqual({ ok: false, reason: '知恵が足りない' });
    s.flags = ['wolf_pup'];
    // 75 の半分 37.5 を切り上げて 38
    expect(getResearchCost(s, 'dog')).toMatchObject({ wisdom: 38, baseWisdom: 75, discounted: true });
    s.wisdom = 38;
    expect(canResearch(s, 'dog').ok).toBe(true);
    expect(research(s, 'dog').state.wisdom).toBe(0);
  });
  it('毛皮の服の前提は火と骨の針', () => {
    const s = base();
    s.wisdom = 100;
    s.materials.hide = 6;
    s.inventions = ['stone_tools', 'fire', 'spear'];
    expect(getInventionDef('fur_clothes').requires).toEqual(['fire', 'bone_needle']);
    expect(canResearch(s, 'fur_clothes')).toEqual({ ok: false, reason: '前提の発明が必要' });
    s.inventions.push('bone_needle');
    expect(canResearch(s, 'fur_clothes').ok).toBe(true);
  });
});

describe('補正と効果', () => {
  it('waterGather は水辺だけ採集に効く', () => {
    const a = clampAssignments(base(), { ...none, gather: 3 });
    const land = base();
    land.inventions = ['stone_tools', 'fishing'];
    const withoutFish = { ...land, inventions: ['stone_tools' as const] };
    for (const [id, water] of [['lakeside', true], ['grassland', false]] as const) {
      const s = inRegion(land, id);
      const o = inRegion(withoutFish, id);
      const ratio = computeProduction(s, a, 0).gather / computeProduction(o, a, 0).gather;
      expect(ratio).toBeCloseTo(water ? 1.35 : 1, 5);
      const f = forecastFood(s, { ...none, gather: 3 }).production / forecastFood(o, { ...none, gather: 3 }).production;
      expect(f).toBeCloseTo(water ? 1.35 : 1, 5);
    }
  });
  it('trapFood は誰も採集していなくても毎週入り、見込みにも入る', () => {
    const s = base();
    s.inventions = ['trap'];
    const exp = 0.8 * 1.0 * s.region.abundance; // 春・採集係数 1.0
    expect(getBonus(s.inventions, 'trapFood')).toBe(0.8);
    expect(forecastFood(s, none).production).toBeCloseTo(exp, 5);
    const r = advanceTurnWith(s, none, { events: false });
    const line = r.log.find((e) => e.text.startsWith('罠に獲物がかかっていた'))!;
    expect(line.text).toBe('罠に獲物がかかっていた（食料 +0.8）');
    expect(line.scene).toBe('gather');
    const plain = advanceTurnWith({ ...s, inventions: [] }, none, { events: false });
    expect(r.state.food - plain.state.food).toBeGreaterThan(exp * 0.9);
    expect(plain.log.some((e) => e.text.includes('罠'))).toBe(false);
  });
  it('wisdomPerWeek は老人の知恵と一緒に入る', () => {
    const s = base();
    const elders = s.members.filter((m) => m.ageWeeks >= 384).length;
    const plain = advanceTurnWith(s, none, { events: false }).state.wisdom;
    const painted = advanceTurnWith({ ...s, inventions: ['cave_painting'] }, none, { events: false }).state.wisdom;
    expect(elders).toBeGreaterThan(0);
    expect(painted - plain).toBeCloseTo(0.5, 5);
  });
  it('burialWisdom は亡くなった者 1 人ごとに知恵が入る（原因を問わない）', () => {
    const s = base();
    s.inventions = ['burial'];
    const t = structuredClone(s);
    recordDeath(t, t.members[0]!, { type: 'event' });
    expect(t.wisdom).toBe(3);
    // 衰弱死もターン内で入る
    const u = structuredClone(s);
    u.members[0]!.health = -100;
    u.members[1]!.health = -100;
    const r = advanceTurnWith(u, none, { events: false });
    const plain = advanceTurnWith({ ...u, inventions: [] }, none, { events: false });
    expect(r.state.wisdom - plain.state.wisdom).toBeCloseTo(6, 5);
  });
  it('herbGather は薬草の採れる量を 2 倍にする', () => {
    const s = base();
    const plain = advanceTurnWith(s, { ...none, gather: 3 }, { events: false }).state.materials.herb;
    const herbal = advanceTurnWith({ ...s, inventions: ['herbalism'] }, { ...none, gather: 3 }, { events: false }).state.materials.herb;
    expect(getModifier(['herbalism'], 'herbGather')).toBe(2);
    expect(herbal).toBeCloseTo(plain * 2, 5);
    expect(herbal).toBeGreaterThan(0);
  });
  it('herbCure は薬草を使ったときの治る確率を 0.7 から 0.85 に上げる', () => {
    expect(getBonus(['herbalism'], 'herbCure')).toBeCloseTo(0.15);
    let cured = 0;
    const N = 600;
    for (let seed = 1; seed <= N; seed++) {
      const s = base(seed);
      s.inventions = ['herbalism'];
      s.members[0]!.injured = true;
      s.materials.herb = 1;
      const t = advanceTurnWith(s, none, { events: false }).state;
      if (!t.members.find((m) => m.id === s.members[0]!.id)!.injured) cured += 1;
    }
    expect(cured / N).toBeGreaterThan(0.8);
    expect(cured / N).toBeLessThan(0.9);
  });
  it('scout は偵察ポイントに掛かる', () => {
    const s = base();
    const a = clampAssignments(s, { ...none, scout: 2 });
    const plain = computeScout(s, a);
    expect(computeScout({ ...s, inventions: ['dog'] }, a)).toBeCloseTo(plain * 1.3, 5);
    const r = advanceTurnWith({ ...s, inventions: ['dog'] }, { ...none, scout: 2 }, { events: false });
    expect(r.state.scoutProgress).toBeCloseTo(plain * 1.3, 5);
  });
});

describe('getInventionTree', () => {
  it('5 段の見出しと、各発明の状態を返す', () => {
    const s = base();
    s.wisdom = 12;
    s.inventions = ['fire'];
    const tree = getInventionTree(s);
    expect(tree.map((t) => t.title)).toEqual(['はじまり', 'くらしの知恵', '腕をみがく', '住まい', '新しい時代']);
    expect(tree.flatMap((t) => t.inventions).length).toBe(18);
    const all = Object.fromEntries(tree.flatMap((t) => t.inventions).map((i) => [i.id, i]));
    expect(all.fire!.status).toBe('unlocked');
    expect(all.trap!.status).toBe('ready');
    expect(all.stone_tools!.status).toBe('ready');
    expect(all.spear!).toMatchObject({ status: 'locked', reason: '前提の発明が必要' });
    expect(all.spear!.requires).toEqual([{ id: 'stone_tools', name: '石器', done: false }]);
    expect(all.herbalism!).toMatchObject({ status: 'locked', reason: '知恵が足りない', wisdomEnough: false });
    expect(all.fire!.materials).toEqual([]);
    expect(all.village!.victory).toBe('village');
    expect(all.village!.minPopulation).toBe(18);
    expect(all.agriculture!.victory).toBe('agriculture');
    expect(all.trap!.victory).toBeNull();
  });
  it('素材のコストと割引を返す', () => {
    const s = base();
    s.inventions = ['stone_tools', 'spear'];
    s.flags = ['wolf_pup'];
    s.materials.bone = 1;
    const all = Object.fromEntries(getInventionTree(s).flatMap((t) => t.inventions).map((i) => [i.id, i]));
    expect(all.dog).toMatchObject({ wisdomCost: 38, baseWisdomCost: 75, discounted: true });
    expect(all.bone_needle!.materials).toEqual([{ id: 'bone', name: '骨', amount: 3, enough: false }]);
    expect(all.bow!.materials[0]).toMatchObject({ amount: 2, enough: false });
  });
});

describe('getNextInventionText（次の発明）', () => {
  it('前提を満たすうち、いちばん安いものまでの知恵を出す', () => {
    const s = newGame(1);
    expect(getNextInventionText(s)).toMatch(/まで \d+$/);
    expect(getNextInventionText({ ...s, wisdom: 999 })).toMatch(/発明できる$|不足$/);
  });

  it('全部発明したら何も出さない', () => {
    expect(getNextInventionText({ ...newGame(1), inventions: INVENTIONS.map((i) => i.id) })).toBeNull();
  });
});
