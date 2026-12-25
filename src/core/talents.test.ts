// ネームドの才能（SPEC §3.4）のテスト
import { describe, expect, it } from 'vitest';
import { TALENTS } from '../data/talents';
import { getModifier } from './modifiers';
import { getMemberDetail, WORK_IDS } from './named';
import { newGame } from './setup';
import { chooseTalent, getTalentOffer } from './talents';
import type { GameState } from './types';

function ready(exp = 10): GameState {
  const s = newGame(1);
  const m = s.members.find((x) => x.named)!;
  m.named!.specialty = 'hunt';
  m.named!.skills.hunt = exp;
  return s;
}

describe('ネームドの才能', () => {
  it('どの仕事にも 2 つずつある', () => {
    for (const w of WORK_IDS) expect(TALENTS.filter((t) => t.work === w)).toHaveLength(2);
    expect(new Set(TALENTS.map((t) => t.id)).size).toBe(TALENTS.length);
  });

  it('得意な仕事が Lv3 になると選べる。選ぶのは 1 回だけ', () => {
    expect(getTalentOffer(ready(9))).toBeNull();
    const s = ready();
    const o = getTalentOffer(s)!;
    expect(o.options.map((t) => t.id)).toEqual(['vital_point', 'guardian']);
    const r = chooseTalent(s, o.memberId, 'vital_point');
    expect(getTalentOffer(r.state)).toBeNull();
    expect(getModifier(r.state, 'huntSuccess')).toBeCloseTo(getModifier(s, 'huntSuccess') * 1.07);
    expect(getMemberDetail(r.state, o.memberId)!.talent!.name).toBe('急所を知る者');
    expect(r.state.chronicle.at(-1)!.text).toContain('急所を知る者');
    expect(chooseTalent(r.state, o.memberId, 'guardian').state).toBe(r.state);
  });

  it('ちがう仕事の才能・知らない才能は選べない。本人がいなくなると効かない', () => {
    const s = ready();
    const { memberId } = getTalentOffer(s)!;
    expect(chooseTalent(s, memberId, 'far_eyes').state).toBe(s);
    expect(chooseTalent(s, memberId, 'nope').state).toBe(s);
    const t = chooseTalent(s, memberId, 'guardian').state;
    expect(getModifier(t, 'huntInjury')).toBeCloseTo(0.7);
    expect(getModifier({ ...t, members: t.members.filter((m) => m.id !== memberId) }, 'huntInjury')).toBeCloseTo(1);
  });
});
