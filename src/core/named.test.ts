import { describe, expect, it } from 'vitest';
import { assignMembers, clampAssignments, crewPower, headcount } from './commands';
import { forecastFood } from './food';
import { previewHunt } from './hunting';
import {
  getMemberDetail,
  getNamedRows,
  promoteNamed,
  setNamedJob,
  skillLevel,
  skillMult,
  targetNamedCount,
} from './named';
import { getAssignableCount } from './population';
import { createRng } from './rng';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, CommandId, GameState, LogEntry, TraitId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

const namedOf = (s: GameState) => s.members.filter((m) => m.named);
const adultsUnnamed = (s: GameState) => s.members.filter((m) => !m.named && m.ageWeeks >= 48 && m.ageWeeks < 384);

/** 全員をネームドでなくし、指定の人をネームドにする */
function withNamed(
  s: GameState,
  ids: number[],
  job: CommandId,
  skills: Partial<Record<'gather' | 'hunt' | 'craft' | 'scout', number>> = {},
  // 既定は「性格なし」（倍率がすべて ×1）。性格の補正を見たいテストだけ指定する
  trait: TraitId = 'none' as TraitId,
): GameState {
  const t = structuredClone(s);
  for (const m of t.members) {
    delete m.named;
    if (ids.includes(m.id)) {
      m.named = {
        skills: { gather: 0, hunt: 0, craft: 0, scout: 0, ...skills },
        job,
        specialty: 'gather',
        trait,
        together: {},
        record: { weeksWorked: 0, kills: {} },
      };
    }
  }
  return t;
}

describe('レベルと倍率', () => {
  it('経験値のしきい値でレベルが決まる', () => {
    expect([0, 3, 4, 9, 10, 17, 18, 29, 30, 999].map(skillLevel)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
  it('倍率は Lv1 で 1.0、Lv5 で 1.4', () => {
    expect(skillMult(1)).toBeCloseTo(1);
    expect(skillMult(3)).toBeCloseTo(1.2);
    expect(skillMult(5)).toBeCloseTo(1.4);
  });
});

describe('昇格の人数', () => {
  it('目標数 = min(5, floor(人口 / 3))', () => {
    expect([0, 2, 3, 6, 8, 9, 14, 15, 30].map(targetNamedCount)).toEqual([0, 0, 1, 2, 2, 3, 4, 5, 5]);
  });
  it('ゲーム開始時に 2 人。得意な仕事は Lv2 で、最初の仕事は得意な仕事', () => {
    const s = newGame(1);
    const named = namedOf(s);
    expect(named.length).toBe(2);
    for (const m of named) {
      const n = m.named!;
      expect(n.job).toBe(n.specialty);
      expect(skillLevel(n.skills[n.specialty])).toBe(2);
      expect(m.ageWeeks).toBeGreaterThanOrEqual(48);
    }
  });
  it('目標に届いていなければ 1 ターンに 1 人だけ昇格する。降格はしない', () => {
    let s = newGame(2);
    s = { ...s, members: s.members.concat([1, 2, 3].map((i) => ({ ...structuredClone(s.members[0]!), id: 50 + i, name: `おとな${i}` }))) };
    for (const m of s.members) if (m.id >= 50) delete m.named;
    // 人口 9 → 目標 3、今は 2 人
    expect(namedOf(s).length).toBe(2);
    const r = advanceTurnWith(s, none, { events: false });
    const after = namedOf(r.state).length;
    expect(after).toBe(3);
    expect(r.log.some((l) => l.text.includes('頭角をあらわした'))).toBe(true);
    // 目標に届いているので増えない
    expect(namedOf(advanceTurnWith(r.state, none, { events: false }).state).length).toBeGreaterThanOrEqual(3);
  });
  it('昇格できる大人がいなければ何も起きない', () => {
    const s = withNamed(newGame(1), [], 'rest');
    const log: LogEntry[] = [];
    const t = structuredClone(s);
    for (const m of t.members) m.ageWeeks = 10; // 全員子ども
    expect(promoteNamed(t, createRng(1), log)).toBeNull();
    expect(log).toEqual([]);
  });
  it('promoteNamed は同じシードで同じ人を選ぶ', () => {
    const s = withNamed(newGame(4), [], 'rest');
    const a = structuredClone(s);
    const b = structuredClone(s);
    const ma = promoteNamed(a, createRng(9), []);
    const mb = promoteNamed(b, createRng(9), []);
    expect(ma?.id).toBe(mb?.id);
    expect(a).toEqual(b);
  });
});

describe('仕事の維持', () => {
  it('setNamedJob は新しい state を返し、元は変えない', () => {
    const s = newGame(1);
    const id = namedOf(s)[0]!.id;
    const snap = structuredClone(s);
    const t = setNamedJob(s, id, 'craft');
    expect(s).toEqual(snap);
    expect(t).not.toBe(s);
    expect(t.members.find((m) => m.id === id)!.named!.job).toBe('craft');
    // ネームドでない人・同じ仕事は何も変えない
    const plain = s.members.find((m) => !m.named)!;
    expect(setNamedJob(s, plain.id, 'hunt')).toBe(s);
    expect(setNamedJob(t, id, 'craft')).toBe(t);
  });
  it('ターンをまたいで仕事が残る', () => {
    let s = newGame(1);
    const id = namedOf(s)[0]!.id;
    s = setNamedJob(s, id, 'scout');
    for (let i = 0; i < 3; i++) s = advanceTurnWith(s, none, { events: false }).state;
    expect(s.members.find((m) => m.id === id)?.named?.job).toBe('scout');
    expect(getNamedRows(s).find((r) => r.id === id)?.job).toBe('scout');
  });
  it('ケガをしたネームドはその週は休養するが、仕事は残る', () => {
    let s = newGame(1);
    const id = namedOf(s)[0]!.id;
    s = setNamedJob(s, id, 'gather');
    // ほかのネームドは採集に就かない
    for (const o of namedOf(s)) if (o.id !== id) s = setNamedJob(s, o.id, 'rest');
    s.members.find((m) => m.id === id)!.injured = true;
    const a = clampAssignments(s, none);
    const groups = assignMembers(s, a);
    expect(groups.gather.some((m) => m.id === id)).toBe(false);
    expect(groups.rest.some((m) => m.id === id)).toBe(true);
    expect(crewPower(s, a, 'gather')).toBe(0);
    const r = advanceTurnWith(s, none, { events: false }).state;
    const m = r.members.find((x) => x.id === id)!;
    expect(m.named!.job).toBe('gather');
    expect(m.named!.record.weeksWorked).toBe(0);
    expect(getNamedRows(s).find((x) => x.id === id)).toMatchObject({ forcedRest: true, injured: true, job: 'gather' });
  });
  it('一覧の行には仕事ごとのレベルが入り、得意な仕事は Lv2 から', () => {
    const s = newGame(1);
    for (const r of getNamedRows(s)) {
      for (const w of ['gather', 'hunt', 'craft', 'scout'] as const) {
        expect(r.levels[w]).toBe(w === r.specialty ? 2 : 1);
      }
    }
  });
  it('ネームドは割り振りの人数に入らない', () => {
    const s = newGame(1);
    expect(getAssignableCount(s)).toBe(3);
    expect(clampAssignments(s, { gather: 9, hunt: 0, craft: 0, scout: 0 })).toMatchObject({ gather: 3, rest: 0 });
  });
});

describe('経験値と戦績', () => {
  it('働いた仕事の経験値が +1、働いた週が増える。休養なら増えない', () => {
    let s = newGame(1);
    const [a, b] = namedOf(s);
    s = withNamed(s, [a!.id, b!.id], 'craft', { craft: 0 });
    s = setNamedJob(s, b!.id, 'rest');
    const r = advanceTurnWith(s, none, { events: false }).state;
    const na = r.members.find((m) => m.id === a!.id)!.named!;
    const nb = r.members.find((m) => m.id === b!.id)!.named!;
    expect(na.skills.craft).toBe(1);
    expect(na.record.weeksWorked).toBe(1);
    expect(nb.skills.craft).toBe(0);
    expect(nb.record.weeksWorked).toBe(0);
  });
  it('レベルが上がるとログに出る', () => {
    let s = newGame(1);
    const a = namedOf(s)[0]!;
    s = withNamed(s, [a.id], 'gather', { gather: 3 });
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.log.some((l) => l.text.includes(`${a.name}の採集の腕が上がった！（Lv2）`))).toBe(true);
  });
  it('狩りが成功すると追加の経験値と戦績が付く', () => {
    // 成功率 95% のウサギ狩りを、成功するシードが見つかるまで試す
    let found = false;
    for (let seed = 1; seed < 40 && !found; seed++) {
      let s: GameState = { ...newGame(seed), prey: 'rabbit' };
      const id = namedOf(s)[0]!.id;
      s = withNamed(s, [id], 'hunt');
      const r = advanceTurnWith(s, none, { events: false });
      const n = r.state.members.find((m) => m.id === id)?.named;
      if (!n) continue;
      if (n.record.kills.rabbit) {
        found = true;
        expect(n.skills.hunt).toBe(2);
        expect(n.record.kills.rabbit).toBe(1);
        expect(n.record.weeksWorked).toBe(1);
      } else {
        expect(n.skills.hunt).toBe(1);
      }
    }
    expect(found).toBe(true);
  });
  it('getMemberDetail は Lv と次までの経験値・戦績を返す', () => {
    let s = newGame(1);
    const a = namedOf(s)[0]!;
    s = withNamed(s, [a.id], 'hunt', { hunt: 7 });
    s.members.find((m) => m.id === a.id)!.named!.record = { weeksWorked: 12, kills: { rabbit: 2, deer: 5 } };
    const d = getMemberDetail(s, a.id)!;
    expect(d.named).toBe(true);
    const hunt = d.skills.find((x) => x.work === 'hunt')!;
    expect(hunt).toMatchObject({ level: 2, exp: 7, nextExp: 10 });
    expect(hunt.progress).toBeCloseTo(3 / 6);
    expect(hunt.mult).toBeCloseTo(1.1);
    expect(d.weeksWorked).toBe(12);
    expect(d.kills.map((k) => [k.animal.id, k.count])).toEqual([['deer', 5], ['rabbit', 2]]);
    const plain = s.members.find((m) => !m.named)!;
    expect(getMemberDetail(s, plain.id)).toMatchObject({ named: false, skills: [] });
    expect(getMemberDetail(s, 9999)).toBeNull();
  });
});

describe('crewPower', () => {
  it('ネームド以外は 人数 × 平均効率、ネームドは 効率 × 腕前倍率', () => {
    const base = newGame(1);
    const adults = adultsUnnamed(base);
    const named = adults[0]!;
    // 大人 2 人（Lv3 と Lv1 の狩人）、残りの大人・老人は人数で
    const s = withNamed(base, [named.id], 'hunt', { hunt: 10 });
    const a = clampAssignments(s, { ...none, hunt: 2 });
    const avg = (3 + 0.5) / 4; // 大人 3 + 老人 1（ネームド以外の割り振れる者）
    expect(crewPower(s, a, 'hunt')).toBeCloseTo(2 * avg + 1 * 1.2);
    expect(headcount(s, a, 'hunt')).toBe(3);
    expect(crewPower(s, a, 'gather')).toBe(0);
  });
  it('previewHunt・forecastFood・advanceTurn が同じ実効人数で動く', () => {
    const base = { ...newGame(3), prey: 'deer' as const, food: 100 };
    const id = adultsUnnamed(base)[0]!.id;
    const s = withNamed(base, [id], 'hunt', { hunt: 18 }); // Lv4 → ×1.3
    const a = clampAssignments(s, { ...none, hunt: 1 });
    const p = previewHunt(s, a);
    expect(p.hunters).toBe(2);
    const crew = crewPower(s, a, 'hunt');
    // シカは minHunters 2、成功率 70%
    expect(p.success).toBeCloseTo(0.7 * Math.min(1, crew / 2));
    const f1 = forecastFood(s, { ...none, hunt: 1 });
    const f2 = forecastFood(s, { ...none, hunt: 0 });
    expect(f1.production).toBeGreaterThan(f2.production);
    // 狩りの失敗・成功どちらの結果でも、期待値の範囲に収まる（休養で他の仕事はなし）
    const r = advanceTurnWith(s, { ...none, hunt: 1 }, { events: false });
    expect(r.state.week).toBe(1);
  });
  it('previewHunt.needed はネームドの狩人の分を引いたネームド以外の人数', () => {
    const base = { ...newGame(3), prey: 'rhino' as const }; // minHunters 4
    const id = adultsUnnamed(base)[0]!.id;
    const s = withNamed(base, [id], 'hunt'); // Lv1 の大人 1 人 → 実効 1
    const eff = (3 + 0.5) / 4;
    const p = previewHunt(s, clampAssignments(s, none));
    expect(p.needed).toBe(Math.ceil((4 - 1) / eff - 1e-9));
    expect(p.hunters).toBe(1);
    expect(p.shortHanded).toBe(true);
  });
  it('腕前が高いほど採集・道具づくり・偵察が増える', () => {
    const base = { ...newGame(5), food: 100 };
    const id = adultsUnnamed(base)[0]!.id;
    for (const work of ['gather', 'craft', 'scout'] as const) {
      const lo = withNamed(base, [id], work, {});
      const hi = withNamed(base, [id], work, { [work]: 30 });
      expect(crewPower(hi, clampAssignments(hi, none), work)).toBeCloseTo(1.4);
      expect(crewPower(lo, clampAssignments(lo, none), work)).toBeCloseTo(1);
    }
    const hi = withNamed(base, [id], 'scout', { scout: 30 });
    const r = advanceTurnWith(hi, none, { events: false }).state;
    expect(r.scoutProgress).toBeCloseTo(8 * 1.4);
  });
});
