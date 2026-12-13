import { describe, expect, it } from 'vitest';
import { applyEvent } from './events';
import { EVENTS } from '../data/events';
import { forecastFood } from './food';
import { canResearch, research } from './inventions';
import { canMigrate, migrate } from './migration';
import { newGame } from './setup';
import { advanceTurn } from './turn';
import { advanceTurnWith } from './turn';
import { clampAssignments } from './commands';
import { createRng } from './rng';
import type { Assignments, GameState, InventionId, LogEntry } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

function base(seed = 1): GameState {
  return newGame(seed);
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
    const r = research(withWisdom(60, ['pottery', 'stone_tools', 'fire']), 'agriculture');
    expect(r.state.status).toBe('won');
    expect(advanceTurn(r.state, none).log).toEqual([]);
  });
});

describe('migration', () => {
  it('needs 100 scout points', () => {
    const s = base();
    expect(canMigrate(s)).toBe(false);
    expect(migrate(s).state).toBe(s);
  });
  it('scouting accumulates and migrate resets', () => {
    let s = base();
    const t = advanceTurnWith(s, { gather: 0, hunt: 0, craft: 0, scout: 4 }, { events: false }).state;
    expect(t.scoutProgress).toBeCloseTo(8 * 4 * (4 + 0.5) / 5);
    s = { ...base(), scoutProgress: 100 };
    expect(canMigrate(s)).toBe(true);
    const snap = structuredClone(s);
    const r = migrate(s);
    expect(s).toEqual(snap);
    expect(r.state.scoutProgress).toBe(0);
    expect(r.state.migrating).toBe(true);
    expect(r.state.region.name).not.toBe(s.region.name);
    expect(r.state.region.abundance).toBe(r.state.region.maxAbundance);
    expect(r.state.region.abundance).toBeGreaterThanOrEqual(0.8);
    expect(r.state.region.abundance).toBeLessThanOrEqual(1.2);
  });
});

describe('events', () => {
  const ev = (id: string) => EVENTS.find((e) => e.id === id)!;
  it('has 11 events', () => expect(EVENTS.length).toBe(11));
  it('beast attack depends on hunters', () => {
    const s = base();
    const log: LogEntry[] = [];
    const a2 = clampAssignments(s, { gather: 0, hunt: 2, craft: 0, scout: 0 });
    const t = structuredClone(s);
    applyEvent(t, createRng(1), ev('beast_attack'), a2, log);
    expect(t.food).toBe(s.food + 8);
    const u = structuredClone(s);
    applyEvent(u, createRng(1), ev('beast_attack'), clampAssignments(s, none), []);
    expect(u.members.filter((m) => m.injured).length).toBe(1);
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
