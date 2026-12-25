import { describe, expect, it } from 'vitest';
import type { EventCondition, EventDef, EventOutcome } from '../core/types';
import { EVENTS } from './events';
import { REGIONS } from './regions';

/** イベントが持つ outcomes の列（選択式なら選択肢ごと、そうでなければ本体） */
function outcomeLists(def: EventDef): EventOutcome[][] {
  return def.choices ? def.choices.map((c) => c.outcomes) : [def.outcomes];
}

describe('EVENTS のデータ', () => {
  it('どの土地にも、その土地だけのできごとがある', () => {
    const regions = EVENTS.flatMap((e) => (e.condition?.region ? [e.condition.region] : []));
    expect([...regions].sort()).toEqual(REGIONS.map((r) => r.id).sort());
  });

  it('id が重複しない', () => {
    const ids = EVENTS.map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('選択式は選択肢が 2 つ以上で、requires のない選択肢と説明文がある', () => {
    for (const def of EVENTS.filter((e) => e.choices)) {
      expect(def.choices!.length, def.id).toBeGreaterThanOrEqual(2);
      expect(def.choices!.some((c) => !c.requires), def.id).toBe(true);
      expect(def.text, def.id).toBeTruthy();
    }
  });

  it('outcomes の最後は必ず成立する', () => {
    for (const def of EVENTS) {
      for (const list of outcomeLists(def)) {
        const last = list[list.length - 1];
        expect(last, def.id).toBeDefined();
        expect(last?.when, def.id).toBeUndefined();
        expect(last?.chance, def.id).toBeUndefined();
      }
    }
  });

  it('hasFlag で参照するフラグは、どこかの flag 効果で立つ', () => {
    const outcomes = EVENTS.flatMap(outcomeLists).flat();
    const set = new Set(outcomes.flatMap((o) => o.effects).flatMap((e) => (e.type === 'flag' ? [e.flag] : [])));
    const conditions: (EventCondition | undefined)[] = [...EVENTS.map((e) => e.condition), ...outcomes.map((o) => o.when)];
    for (const flag of conditions.flatMap((c) => (c?.hasFlag !== undefined ? [c.hasFlag] : []))) {
      expect(set.has(flag), flag).toBe(true);
    }
  });
});
