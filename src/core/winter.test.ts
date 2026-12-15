import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { meetsCondition } from './events';
import { forecastFood } from './food';
import { clampAssignments } from './commands';
import { getChronicle } from './chronicle';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import { getWinterOutlook } from './winter';
import type { Assignments, GameState, RegionId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

function base(week: number, patch: Partial<GameState> = {}): GameState {
  const s = newGame(1);
  for (const m of s.members) delete m.named;
  return { ...s, week, ...patch };
}

describe('getWinterOutlook: 時期', () => {
  it('春・夏・秋 6 週までは null', () => {
    expect(getWinterOutlook(base(0), none)).toBeNull();
    expect(getWinterOutlook(base(12), none)).toBeNull();
    expect(getWinterOutlook(base(24 + 5), none)).toBeNull(); // 秋 6 週
  });
  it('秋 7 週は approaching（weeksUntil 6）、秋 12 週は weeksUntil 1', () => {
    const o7 = getWinterOutlook(base(24 + 6), none)!;
    expect(o7.phase).toBe('approaching');
    expect(o7.weeksUntil).toBe(6);
    expect(o7.weeksLeft).toBe(12);
    const o12 = getWinterOutlook(base(24 + 11), none)!;
    expect(o12.phase).toBe('approaching');
    expect(o12.weeksUntil).toBe(1);
  });
  it('冬 1 週は weeksLeft 12、冬 12 週は weeksLeft 1', () => {
    const w1 = getWinterOutlook(base(36), none)!;
    expect(w1.phase).toBe('winter');
    expect(w1.weeksLeft).toBe(12);
    expect(getWinterOutlook(base(47), none)!.weeksLeft).toBe(1);
  });
  it('春は null（2 年目の秋・冬も同じ）', () => {
    expect(getWinterOutlook(base(48), none)).toBeNull();
    expect(getWinterOutlook(base(48 + 36), none)!.phase).toBe('winter');
  });
});

describe('getWinterOutlook: 食料', () => {
  it('何もしなければ消費ぶんだけ減る（冬の係数 1.5 + 天候の平均 0.17）', () => {
    const o = getWinterOutlook(base(36, { food: 0 }), none)!;
    // 大人 4 + 老人 0.8 + 子ども 0.5 = 5.3 人分
    expect(o.weeklyNet).toBeCloseTo(-5.3 * 1.67, 5);
    // 12 週 × 8.851 × (1 + 0.03 × 12 ÷ 2) = 125.3 → 切り上げ
    expect(o.needFood).toBe(Math.ceil(5.3 * 1.67 * 12 * 1.18));
    expect(o.enough).toBe(false);
  });
  it('採集に回すと weeklyNet が増え、needFood が減る', () => {
    const s = base(36);
    const idle = getWinterOutlook(s, none)!;
    const busy = getWinterOutlook(s, { ...none, gather: 4 })!;
    expect(busy.weeklyNet).toBeGreaterThan(idle.weeklyNet);
    expect(busy.needFood).toBeLessThan(idle.needFood);
  });
  it('狩りは期待値（成功率 × 収穫）で数える', () => {
    const s = base(36);
    const a = { ...none, hunt: 4 };
    const o = getWinterOutlook(s, a)!;
    expect(o.weeklyNet).toBeGreaterThan(getWinterOutlook(s, none)!.weeklyNet);
  });
  it('食料が十分なら enough、needFood ちょうどでも enough', () => {
    const o = getWinterOutlook(base(36), none)!;
    expect(getWinterOutlook(base(36, { food: o.needFood }), none)!.enough).toBe(true);
    expect(getWinterOutlook(base(36, { food: o.needFood - 1 }), none)!.enough).toBe(false);
  });
  it('収支がプラスなら needFood は 0 で enough', () => {
    const s = base(36, { inventions: ['trap'] });
    s.region.abundance = 5;
    s.region.maxAbundance = 5;
    const o = getWinterOutlook(s, { ...none, gather: 4 })!;
    expect(o.weeklyNet).toBeGreaterThan(0);
    expect(o.needFood).toBe(0);
    expect(o.enough).toBe(true);
  });
  it('冬の見通しの計算は forecastFood の結果を変えない', () => {
    const s = base(36);
    const a = { ...none, gather: 2 };
    const before = forecastFood(s, a);
    getWinterOutlook(s, a);
    expect(forecastFood(s, a)).toEqual(before);
    // 秋の今週の見込みは冬の見通しとは別の値
    const autumn = base(30);
    expect(forecastFood(autumn, a).net).not.toBeCloseTo(getWinterOutlook(autumn, a)!.weeklyNet, 3);
  });
  it('腐敗率が低い（燻製）と needFood の上乗せが減る', () => {
    const plain = getWinterOutlook(base(36), none)!;
    const smoked = getWinterOutlook(base(36, { inventions: ['fire', 'smoking'] }), none)!;
    expect(smoked.needFood).toBeLessThan(plain.needFood);
  });
});

describe('冬を越える', () => {
  const run = (s: GameState) => advanceTurnWith(s, none, { events: false });

  it('冬 12 週から春に変わるとログと年代記が出る（誰も亡くならなければ別の文）', () => {
    const s = base(47, { food: 500 });
    s.members.forEach((m) => (m.health = 100));
    const r = run(s);
    expect(r.state.week).toBe(48);
    const e = r.log.find((l) => l.scene === 'season');
    expect(e).toMatchObject({ tone: 'good', text: '誰も欠けずに冬を越えた！' });
    expect(r.state.chronicle.at(-1)).toMatchObject({ kind: 'winter', text: '誰も欠けずに冬を越えた！' });
    expect(getChronicle(r.state)[0]!.seasonName).toBe('冬'); // 冬の最後の週の出来事として残す
  });
  it('冬のあいだの死亡を年代記の death から数える（回数は floor(週 ÷ 48)）', () => {
    const s = base(47 + 48, { food: 500 });
    s.members.forEach((m) => (m.health = 100));
    // 冬の 12 週のうち 2 件（先頭の週と最終週）と、冬の外の 1 件
    s.chronicle.push({ week: 35, kind: 'death', text: '秋に亡くなった。' });
    s.chronicle.push({ week: 36 + 48, kind: 'death', text: 'A が亡くなった。' });
    s.chronicle.push({ week: 40 + 48, kind: 'birth', text: 'B が生まれた。' });
    s.chronicle.push({ week: 47 + 48, kind: 'death', text: 'C が亡くなった。' });
    const r = run(s);
    expect(r.state.week).toBe(96);
    const e = r.log.find((l) => l.scene === 'season')!;
    expect(e.text).toBe('2 回目の冬を越えた！（冬のあいだに亡くなったのは 2 人）');
    expect(r.state.chronicle.at(-1)).toMatchObject({ kind: 'winter', text: e.text });
  });
  it('同じターンの死亡（衰弱）も数える', () => {
    const s = base(47, { food: 500 });
    s.members.forEach((m) => (m.health = 100));
    s.members[0]!.health = -100; // 休養の回復（+15）をうけても 0 以下
    const r = run(s);
    expect(r.log.some((l) => l.text.includes('衰弱で亡くなった'))).toBe(true);
    expect(r.log.find((l) => l.scene === 'season')!.text).toBe('1 回目の冬を越えた！（冬のあいだに亡くなったのは 1 人）');
  });
  it('冬の途中・春から夏への変わり目では出ない', () => {
    expect(run(base(40, { food: 500 })).log.some((l) => l.scene === 'season')).toBe(false);
    expect(run(base(59, { food: 500 })).log.some((l) => l.scene === 'season')).toBe(false);
  });
  it('全滅したターンでは出さない', () => {
    const s = base(47, { food: 0 });
    s.members = s.members.slice(0, 1);
    s.members[0]!.health = -1;
    const r = run(s);
    expect(r.state.status).toBe('lost');
    expect(r.log.some((l) => l.scene === 'season')).toBe(false);
    expect(r.state.chronicle.some((c) => c.kind === 'winter')).toBe(false);
  });
});

describe('条件 water と冬のイベント', () => {
  const regionOf = (id: RegionId): GameState => {
    const s = base(40);
    s.region = { ...s.region, id };
    return s;
  };
  const a = (s: GameState) => clampAssignments(s, none);
  it('water: true は水辺の土地だけ、false は水辺でない土地だけ', () => {
    const lake = regionOf('lakeside');
    const rocks = regionOf('rocky_foothills');
    expect(meetsCondition(lake, { water: true }, a(lake))).toBe(true);
    expect(meetsCondition(rocks, { water: true }, a(rocks))).toBe(false);
    expect(meetsCondition(lake, { water: false }, a(lake))).toBe(false);
    expect(meetsCondition(rocks, { water: false }, a(rocks))).toBe(true);
    expect(meetsCondition(rocks, {}, a(rocks))).toBe(true);
  });
  it('凍った湖の魚は冬の水辺だけ、語り部の夜は冬・火あり・人口 4 以上', () => {
    const def = (id: string) => EVENTS.find((e) => e.id === id)!;
    const lake = regionOf('lakeside');
    const rocks = regionOf('rocky_foothills');
    expect(meetsCondition(lake, def('ice_fishing').condition, a(lake))).toBe(true);
    expect(meetsCondition(rocks, def('ice_fishing').condition, a(rocks))).toBe(false);
    const summer = { ...lake, week: 14 };
    expect(meetsCondition(summer, def('ice_fishing').condition, a(summer))).toBe(false);

    const winter = base(40);
    expect(meetsCondition(winter, def('storyteller').condition, a(winter))).toBe(false); // 火なし
    const fire = { ...winter, inventions: ['fire' as const] };
    expect(meetsCondition(fire, def('storyteller').condition, a(fire))).toBe(true);
    const small = { ...fire, members: fire.members.slice(0, 3) };
    expect(meetsCondition(small, def('storyteller').condition, a(small))).toBe(false);
  });
});
