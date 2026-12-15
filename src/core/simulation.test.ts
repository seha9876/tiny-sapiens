import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { getAssignableCount } from './population';
import { canResearch, research } from './inventions';
import { getPendingEvent, resolveEvent } from './events';
import { canMigrate, migrate } from './migration';
import { newGame } from './setup';
import { advanceTurn } from './turn';
import type { Assignments, GameState } from './types';

type Strategy = (s: GameState) => Assignments;

/** 選択待ちのイベントがあれば、選べる最初の選択肢で解決する */
function resolvePending(s: GameState): GameState {
  if (!s.pendingEvent) return s;
  const index = getPendingEvent(s)?.choices.findIndex((c) => c.ok) ?? -1;
  return index >= 0 ? resolveEvent(s, index).state : s;
}

const allGather: Strategy = (s) => ({ gather: getAssignableCount(s), hunt: 0, craft: 0, scout: 0 });
const balanced: Strategy = (s) => {
  const n = getAssignableCount(s);
  const craft = s.wisdom < 70 ? Math.min(1, n) : 0;
  const hunt = Math.floor((n - craft) / 3);
  return { gather: n - craft - hunt, hunt, craft, scout: 0 };
};

function play(seed: number, strat: Strategy, turns = 200): { state: GameState; weeks: number } {
  let s = newGame(seed);
  for (let i = 0; i < turns && s.status === 'playing'; i++) {
    for (const inv of INVENTIONS) if (canResearch(s, inv.id).ok) s = research(s, inv.id).state;
    if (canMigrate(s)) s = migrate(s, 0).state;
    s = resolvePending(s);
    s = advanceTurn(s, strat(s)).state;
  }
  return { state: s, weeks: s.week };
}

function checkNumbers(s: GameState) {
  for (const v of [s.food, s.tools, s.wisdom, s.scoutProgress, s.region.abundance]) {
    expect(Number.isFinite(v)).toBe(true);
    expect(v).toBeGreaterThanOrEqual(0);
  }
  for (const m of s.members) {
    expect(Number.isFinite(m.health)).toBe(true);
    expect(m.ageWeeks).toBeGreaterThanOrEqual(0);
  }
}

describe('simulation smoke', () => {
  it('plays 200 turns for several seeds without breaking', () => {
    for (const seed of [1, 2, 3, 4, 5, 42, 99]) {
      for (const strat of [allGather, balanced]) {
        let s = newGame(seed);
        for (let i = 0; i < 200 && s.status === 'playing'; i++) {
          for (const inv of INVENTIONS) if (canResearch(s, inv.id).ok) s = research(s, inv.id).state;
          s = resolvePending(s);
          s = advanceTurn(s, strat(s)).state;
          checkNumbers(s);
        }
      }
    }
  });

  it('prints survival stats for naive strategies', () => {
    const rows: string[] = [];
    for (const [name, strat] of [['allGather', allGather], ['balanced', balanced]] as const) {
      const out = [1, 2, 3, 4, 5].map((seed) => {
        const { state, weeks } = play(seed, strat);
        return `seed${seed}:${state.status}@${weeks}w pop${state.members.length} peak${state.stats.peakPopulation} inv${state.inventions.length}`;
      });
      rows.push(`${name} -> ${out.join(' | ')}`);
    }
    console.log(rows.join('\n'));
    expect(rows.length).toBe(2);
  });
});
