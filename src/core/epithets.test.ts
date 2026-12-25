// 異名（SPEC §3.3）と土地の特色（SPEC §4.1）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { EPITHETS } from '../data/epithets';
import { REGIONS } from '../data/regions';
import { onDeath } from './chronicle';
import { updateEpithets } from './epithets';
import { getRegionInfo } from './hunting';
import { getBonus, getModifier } from './modifiers';
import { getMemberDetail } from './named';
import { createRng } from './rng';
import { newGame } from './setup';
import type { LogEntry } from './types';

describe('異名', () => {
  it('届いたら名乗り、より名高いものに変わり、下がらない', () => {
    const s = newGame(1);
    const m = s.members.find((x) => x.named)!;
    const log: LogEntry[] = [];
    updateEpithets(s, [], log);
    expect(m.named!.epithet).toBeUndefined();
    m.named!.skills.gather = BALANCE.named.levelExp.at(-1)!;
    updateEpithets(s, [], log);
    expect(m.named!.epithet).toBe('gather');
    m.named!.record.kills = { tiger: 1, rabbit: 9 };
    updateEpithets(s, [], log);
    expect(m.named!.epithet).toBe('tiger');
    updateEpithets(s, [], log);
    expect(log).toHaveLength(2);
    updateEpithets(s, [m], log);
    expect(m.named!.epithet).toBe('legend');
    expect(getMemberDetail(s, m.id)!.epithet!.name).toBe('伝説を終わらせた者');
    onDeath(s, createRng(1), m, { type: 'age' }, []);
    expect(s.chronicle.some((e) => e.kind === 'death' && e.text.startsWith('「伝説を終わらせた者」'))).toBe(true);
  });

  it('id に重なりがない', () => {
    expect(new Set(EPITHETS.map((e) => e.id)).size).toBe(EPITHETS.length);
  });
});

describe('土地の特色', () => {
  it('どの土地にもあり、いる土地の分だけが効く', () => {
    for (const r of REGIONS) {
      const s = { region: { ...newGame(1).region, id: r.id } };
      expect((r.feature.modifiers?.length ?? 0) + (r.feature.bonuses?.length ?? 0)).toBeGreaterThan(0);
      for (const m of r.feature.modifiers ?? []) expect(getModifier(s, m.target)).toBeCloseTo(m.mult);
      for (const b of r.feature.bonuses ?? []) expect(getBonus(s, b.type)).toBe(b.amount);
      expect(getRegionInfo(r.id, 1).feature).toEqual({ name: r.feature.name, effect: r.feature.effect });
    }
    expect(getModifier({ region: { ...newGame(1).region, id: 'nut_hill' } }, 'craft')).toBe(1);
  });
});
