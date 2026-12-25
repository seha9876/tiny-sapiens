// 伝説の獣（SPEC §18）のテスト
import { describe, expect, it } from 'vitest';
import { LEGEND_MOODS, LEGENDS } from '../data/legends';
import { clampAssignments } from './commands';
import { forecastFood } from './food';
import { getLegendView, readsLegend, setHuntTarget, updateLegend } from './legends';
import { migrate } from './migration';
import { getModifier } from './modifiers';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { GameState, LogEntry } from './types';

const hunt = { gather: 0, hunt: 4, craft: 0, scout: 0 };

/** 狩人が 7 人以上いて、獣が出る時期の状態 */
function crowd(patch: Partial<GameState> = {}): GameState {
  const s = newGame(1);
  for (const m of s.members) delete m.named;
  const extra = s.members[0]!;
  s.members.push({ ...extra, id: 100 }, { ...extra, id: 101 });
  return { ...s, week: 30, food: 500, ...patch };
}
const facing = (hp: number, patch: Partial<GameState> = {}) =>
  crowd({ legend: { id: 'great_antler', hp, maxHp: 34, leaveWeek: 40 }, huntTarget: 'legend', ...patch });
const step = (s: GameState) => advanceTurnWith(s, hunt, { events: false }).state;

/** あらわれるまで乱数を変えて呼ぶ */
function spawn(s: GameState): GameState | null {
  for (let seed = 0; seed < 300; seed++) {
    const c = structuredClone(s);
    updateLegend(c, createRng(seed), []);
    if (c.legend) return c;
  }
  return null;
}

describe('伝説の獣', () => {
  it('30 週より前・人口 7 未満・クールダウン中はあらわれない', () => {
    expect(spawn(crowd({ week: 29 }))).toBeNull();
    const s = crowd();
    expect(spawn({ ...s, members: s.members.slice(0, 6) })).toBeNull();
    expect(spawn(crowd({ week: 40, nextLegendWeek: 41 }))).toBeNull();
  });

  it('倒していない中の hp が小さい 2 頭から選び、10 週で去る', () => {
    const slain = ['great_antler'] as const;
    const s = crowd({ legendsSlain: [...slain] });
    const near = LEGENDS.filter((d) => d.id !== 'great_antler').sort((a, b) => a.hp - b.hp).slice(0, 3).map((d) => d.id);
    for (let seed = 0; seed < 300; seed++) {
      const c = structuredClone(s);
      updateLegend(c, createRng(seed), []);
      if (!c.legend) continue;
      expect(near).toContain(c.legend.id);
      expect(c.legend.leaveWeek).toBe(40);
    }
  });

  it('時間切れで去ると、次は 24 週先になる', () => {
    const s = facing(34, { week: 40 });
    const log: LogEntry[] = [];
    updateLegend(s, createRng(1), log);
    expect(s).toMatchObject({ legend: null, huntTarget: 'prey', nextLegendWeek: 64 });
    expect(log).toHaveLength(1);
  });

  it('獣がいないときは、狩りの相手に選べない', () => {
    const s = crowd();
    expect(setHuntTarget(s, 'legend')).toBe(s);
  });

  it('挑んでいる週はふつうの狩りの食料が 0 で、獣の hp が減る', () => {
    const s = facing(34);
    const a = clampAssignments(s, hunt);
    expect(forecastFood(s, a).production).toBe(0);
    expect(forecastFood({ ...s, huntTarget: 'prey' }, a).production).toBeGreaterThan(0);
    const n = step(s);
    expect(n.legend!.hp).toBeLessThan(34);
    expect(n.stats.kills).toEqual({});
  });

  it('倒すと食料・素材・戦利品が入り、補正が効く', () => {
    const s = facing(0.1);
    const n = step(s);
    expect(n.legendsSlain).toEqual(['great_antler']);
    expect(n).toMatchObject({ legend: null, huntTarget: 'prey', nextLegendWeek: 54 });
    expect(n.materials.hide).toBe(s.materials.hide + 5);
    expect(n.materials.bone).toBe(s.materials.bone + 5);
    // 倒せなかった週との差は、肉 45 から傷みの 3% を引いた分
    expect(n.food - step(facing(34)).food).toBeCloseTo(45 * 0.97);
    expect(getModifier(n, 'birth')).toBeCloseTo(1.3);
  });

  it('移住するとなわばりを離れる', () => {
    const s = facing(34, { migrationOptions: [{ id: 'lakeside', abundance: 1 }] });
    expect(migrate(s, 0).state).toMatchObject({ legend: null, huntTarget: 'prey', nextLegendWeek: 54 });
  });
});

describe('獣のようすと構え', () => {
  const stances = ['careful', 'normal', 'bold'] as const;
  it('どの週も合う構えが 1 つだけあり、どの構えにも出番がある', () => {
    expect(new Set(LEGEND_MOODS.map((m) => m.best)).size).toBe(3);
    const seen = new Set<string>();
    for (let week = 30; week < 90; week++) {
      const fit = stances.filter((id) => readsLegend({ seed: 1, week, huntStance: id }));
      expect(fit).toHaveLength(1);
      seen.add(fit[0]!);
    }
    expect(seen.size).toBe(3);
  });

  it('合う構えなら、読みの分だけ傷が増える。画面の見込みには出ない', () => {
    const s = facing(34);
    const best = stances.find((id) => readsLegend({ ...s, huntStance: id }))!;
    const fit = { ...s, huntStance: best };
    const r = advanceTurnWith(fit, hunt, { events: false });
    expect(r.log.some((l) => l.text.includes('読みがぴたり'))).toBe(true);
    const shown = getLegendView(fit, clampAssignments(fit, hunt))!.damage;
    const dealt = 34 - (r.state.legend?.hp ?? 0);
    expect(dealt / shown).toBeGreaterThan(0.7 * 1.4 - 0.01);
    expect(dealt / shown).toBeLessThan(1.3 * 1.4 + 0.01);
    const other = stances.find((id) => id !== best)!;
    expect(advanceTurnWith({ ...s, huntStance: other }, hunt, { events: false }).log.some((l) => l.text.includes('読みがぴたり'))).toBe(false);
  });
});
