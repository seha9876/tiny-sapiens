// 今週の好機（SPEC §29）のテスト
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { OPPORTUNITIES } from '../data/opportunities';
import { suggestAssignments } from './advisor';
import { getOpportunityView, rollOpportunity } from './opportunities';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { GameState } from './types';

const plain = (id: string, patch: Partial<GameState> = {}): GameState => {
  const s = { ...newGame(1), week: 5, food: 100, opportunity: { id, week: 5 }, ...patch };
  for (const m of s.members) delete m.named;
  return s;
};
const none = { gather: 0, hunt: 0, craft: 0, scout: 0 };

describe('今週の好機', () => {
  it('id が重ならず、人数の割合とほうびがある', () => {
    expect(new Set(OPPORTUNITIES.map((d) => d.id)).size).toBe(OPPORTUNITIES.length);
    for (const d of OPPORTUNITIES) {
      expect(d.share).toBeGreaterThan(0);
      expect(d.share).toBeLessThanOrEqual(1);
      expect(Object.keys(d.reward).length).toBeGreaterThan(0);
    }
  });

  it('人が集まった週だけ、ほうびが入る', () => {
    const s = plain('elder_idea');
    const need = getOpportunityView(s, none)!.need;
    expect(getOpportunityView(s, { ...none, craft: need - 1 })!.met).toBe(false);
    expect(getOpportunityView(s, { ...none, craft: need })!.met).toBe(true);
    const less = advanceTurnWith(s, { ...none, craft: need - 1 }, { events: false }).state;
    const met = advanceTurnWith(s, { ...none, craft: need }, { events: false }).state;
    expect(less.stats.opportunities ?? 0).toBe(0);
    expect(met.stats.opportunities).toBe(1);
    expect(met.wisdom - less.wisdom).toBeGreaterThan(4);
    // 次の週には残らない
    expect(getOpportunityView({ ...s, week: 6 }, none)).toBeNull();
  });

  it('休養の好機は、子どもとケガ人を数えない', () => {
    const s = plain('hot_spring');
    const able = getOpportunityView(s, none)!.have;
    expect(able).toBeLessThan(s.members.length);
    s.members[0]!.injured = true;
    expect(getOpportunityView(s, none)!.have).toBe(able - 1);
  });

  it('偵察の好機だけでは、移住先は見つからない', () => {
    const s = plain('strange_tracks', { scoutProgress: 90 });
    const r = advanceTurnWith(s, { ...none, scout: 1 }, { events: false }).state;
    expect(r.scoutProgress).toBeLessThanOrEqual(100);
    expect(getOpportunityView(plain('strange_tracks', { migrationOptions: [{ id: 'grassland', abundance: 1 }] }), none)!.reward).not.toContain('偵察');
  });

  it('ほどよい割合であらわれ、同じ状態なら同じ好機になる', () => {
    let n = 0;
    for (let week = BALANCE.opportunity.fromWeek; week < 1000; week++) {
      const s = { ...newGame(1), week };
      const t = { ...newGame(1), week };
      rollOpportunity(s);
      rollOpportunity(t);
      expect(s.opportunity).toEqual(t.opportunity);
      if (s.opportunity) n++;
    }
    expect(n / 1000).toBeGreaterThan(BALANCE.opportunity.chance - 0.06);
    expect(n / 1000).toBeLessThan(BALANCE.opportunity.chance + 0.06);
  });

  it('おまかせは、好機を見ない', () => {
    const s = plain('flint_bed');
    expect(suggestAssignments(s)).toEqual(suggestAssignments({ ...s, opportunity: undefined }));
  });
});
