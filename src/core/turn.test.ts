import { describe, expect, it } from 'vitest';
import { applyEvent } from './events';
import { EVENTS } from '../data/events';
import { forecastFood } from './food';
import { canResearch, research } from './inventions';
import { canMigrate, discardMigrationOptions, migrate } from './migration';
import { getRegionInfo, previewHunt, rollPrey } from './hunting';
import { getAnimalDef, getRegionDef } from './defs';
import { upgradeStateV1, upgradeStateV2, upgradeStateV3, upgradeStateV4, upgradeStateV5, upgradeStateV6, upgradeStateV7, upgradeStateV8, upgradeStateV9 } from './setup';
import { ANIMALS } from '../data/animals';
import { REGIONS } from '../data/regions';
import { newGame } from './setup';
import { advanceTurn } from './turn';
import { advanceTurnWith } from './turn';
import { clampAssignments } from './commands';
import { createRng } from './rng';
import type { AnimalId, Assignments, GameState, InventionId, LogEntry } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

/** 既存のテストは「全員が人数で割り振られる」前提なので、ネームドを外した状態から始める（ネームドは named.test.ts で試す） */
function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  return s;
}

describe('advanceTurn basics', () => {
  it('does not mutate input and is deterministic', () => {
    const s = base();
    const snap = structuredClone(s);
    const a: Assignments = { gather: 2, hunt: 2, craft: 1, scout: 0 };
    const r1 = advanceTurn(s, a);
    expect(s).toEqual(snap);
    const r2 = advanceTurn(snap, a);
    expect(r2).toEqual(r1);
    expect(r1.state.week).toBe(1);
    expect(r1.state.lastAssignments).toEqual(clampAssignments(s, a));
    expect(r1.log.length).toBeGreaterThan(0);
  });

  it('returns non-playing state unchanged', () => {
    const s = { ...base(), status: 'lost' as const };
    const r = advanceTurn(s, none);
    expect(r.state).toBe(s);
    expect(r.log).toEqual([]);
  });

  it('forecast matches the actual food change when nothing random is involved', () => {
    for (const a of [none, { gather: 3, hunt: 0, craft: 2, scout: 0 }, { gather: 5, hunt: 0, craft: 0, scout: 0 }]) {
      const s = { ...base(3), food: 100 };
      const f = forecastFood(s, a);
      expect(f.net).toBeCloseTo(f.production - f.consumption);
      const r = advanceTurnWith(s, a, { events: false }).state;
      const expected = (s.food + f.net) * (1 - 0.03);
      expect(r.food).toBeCloseTo(expected, 6);
    }
  });

  it('forecast includes migration penalty and scales with hunt', () => {
    const s = { ...base(), migrating: true };
    const normal = forecastFood(base(), { gather: 3, hunt: 0, craft: 0, scout: 0 });
    const mig = forecastFood(s, { gather: 3, hunt: 0, craft: 0, scout: 0 });
    expect(mig.production).toBeCloseTo(normal.production * 0.3);
    expect(forecastFood(base(), { gather: 0, hunt: 2, craft: 0, scout: 0 }).production).toBeGreaterThan(0);
  });

  it('migrating penalty is applied and cleared', () => {
    const s = { ...base(), migrating: true };
    const r = advanceTurnWith(s, { gather: 3, hunt: 0, craft: 0, scout: 0 }, { events: false });
    expect(r.state.migrating).toBe(false);
  });
});

describe('starvation and death', () => {
  it('reduces health when food runs out', () => {
    const s = { ...base(), food: 0 };
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.log.some((l: LogEntry) => l.tone === 'bad' && l.text.includes('食料が足りない'))).toBe(true);
    const before = s.members.reduce((t, m) => t + m.health, 0);
    // rest +15 offsets some, but -40 hits every member: net lower unless clamped at 100
    const after = r.state.members.reduce((t, m) => t + m.health, 0);
    expect(after).toBeLessThan(before);
  });

  it('weak members die of exhaustion; zero population means lost', () => {
    const s = base();
    s.food = 0;
    for (const m of s.members) m.health = -20; // 休養 +15 と飢えの個人差があっても必ず 0 以下になる値
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.members.length).toBe(0);
    expect(r.state.status).toBe('lost');
    expect(r.log.some((l) => l.text.includes('衰弱'))).toBe(true);
    expect(r.state.stats.deaths).toBe(6);
  });

  it('dies at max lifespan with 寿命 log', () => {
    const s = base();
    s.food = 200;
    s.members[0]!.ageWeeks = 575;
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.members.find((m) => m.id === s.members[0]!.id)).toBeUndefined();
    expect(r.log.some((l) => l.text.includes('寿命'))).toBe(true);
  });
});

describe('aging', () => {
  it('adult becomes elder at 384 and child becomes adult at 48', () => {
    const s = { ...base(), food: 200 };
    s.members[0]!.ageWeeks = 383;
    const child = s.members.find((m) => m.ageWeeks === 20)!;
    child.ageWeeks = 47;
    const r = advanceTurnWith(s, none, { events: false }).state;
    expect(r.members.find((m) => m.id === s.members[0]!.id)!.ageWeeks).toBe(384);
    expect(r.members.find((m) => m.id === child.id)!.ageWeeks).toBe(48);
  });

  it('elders add wisdom each week', () => {
    const s = base(); // one elder
    const r = advanceTurnWith(s, none, { events: false }).state;
    expect(r.wisdom).toBeCloseTo(0.3);
  });
});

describe('births', () => {
  function births(s: GameState): number {
    let n = 0;
    for (let seed = 0; seed < 100; seed++) {
      const t = { ...structuredClone(s), rngState: seed * 7919 };
      n += advanceTurnWith(t, none, { events: false }).state.stats.births;
    }
    return n;
  }
  it('happen when conditions are met', () => {
    expect(births({ ...base(), food: 500 })).toBeGreaterThan(0);
  });
  it('do not happen with low food', () => {
    expect(births({ ...base(), food: 5 })).toBe(0);
  });
  it('do not happen with fewer than 2 adults', () => {
    const s = { ...base(), food: 500 };
    s.members = s.members.filter((m) => m.ageWeeks !== 400 && m.ageWeeks >= 48).slice(0, 1).concat(s.members.filter((m) => m.ageWeeks === 400));
    expect(births(s)).toBe(0);
  });
  it('do not happen with low average health', () => {
    const s = { ...base(), food: 500 };
    for (const m of s.members) m.health = 20;
    // resting restores +15 -> 35 < 50
    expect(births(s)).toBe(0);
  });
});

describe('research', () => {
  function withWisdom(w: number, inv: InventionId[] = []): GameState {
    return { ...base(), wisdom: w, inventions: inv };
  }
  it('checks cost, prerequisites, duplicates', () => {
    expect(canResearch(withWisdom(0), 'stone_tools')).toEqual({ ok: false, reason: '知恵が足りない' });
    expect(canResearch(withWisdom(100), 'spear')).toEqual({ ok: false, reason: '前提の発明が必要' });
    expect(canResearch(withWisdom(100, ['fire']), 'fire')).toEqual({ ok: false, reason: '発明済み' });
    expect(canResearch(withWisdom(10), 'stone_tools').ok).toBe(true);
  });
  it('spends wisdom and unlocks', () => {
    const s = withWisdom(12);
    const snap = structuredClone(s);
    const r = research(s, 'stone_tools');
    expect(s).toEqual(snap);
    expect(r.state.wisdom).toBe(2);
    expect(r.state.inventions).toEqual(['stone_tools']);
    expect(r.state.status).toBe('playing');
  });
  it('agriculture wins', () => {
    const r = research(withWisdom(275, ['pottery', 'herbalism', 'stone_tools', 'fire']), 'agriculture');
    expect(r.state.status).toBe('won');
    expect(r.state.victory).toBe('agriculture');
    expect(advanceTurn(r.state, none).log).toEqual([]);
  });
});

describe('migration', () => {
  it('needs region options found by scouting', () => {
    const s = base();
    expect(canMigrate(s)).toBe(false);
    expect(migrate(s, 0).state).toBe(s);
  });
  it('scouting accumulates, finds 3 options, and migrate moves to the chosen one', () => {
    let s = base();
    const t = advanceTurnWith(s, { gather: 0, hunt: 0, craft: 0, scout: 4 }, { events: false }).state;
    expect(t.scoutProgress).toBeCloseTo(8 * 4 * (4 + 0.5) / 5);
    expect(t.migrationOptions).toEqual([]);
    s = { ...base(), scoutProgress: 95 };
    const found = advanceTurnWith(s, { gather: 0, hunt: 0, craft: 0, scout: 2 }, { events: false });
    const opts = found.state.migrationOptions;
    expect(opts.length).toBe(3);
    expect(new Set(opts.map((o) => o.id)).size).toBe(3);
    expect(opts.some((o) => o.id === s.region.id)).toBe(false);
    for (const o of opts) {
      const def = getRegionDef(o.id);
      expect(o.abundance).toBeGreaterThanOrEqual(def.abundanceMin);
      expect(o.abundance).toBeLessThanOrEqual(def.abundanceMax);
    }
    expect(found.log.some((l) => l.tone === 'event')).toBe(true);
    const ready = found.state;
    expect(canMigrate(ready)).toBe(true);
    const snap = structuredClone(ready);
    const r = migrate(ready, 2);
    expect(ready).toEqual(snap);
    expect(r.state.region.id).toBe(opts[2]!.id);
    expect(r.state.region.abundance).toBe(opts[2]!.abundance);
    expect(r.state.region.maxAbundance).toBe(opts[2]!.abundance);
    expect(r.state.scoutProgress).toBe(0);
    expect(r.state.migrationOptions).toEqual([]);
    expect(r.state.migrating).toBe(true);
    expect(getRegionDef(r.state.region.id).fauna.some((f) => f.animal === r.state.prey)).toBe(true);
    expect(migrate(ready, 5).state).toBe(ready);
  });
  it('options can be discarded to scout again', () => {
    const s = { ...base(), scoutProgress: 100, migrationOptions: [{ id: 'nut_hill' as const, abundance: 1.2 }] };
    const r = discardMigrationOptions(s).state;
    expect(r.migrationOptions).toEqual([]);
    expect(r.scoutProgress).toBe(0);
    expect(canMigrate(r)).toBe(false);
  });
});

describe('hunting', () => {
  const huntWith = (prey: AnimalId, hunters: number, extra: Partial<GameState> = {}) => {
    const s: GameState = { ...base(), food: 100, prey, ...extra };
    return { s, p: previewHunt(s, clampAssignments(s, { ...none, hunt: hunters })) };
  };
  it('has many prehistoric animals with different difficulty', () => {
    expect(ANIMALS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(ANIMALS.map((a) => a.difficulty)).size).toBeGreaterThanOrEqual(4);
    for (const r of REGIONS) for (const f of r.fauna) expect(() => getAnimalDef(f.animal)).not.toThrow();
  });
  it('big game needs a bigger party', () => {
    const one = huntWith('mammoth', 1).p;
    const five = huntWith('mammoth', 5).p;
    expect(one.shortHanded).toBe(true);
    // 初期メンバーは大人 4 + 老人 1 なので平均効率 0.9。5 人出しても実効 4.5 人
    expect(five.shortHanded).toBe(true);
    expect(five.needed).toBe(6);
    expect(huntWith('rhino', 5).p.shortHanded).toBe(false);
    expect(five.success).toBeGreaterThan(one.success * 3);
    expect(huntWith('rabbit', 1).p.success).toBeGreaterThan(five.success);
  });
  it('dangerous prey has fatal risk, spear lowers it and raises success', () => {
    expect(huntWith('rabbit', 2).p.fatal).toBe(0);
    const tiger = huntWith('tiger', 2).p;
    expect(tiger.fatal).toBeGreaterThan(0);
    const spear = huntWith('tiger', 2, { inventions: ['stone_tools', 'spear'] }).p;
    expect(spear.fatal).toBeLessThan(tiger.fatal);
    expect(spear.success).toBeGreaterThan(tiger.success);
  });
  it('forecast uses success chance × yield, and the real hunt either succeeds or fails', () => {
    const { s } = huntWith('mammoth', 5);
    const a = { ...none, hunt: 5 };
    const f = forecastFood(s, a);
    let wins = 0;
    for (let seed = 0; seed < 60; seed++) {
      const r = advanceTurnWith({ ...s, rngState: seed * 977 }, a, { events: false });
      const t = r.log.find((l) => l.text.includes('マンモス'))!;
      if (t.text.includes('しとめた')) wins++;
      else expect(t.text).toContain('逃げられた');
    }
    expect(wins).toBeGreaterThan(10);
    expect(wins).toBeLessThan(50);
    expect(f.production).toBeGreaterThan(0);
  });
  it('next week prey comes from the region fauna', () => {
    const s = base();
    for (let seed = 0; seed < 20; seed++) {
      const r = advanceTurnWith({ ...s, rngState: seed }, none, { events: false }).state;
      expect(getRegionDef(r.region.id).fauna.some((f) => f.animal === r.prey)).toBe(true);
    }
  });
  it('region info shows danger and fauna', () => {
    expect(getRegionInfo('red_rocks', 0.7).danger).toBe('danger');
    expect(getRegionInfo('lakeside', 1).danger).toBe('safe');
    const info = getRegionInfo('grassland', 0.9);
    expect(info.fauna.reduce((t, f) => t + f.percent, 0)).toBeGreaterThanOrEqual(99);
    expect(info.fauna.some((f) => f.animal.id === 'mammoth')).toBe(true);
  });
  it('hibernating animals do not appear in winter', () => {
    const winter = 36;
    for (let seed = 0; seed < 50; seed++) {
      expect(rollPrey(createRng(seed), 'sea_cave', winter)).not.toBe('bear');
    }
  });
  it('upgrades v1 states', () => {
    const v1 = { ...structuredClone(base()), schemaVersion: 1, scoutProgress: 100 } as Record<string, unknown>;
    delete v1.prey;
    delete v1.migrationOptions;
    v1.region = { name: '広い草原', abundance: 0.7, maxAbundance: 1 };
    const v2 = upgradeStateV1(v1);
    expect(v2.schemaVersion).toBe(2);
    const v3 = upgradeStateV2(v2);
    expect(v3.schemaVersion).toBe(3);
    const v4 = upgradeStateV3(v3);
    expect(v4.schemaVersion).toBe(4);
    const v5 = upgradeStateV4(v4);
    expect(v5.schemaVersion).toBe(5);
    const s = upgradeStateV9(upgradeStateV8(upgradeStateV7(upgradeStateV6(upgradeStateV5(v5)))));
    expect(s.schemaVersion).toBe(10);
    expect(s.victory).toBeNull();
    expect(s.materials).toEqual({ hide: 0, bone: 0, herb: 0 });
    expect(s.region.id).toBe('grassland');
    // v1 のセーブには v2 → v3 でネームドが足される（再現のための元データは base() ですでにネームドを持つ）
    expect(s.region.abundance).toBe(0.7);
    expect(s.migrationOptions.length).toBe(3);
    expect(advanceTurn(s, { gather: 2, hunt: 2, craft: 0, scout: 0 }).state.week).toBe(s.week + 1);
  });
});

describe('events', () => {
  const ev = (id: string) => EVENTS.find((e) => e.id === id)!;
  it('has 105 events, 98 of them with choices', () => {
    expect(EVENTS.length).toBe(105);
    expect(EVENTS.filter((e) => e.choices).length).toBe(98);
  });
  it('cold night is harmless with fur clothes', () => {
    const s = { ...base(), inventions: ['fur_clothes' as const] };
    const t = structuredClone(s);
    applyEvent(t, createRng(1), ev('bitter_night'), clampAssignments(s, none), []);
    expect(t.members.map((m) => m.health)).toEqual(s.members.map((m) => m.health));
    const u = base();
    u.members.forEach((m) => (m.health = 50));
    applyEvent(u, createRng(1), ev('bitter_night'), clampAssignments(u, none), []);
    expect(u.members.every((m) => m.health === 40)).toBe(true);
  });
});

describe('scene annotations', () => {
  it('annotates gather, hunt, craft and scout lines but not routine eating', () => {
    const s = base(5);
    const r = advanceTurnWith(s, { gather: 1, hunt: 1, craft: 1, scout: 1 }, { events: false });
    const find = (scene: string) => r.log.find((e) => e.scene === scene && e.prelude);
    expect(find('gather')?.prelude).toContain('木の実');
    const hunt = find('hunt');
    expect(hunt?.prelude).toContain('追っている');
    expect(hunt?.animal).toBeTruthy();
    expect(hunt?.crew).toBe(1);
    expect(find('craft')).toBeTruthy();
    expect(find('scout')).toBeTruthy();
    const ate = r.log.find((e) => e.text.startsWith('食料を '));
    if (ate) expect(ate.scene).toBeUndefined();
  });
});
