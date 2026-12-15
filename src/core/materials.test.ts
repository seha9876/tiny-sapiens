import { describe, expect, it } from 'vitest';
import { ANIMALS } from '../data/animals';
import { BALANCE } from '../data/balance';
import { INVENTIONS } from '../data/inventions';
import { clampAssignments, crewPower } from './commands';
import { canChoose, getPendingEvent, resolveEvent } from './events';
import { canResearch, research } from './inventions';
import { previewHunt } from './hunting';
import { getMaterialCosts } from './materials';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, EventChoice, GameState } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  return s;
}

/** 狩りがうまくいくよう、人手と獲物をそろえた状態 */
function huntable(seed: number, prey: GameState['prey']): GameState {
  const s = base(seed);
  s.prey = prey;
  s.weather = 'sunny';
  return s;
}

describe('素材: 狩りと採集', () => {
  it('新しいゲームの素材は 0', () => {
    expect(newGame(1).materials).toEqual({ hide: 0, bone: 0, herb: 0 });
  });

  it('狩りが成功すると drops が入り、ログに添える', () => {
    let hit = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = huntable(seed, 'mammoth');
      const r = advanceTurnWith(s, { ...none, hunt: 4 }, { events: false });
      const line = r.log.find((e) => e.text.includes('マンモスをしとめた'));
      if (line) {
        hit += 1;
        expect(line.text).toContain('（毛皮 +4・骨 +5）');
        expect(r.state.materials.hide).toBe(4);
        expect(r.state.materials.bone).toBe(5);
      } else {
        expect(r.state.materials.hide).toBe(0);
        expect(r.state.materials.bone).toBe(0);
      }
    }
    expect(hit).toBeGreaterThan(0);
  });

  it('骨が 0 の獲物は毛皮だけをログに出す', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = advanceTurnWith(huntable(seed, 'rabbit'), { ...none, hunt: 1 }, { events: false });
      const line = r.log.find((e) => e.text.includes('ウサギをしとめた'));
      if (line) {
        expect(line.text).toContain('（毛皮 +1）');
        expect(line.text).not.toContain('骨');
        return;
      }
    }
    throw new Error('ウサギが 1 度もとれなかった');
  });

  it('previewHunt が drops を返す', () => {
    const s = huntable(1, 'bear');
    expect(previewHunt(s, { hunt: 3 }).drops).toEqual(ANIMALS.find((a) => a.id === 'bear')!.drops);
  });

  it('採集で薬草が入る（実効人数 × 0.15 × 季節の採集係数）', () => {
    const s = base(1);
    const r = advanceTurnWith(s, { ...none, gather: 4 }, { events: false });
    // 春 1 週目の採集係数は 1.0
    const expected = crewPower(s, clampAssignments(s, { ...none, gather: 4 }), 'gather') * BALANCE.materials.herbPerPerson * 1.0;
    expect(r.state.materials.herb).toBeCloseTo(expected, 5);
    expect(r.log.find((e) => e.text.startsWith('採集で食料'))!.text).toContain(`・薬草 +${expected.toFixed(1)}`);
  });

  it('移動中の採集は薬草も ×0.3', () => {
    const s = { ...base(1), migrating: true };
    const r = advanceTurnWith(s, { ...none, gather: 4 }, { events: false });
    const crew = crewPower(s, clampAssignments(s, { ...none, gather: 4 }), 'gather');
    expect(r.state.materials.herb).toBeCloseTo(crew * 0.15 * 1.0 * 0.3, 5);
  });

  it('0.1 未満の薬草はログに書かない', () => {
    const s = base(1);
    const r = advanceTurnWith({ ...s, migrating: true }, { ...none, gather: 1 }, { events: false });
    expect(r.state.materials.herb).toBeGreaterThan(0);
    expect(r.log.find((e) => e.text.startsWith('採集で食料'))!.text).not.toContain('薬草');
  });
});

describe('素材: 薬草でケガの手当て', () => {
  it('ケガ人 1 人につき薬草 1 つを使い、ログにまとめて出す', () => {
    const s = base(1);
    s.members[0]!.injured = true;
    s.members[1]!.injured = true;
    s.materials.herb = 5;
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.materials.herb).toBe(3);
    const line = r.log.find((e) => e.text.includes('薬草でケガの手当てをした'));
    expect(line?.text).toBe('薬草でケガの手当てをした（2個）');
    expect(line?.scene).toBeUndefined();
  });

  it('薬草が足りなければある分だけ使う', () => {
    const s = base(1);
    for (const m of s.members.slice(0, 3)) m.injured = true;
    s.materials.herb = 1.5;
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.materials.herb).toBeCloseTo(0.5, 5);
    expect(r.log.find((e) => e.text.includes('薬草でケガの手当て'))?.text).toContain('（1個）');
  });

  it('ケガ人がいなければ薬草は減らない', () => {
    const s = base(1);
    s.materials.herb = 3;
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.materials.herb).toBe(3);
    expect(r.log.some((e) => e.text.includes('薬草'))).toBe(false);
  });

  it('薬草があるほうがケガが治りやすい', () => {
    let withHerb = 0;
    let without = 0;
    const N = 400;
    for (let seed = 1; seed <= N; seed++) {
      const s = base(seed);
      s.members[0]!.injured = true;
      const plain = advanceTurnWith(s, none, { events: false }).state;
      if (!plain.members.find((m) => m.id === s.members[0]!.id)!.injured) without += 1;
      s.materials.herb = 1;
      const herb = advanceTurnWith(s, none, { events: false }).state;
      if (!herb.members.find((m) => m.id === s.members[0]!.id)!.injured) withHerb += 1;
    }
    expect(without / N).toBeGreaterThan(0.33);
    expect(without / N).toBeLessThan(0.47);
    expect(withHerb / N).toBeGreaterThan(0.63);
    expect(withHerb / N).toBeLessThan(0.77);
  });
});

describe('素材: 発明', () => {
  const learned = (s: GameState): GameState => ({ ...s, inventions: ['stone_tools', 'fire', 'bone_needle'], wisdom: 100 });

  it('毛皮の服のコストは毛皮 6', () => {
    expect(INVENTIONS.find((i) => i.id === 'fur_clothes')!.materials).toEqual({ hide: 6 });
  });

  it('毛皮が足りないと発明できない', () => {
    const s = learned(base());
    s.materials.hide = 5;
    expect(canResearch(s, 'fur_clothes')).toEqual({ ok: false, reason: '毛皮が足りない' });
    const r = research(s, 'fur_clothes');
    expect(r.state).toBe(s);
  });

  it('発明すると毛皮が減る（ほかの素材は減らない）', () => {
    const s = learned(base());
    s.materials = { hide: 8, bone: 3, herb: 2 };
    expect(canResearch(s, 'fur_clothes').ok).toBe(true);
    const r = research(s, 'fur_clothes');
    expect(r.state.inventions).toContain('fur_clothes');
    expect(r.state.materials).toEqual({ hide: 2, bone: 3, herb: 2 });
    expect(r.state.wisdom).toBe(50);
    expect(s.materials.hide).toBe(8);
  });

  it('getMaterialCosts は足りているかを返す', () => {
    const s = base();
    s.materials.hide = 2;
    expect(getMaterialCosts(s, { hide: 6 })).toEqual([{ id: 'hide', name: '毛皮', amount: 6, enough: false }]);
    expect(getMaterialCosts(s, undefined)).toEqual([]);
  });
});

describe('素材: イベント', () => {
  const choice: EventChoice = { label: 'x', requires: { materials: { hide: 3, bone: 1 } }, outcomes: [] };

  it('requires.materials が足りなければ選べない', () => {
    const s = base();
    s.materials = { hide: 2, bone: 5, herb: 0 };
    expect(canChoose(s, choice)).toEqual({ ok: false, reason: '毛皮が 3 必要' });
    s.materials = { hide: 3, bone: 0, herb: 0 };
    expect(canChoose(s, choice)).toEqual({ ok: false, reason: '骨が 1 必要' });
    s.materials = { hide: 3, bone: 1, herb: 0 };
    expect(canChoose(s, choice).ok).toBe(true);
  });

  it('冷たい風: 毛皮を配ると毛皮 −3、健康 +8', () => {
    const s = { ...base(), pendingEvent: { id: 'cold_wind' } };
    s.members.forEach((m) => (m.health = 50));
    expect(getPendingEvent(s)!.choices[0]).toMatchObject({ ok: false, reason: '毛皮が 3 必要' });
    expect(resolveEvent(s, 0).state).toBe(s);
    s.materials.hide = 4;
    const r = resolveEvent(s, 0);
    expect(r.state.materials.hide).toBe(1);
    expect(r.state.members.every((m) => m.health === 58)).toBe(true);
  });

  it('冷たい風: がまんすると健康 −6', () => {
    const s = { ...base(), pendingEvent: { id: 'cold_wind' } };
    s.members.forEach((m) => (m.health = 50));
    const r = resolveEvent(s, 1);
    expect(r.state.members.every((m) => m.health === 44)).toBe(true);
  });

  it('骨の笛: 骨 −2、知恵 +4、健康 +3', () => {
    const s = { ...base(), pendingEvent: { id: 'bone_flute' } };
    s.members.forEach((m) => (m.health = 50));
    s.materials.bone = 2;
    const r = resolveEvent(s, 0);
    expect(r.state.materials.bone).toBe(0);
    expect(r.state.wisdom).toBe(s.wisdom + 4);
    expect(r.state.members.every((m) => m.health === 53)).toBe(true);
  });

  it('material 効果は 0 未満にならない', () => {
    const s = { ...base(), pendingEvent: { id: 'cold_wind' } };
    s.materials.hide = 3;
    const r = resolveEvent(s, 0);
    expect(r.state.materials.hide).toBe(0);
  });
});
