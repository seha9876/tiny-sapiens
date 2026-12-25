// 実績（SPEC §12.3）の判定と、stats の数え上げのテスト
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../data/achievements';
import { TRIBES } from '../data/tribes';
import { checkAchievements, getAchievementDef, listAchievements, wintersSurvived } from './achievements';
import { onDeath } from './chronicle';
import { resolveEvent } from './events';
import { gainExp, updatePartners } from './named';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, GameState, LogEntry, Neighbor, TribeId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };
const has = (s: GameState, id: string) => (checkAchievements(s) as string[]).includes(id);

function neighbor(id: TribeId, patch: Partial<Neighbor> = {}): Neighbor {
  const def = TRIBES.find((t) => t.id === id)!;
  return { id, relation: def.initialRelation, strength: def.strength, metWeek: 0, lastTradePeriod: -1, ...patch };
}

describe('実績の定義', () => {
  it('35 個あり、id は重複しない', () => {
    expect(ACHIEVEMENTS.length).toBe(35);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(35);
    expect(listAchievements()).toBe(ACHIEVEMENTS);
    expect(getAchievementDef('mammoth')?.name).toBe('マンモスの狩人');
  });

  it('最初の state では何も満たしていない', () => {
    expect(checkAchievements(newGame(1))).toEqual([]);
  });
});

describe('checkAchievements', () => {
  it('行事 8 回・寒さへの工夫 5 段・図鑑の埋まり具合', () => {
    const s = newGame(1);
    const rite = (count: number) => ({ id: 'budding', heldWeek: 0, until: 6, count });
    expect(has({ ...s, rite: rite(7) }, 'festival')).toBe(false);
    expect(has({ ...s, rite: rite(8) }, 'festival')).toBe(true);
    expect(has({ ...s, warmth: 5 }, 'warmth_five')).toBe(true);
    expect(checkAchievements(s, 49)).toEqual([]);
    expect(checkAchievements(s, 50)).toEqual(['codex_half']);
    expect(checkAchievements(s, 100)).toEqual(['codex_half', 'codex_all']);
  });

  it('冬を越えた数（48 週で 1 回、144 週で 3 回）', () => {
    const s = newGame(1);
    expect(has({ ...s, week: 47 }, 'first_winter')).toBe(false);
    expect(has({ ...s, week: 48 }, 'first_winter')).toBe(true);
    expect(has({ ...s, week: 143 }, 'three_winters')).toBe(false);
    expect(has({ ...s, week: 144 }, 'three_winters')).toBe(true);
  });

  it('冬を越えたターンに全滅したら、その冬は数えない', () => {
    const s = { ...newGame(1), week: 48, status: 'lost' as const, members: [] };
    expect(wintersSurvived(s)).toBe(0);
    expect(has(s, 'first_winter')).toBe(false);
    expect(wintersSurvived({ ...s, week: 60 })).toBe(1);
  });

  it('誰も欠けない冬は perfectWinters から', () => {
    const s = newGame(1);
    s.stats.perfectWinters = 1;
    expect(has(s, 'perfect_winter')).toBe(true);
  });

  it('獲物の数: マンモス 1・10 頭、サーベルタイガー', () => {
    const s = newGame(1);
    s.stats.kills = { mammoth: 1 };
    expect(has(s, 'mammoth')).toBe(true);
    expect(has(s, 'mammoth10')).toBe(false);
    s.stats.kills = { mammoth: 10, tiger: 1 };
    expect(has(s, 'mammoth10')).toBe(true);
    expect(has(s, 'tiger')).toBe(true);
  });

  it('人口 20 人（最大人口）・名手 Lv5・相棒・継承・合流・迎え撃ち', () => {
    const s = newGame(1);
    s.stats.peakPopulation = 19;
    s.stats.maxSkillLevel = 4;
    expect(has(s, 'big_family') || has(s, 'master')).toBe(false);
    s.stats.peakPopulation = 20;
    s.stats.maxSkillLevel = 5;
    s.stats.partnerships = 1;
    s.stats.inheritances = 1;
    s.stats.merges = 1;
    s.stats.raidsRepelled = 1;
    for (const id of ['big_family', 'master', 'partners', 'heir', 'merge', 'defender']) expect(has(s, id)).toBe(true);
  });

  it('勝ち方: 農耕・牧畜・村づくりは勝ったときだけ', () => {
    const s = newGame(1);
    expect(has({ ...s, victory: 'agriculture' }, 'win_agriculture')).toBe(false);
    expect(has({ ...s, status: 'won', victory: 'agriculture' }, 'win_agriculture')).toBe(true);
    expect(has({ ...s, status: 'won', victory: 'pastoralism' }, 'win_pastoralism')).toBe(true);
    expect(has({ ...s, status: 'won', victory: 'village' }, 'win_village')).toBe(true);
    expect(has({ ...s, status: 'won', victory: 'village' }, 'win_agriculture')).toBe(false);
  });

  it('駆け足の文明は 120 週より前に勝ったとき。きびしいで勝てば hard_win', () => {
    const won = { ...newGame(1, 'hard'), status: 'won' as const, victory: 'agriculture' as const };
    expect(has({ ...won, week: 119 }, 'fast')).toBe(true);
    expect(has({ ...won, week: 120 }, 'fast')).toBe(false);
    expect(has(won, 'hard_win')).toBe(true);
    expect(has({ ...won, difficulty: 'normal' }, 'hard_win')).toBe(false);
    expect(has({ ...won, status: 'lost' }, 'hard_win')).toBe(false);
  });
});

describe('stats の数え上げ', () => {
  it('kills: 狩りに成功するたび獲物ごとに 1 ずつ増える（失敗では増えない）', () => {
    let successes = 0;
    let fails = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = newGame(seed);
      const r = advanceTurnWith({ ...s, food: 500 }, { gather: 0, hunt: 3, craft: 0, scout: 0 }, { events: false });
      const total = Object.values(r.state.stats.kills).reduce((t, n) => t + n, 0);
      if (r.log.some((l) => l.text.includes('をしとめた！'))) {
        successes += 1;
        expect(r.state.stats.kills[s.prey]).toBe(1);
        expect(total).toBe(1);
      } else {
        fails += 1;
        expect(total).toBe(0);
      }
    }
    expect(successes).toBeGreaterThan(0);
    expect(fails).toBeGreaterThan(0);
  });

  it('kills: マンモスをしとめると mammoth の実績になる', () => {
    let s: GameState | null = null;
    for (let seed = 1; seed <= 400 && !s; seed++) {
      const t = { ...newGame(seed), prey: 'mammoth' as const, food: 500 };
      t.members.forEach((m) => { m.health = 100; });
      const r = advanceTurnWith(t, { gather: 0, hunt: 5, craft: 0, scout: 0 }, { events: false });
      if (r.state.stats.kills.mammoth) s = r.state;
    }
    expect(s).not.toBeNull();
    expect(has(s!, 'mammoth')).toBe(true);
  });

  it('maxSkillLevel: gainExp でレベルが上がったとき最高を更新する', () => {
    const s = newGame(1);
    const m = s.members.find((x) => x.named)!;
    const log: LogEntry[] = [];
    m.named!.skills.hunt = 29;
    expect(s.stats.maxSkillLevel).toBe(0);
    gainExp(s, m, 'hunt', 1, log);
    expect(s.stats.maxSkillLevel).toBe(5);
    expect(has(s, 'master')).toBe(true);
    // 低いレベルの仕事では下がらない
    gainExp(s, m, 'craft', 1, log);
    expect(s.stats.maxSkillLevel).toBe(5);
  });

  it('partnerships: 相棒ができたとき 1 増える', () => {
    const s = newGame(1);
    const [a, b] = s.members.filter((m) => m.named);
    a!.named!.together[b!.id] = 7;
    b!.named!.together[a!.id] = 7;
    updatePartners(s, new Map([[a!.id, 'gather'], [b!.id, 'gather']]), []);
    expect(s.stats.partnerships).toBe(1);
    // すでに相棒なら増えない
    updatePartners(s, new Map([[a!.id, 'gather'], [b!.id, 'gather']]), []);
    expect(s.stats.partnerships).toBe(1);
  });

  it('inheritances: 腕前を子が受け継いだとき 1 増える', () => {
    const s = newGame(3);
    const parent = s.members.find((m) => m.named)!;
    const child = s.members.find((m) => !m.named && m.id !== parent.id)!;
    child.parentIds = [parent.id];
    onDeath(s, createRng(2), parent, { type: 'weak' }, []);
    expect(s.stats.inheritances).toBe(1);
    expect(has(s, 'heir')).toBe(true);
  });

  it('perfectWinters: 冬を誰も亡くさずに越えたとき 1 増え、亡くしていれば増えない', () => {
    const lastWinterWeek = (patch: Partial<GameState> = {}) => {
      const s = { ...newGame(1), week: 47, food: 800, ...patch };
      for (const m of s.members) m.health = 100;
      return advanceTurnWith(s, none, { events: false }).state;
    };
    const clean = lastWinterWeek();
    expect(clean.week).toBe(48);
    expect(clean.stats.perfectWinters).toBe(1);
    const lost = lastWinterWeek({ chronicle: [{ week: 40, kind: 'death', text: '誰かが亡くなった。' }] });
    expect(lost.stats.perfectWinters).toBe(0);
  });

  it('merges: 合流すると 1 増える', () => {
    const base = newGame(1);
    const s: GameState = {
      ...base,
      neighbors: [neighbor('river_folk', { relation: 70 })],
      pendingEvent: { id: 'tribe_merge', tribeId: 'river_folk' },
    };
    const r = resolveEvent(s, 0);
    expect(r.state.stats.merges).toBe(1);
    expect(has(r.state, 'merge')).toBe(true);
    // 断れば増えない
    expect(resolveEvent(s, 1).state.stats.merges).toBe(0);
  });

  it('raidsRepelled: 迎え撃ちに勝ったときだけ 1 増える', () => {
    let won = 0;
    let lost = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const s: GameState = {
        ...newGame(seed),
        neighbors: [neighbor('wolf_fang', { relation: -50, strength: 2 })],
        pendingEvent: { id: 'tribe_raid', tribeId: 'wolf_fang' },
        lastAssignments: { gather: 0, hunt: 4, craft: 0, scout: 0 },
      };
      const r = resolveEvent(s, 0);
      const win = r.log.some((l) => l.text.includes('追い払った'));
      expect(r.state.stats.raidsRepelled).toBe(win ? 1 : 0);
      if (win) won += 1;
      else lost += 1;
      // 差し出すでは増えない
      expect(resolveEvent(s, 1).state.stats.raidsRepelled).toBe(0);
    }
    expect(won).toBeGreaterThan(0);
    expect(lost).toBeGreaterThan(0);
  });
});
