// 近くの部族（SPEC §4.4）のテスト
import { RAID_APPROACHES } from '../data/raids';
import { describe, expect, it } from 'vitest';
import { BALANCE } from '../data/balance';
import { EVENTS } from '../data/events';
import { TRIBES } from '../data/tribes';
import { clampAssignments, headcounts } from './commands';
import { applyEvent, getPendingEvent, meetsCondition, resolveEvent, rollEvent } from './events';
import { leaveNeighbors, maybeMeetTribe, meetTribe, raidPower, raidWinChance, settleRelations, unmetTribes } from './tribes';
import { getTradeOffers, getTribesView, relationLabel, trade } from './tribes';
import { createRng } from './rng';
import { migrate } from './migration';
import { newGame } from './setup';
import { advanceTurnWith } from './turn';
import type { Assignments, EventDef, GameState, LogEntry, Neighbor, TribeId } from './types';

const none: Assignments = { gather: 0, hunt: 0, craft: 0, scout: 0 };

/** ネームドを外した状態から始める */
function base(seed = 1): GameState {
  const s = newGame(seed);
  for (const m of s.members) delete m.named;
  return s;
}

function neighbor(id: TribeId, patch: Partial<Neighbor> = {}): Neighbor {
  const def = TRIBES.find((t) => t.id === id)!;
  return { id, relation: def.initialRelation, strength: def.strength, metWeek: 0, lastTradePeriod: -1, ...patch };
}

function withNeighbors(list: Neighbor[], patch: Partial<GameState> = {}, seed = 1): GameState {
  return { ...base(seed), neighbors: list, ...patch };
}

function pending(id: string, tribeId: TribeId, list: Neighbor[], patch: Partial<GameState> = {}, seed = 1): GameState {
  return withNeighbors(list, { pendingEvent: { id, tribeId }, ...patch }, seed);
}

const def = (id: string) => EVENTS.find((e) => e.id === id)!;
const a0 = (s: GameState) => headcounts(s, clampAssignments(s, none));

describe('出会い', () => {
  it('偵察の候補が出たとき、まだ出会っていない部族と 80% で出会う', () => {
    let met = 0;
    const N = 400;
    for (let seed = 1; seed <= N; seed++) {
      const s = base();
      const log: LogEntry[] = [];
      maybeMeetTribe(s, createRng(seed), log, 'scout');
      if (s.neighbors.length === 0) {
        expect(log).toEqual([]);
        continue;
      }
      met += 1;
      expect(s.neighbors.length).toBe(1);
      const n = s.neighbors[0]!;
      const d = TRIBES.find((t) => t.id === n.id)!;
      expect(n).toEqual({ id: d.id, relation: d.initialRelation, strength: d.strength, metWeek: 0, lastTradePeriod: -1 });
      expect(log[0]).toMatchObject({ tone: 'event', scene: 'scout' });
      expect(log[0]!.text).toContain(`${d.name}と出会った`);
      expect(s.chronicle[s.chronicle.length - 1]).toEqual({ week: 0, kind: 'tribe', text: `${d.name}と出会った。` });
    }
    expect(met / N).toBeGreaterThan(0.72);
    expect(met / N).toBeLessThan(0.88);
  });

  it('全部の部族に出会っていたら、何も起きず乱数も使わない', () => {
    const s = withNeighbors(TRIBES.map((t) => neighbor(t.id)));
    const rng = createRng(5);
    const log: LogEntry[] = [];
    maybeMeetTribe(s, rng, log, 'scout');
    expect(rng.state).toBe(5);
    expect(log).toEqual([]);
    expect(s.neighbors.length).toBe(4);
    expect(meetTribe(s, rng, log, 'event')).toBeUndefined();
    expect(unmetTribes(s)).toEqual([]);
  });

  it('すでに出会った部族とは重ねて出会わない', () => {
    const s = withNeighbors([neighbor('river_folk'), neighbor('stone_clan'), neighbor('wolf_fang')]);
    const n = meetTribe(s, createRng(1), [], 'event');
    expect(n?.id).toBe('shell_traders');
    expect(s.neighbors.map((x) => x.id)).toEqual(['river_folk', 'stone_clan', 'wolf_fang', 'shell_traders']);
  });

  it('ターンの偵察で候補が出たときだけ判定する', () => {
    let met = 0;
    let notMet = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = { ...base(seed), scoutProgress: 99 };
      const r = advanceTurnWith(s, { ...none, scout: 2 }, { events: false });
      expect(r.state.migrationOptions.length).toBe(3);
      if (r.state.neighbors.length > 0) {
        met += 1;
        expect(r.log.some((e) => e.text.includes('と出会った') && e.scene === 'scout')).toBe(true);
      } else notMet += 1;
    }
    expect(met).toBeGreaterThan(130);
    expect(notMet).toBeGreaterThan(15);
    // 候補が出ない偵察では出会わない
    for (let seed = 1; seed <= 50; seed++) {
      const r = advanceTurnWith(base(seed), { ...none, scout: 1 }, { events: false });
      expect(r.state.migrationOptions).toEqual([]);
      expect(r.state.neighbors).toEqual([]);
    }
  });

  it('イベントの scout 効果で候補が出たときも判定する', () => {
    const scoutEvent: EventDef = {
      id: 'x', title: 'テスト', weight: 1, outcomes: [{ text: 'x', tone: 'info', effects: [{ type: 'scout', amount: 100 }] }],
    };
    let met = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = base(seed);
      applyEvent(s, createRng(seed), scoutEvent, a0(s), []);
      expect(s.migrationOptions.length).toBe(3);
      if (s.neighbors.length > 0) met += 1;
    }
    expect(met).toBeGreaterThan(130);
    expect(met).toBeLessThan(185);
  });
});

describe('仲の落ち着き', () => {
  it('落ち着く仲に向かって 1 ずつ近づき、行きすぎない', () => {
    const s = withNeighbors([
      neighbor('river_folk', { relation: -3 }), // 落ち着く仲 20 より低い
      neighbor('stone_clan', { relation: 4 }), // 0 より高い
      neighbor('wolf_fang', { relation: -30 }), // すでに落ち着いている
      neighbor('shell_traders', { relation: 9.5 }), // 10 の手前
    ]);
    settleRelations(s);
    expect(s.neighbors.map((n) => n.relation)).toEqual([-2, 3, -30, 10]);
    settleRelations(s);
    expect(s.neighbors.map((n) => n.relation)).toEqual([-1, 2, -30, 10]);
  });

  it('advanceTurn の手順 12 で働く', () => {
    const s = withNeighbors([neighbor('river_folk', { relation: 60 }), neighbor('wolf_fang', { relation: -90 })]);
    const r = advanceTurnWith(s, none, { events: false });
    expect(r.state.neighbors.map((n) => n.relation)).toEqual([59, -89]);
    expect(s.neighbors.map((n) => n.relation)).toEqual([60, -90]);
  });
});

describe('移住', () => {
  it('仲が半分（0 に向けて）になり、50% で離ればなれになる', () => {
    const list = [neighbor('river_folk', { relation: 81 }), neighbor('wolf_fang', { relation: -51 }), neighbor('stone_clan', { relation: 1 })];
    let gone = 0;
    let stayed = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = withNeighbors(list, { migrationOptions: [{ id: 'lakeside', abundance: 1 }] }, seed);
      const r = migrate(s, 0);
      const half: Record<string, number> = { river_folk: 40, wolf_fang: -25, stone_clan: 0 };
      for (const n of r.state.neighbors) {
        expect(Object.is(n.relation, half[n.id])).toBe(true);
        stayed += 1;
      }
      const lost = list.filter((n) => !r.state.neighbors.some((x) => x.id === n.id));
      gone += lost.length;
      for (const n of lost) {
        expect(r.log.some((e) => e.text.includes('離ればなれ'))).toBe(true);
        expect(r.state.chronicle.some((c) => c.kind === 'tribe' && c.text.includes('離ればなれ'))).toBe(true);
        expect(unmetTribes(r.state).some((t) => t.id === n.id)).toBe(true); // また出会える
      }
      // 入力は変わらない
      expect(s.neighbors[0]!.relation).toBe(81);
    }
    expect(gone / (gone + stayed)).toBeGreaterThan(0.42);
    expect(gone / (gone + stayed)).toBeLessThan(0.58);
  });

  it('出会っていなければ何も起きず、乱数も使わない', () => {
    const s = base();
    const rng = createRng(7);
    leaveNeighbors(s, rng, []);
    expect(rng.state).toBe(7);
  });
});

describe('条件つきの抽選', () => {
  /** 当たるまで seed を変えて rollEvent し、起きたイベントを集める */
  function roll(list: Neighbor[], trials: number, patch: Partial<GameState> = {}) {
    const s = withNeighbors(list, patch);
    const a = a0(s);
    const hits: { id: string; tribeId?: TribeId; text: string }[] = [];
    for (let seed = 1; seed <= trials; seed++) {
      s.pendingEvent = null;
      delete s.eventWeeks; // 前の抽選の記録で重みが変わらないように
      const log: LogEntry[] = [];
      rollEvent(s, createRng(seed), a, log);
      const ev = s.pendingEvent as GameState['pendingEvent']; // rollEvent が書き換える
      if (ev) hits.push({ id: ev.id, tribeId: ev.tribeId, text: log[0]!.text });
    }
    s.pendingEvent = null;
    return hits;
  }

  it('出会った部族がいなければ、部族のイベントは候補に入らない', () => {
    const hits = roll([], 1500);
    expect(hits.length).toBeGreaterThan(50);
    expect(hits.some((h) => h.id.startsWith('tribe_') || h.id === 'distant_smoke')).toBe(false);
    const s = withNeighbors([]);
    for (const id of ['tribe_trade', 'tribe_gift', 'tribe_festival', 'tribe_merge', 'tribe_raid', 'tribe_quarrel']) {
      expect(meetsCondition(s, def(id).condition, a0(s)), id).toBe(false);
    }
  });

  it('相手は条件を満たす部族から選ばれ、pendingEvent.tribeId に入り、{tribe} が名前になる', () => {
    // 川の民（仲 20）だけ: 交易・贈り物・いざこざ。祭り（30〜）・合流（60〜）・略奪（−20 以下）は出ない
    const hits = roll([neighbor('river_folk')], 3000).filter((h) => h.tribeId);
    expect(new Set(hits.map((h) => h.id))).toEqual(new Set(['tribe_trade', 'tribe_gift', 'tribe_quarrel']));
    for (const h of hits) {
      expect(h.tribeId).toBe('river_folk');
      expect(h.text).toContain('川の民');
      expect(h.text).not.toContain('{tribe}');
    }
    // 部族のイベントでないものには tribeId がない
    expect(roll([neighbor('river_folk')], 1000).filter((h) => !h.id.startsWith('tribe_')).every((h) => h.tribeId === undefined)).toBe(true);
  });

  it('相手が複数いるときは、条件を満たす部族の中から選ぶ', () => {
    const hits = roll([neighbor('river_folk', { relation: 70 }), neighbor('wolf_fang', { relation: -50 })], 4000);
    const by = (id: string) => new Set(hits.filter((h) => h.id === id).map((h) => h.tribeId));
    expect(by('tribe_raid')).toEqual(new Set(['wolf_fang']));
    expect(by('tribe_merge')).toEqual(new Set(['river_folk']));
    expect(by('tribe_festival')).toEqual(new Set(['river_folk']));
    expect(by('tribe_quarrel')).toEqual(new Set(['river_folk', 'wolf_fang']));
  });

  it('略奪は、相手が好戦的なら重みが 2 倍になる', () => {
    // 同じ仲 −30 の好戦的な狼の牙と、用心深い石の一族。この仲で出るのは 略奪（5）と いざこざ（4）だけ
    const share = (id: TribeId) => {
      const hits = roll([neighbor(id, { relation: -30 })], 16000).filter((h) => h.id === 'tribe_raid' || h.id === 'tribe_quarrel');
      expect(hits.length).toBeGreaterThan(300);
      return hits.filter((h) => h.id === 'tribe_raid').length / hits.length;
    };
    expect(BALANCE.tribe.warlikeWeightMult).toBe(2);
    // 好戦的: 10 / (10 + 4) = 0.714、そうでない: 5 / (5 + 4) = 0.556
    expect(share('wolf_fang')).toBeGreaterThan(0.64);
    expect(share('wolf_fang')).toBeLessThan(0.79);
    expect(share('stone_clan')).toBeGreaterThan(0.48);
    expect(share('stone_clan')).toBeLessThan(0.63);
  });

  it('最近起きた選択式のできごとは出にくい（略奪は変わらない）', () => {
    const count = (id: string, eventWeeks?: Record<string, number>) => {
      const s = withNeighbors([neighbor('wolf_fang', { relation: -30 })], { week: 100 });
      let n = 0;
      for (let seed = 1; seed <= 4000; seed++) {
        s.pendingEvent = null;
        s.eventWeeks = eventWeeks;
        rollEvent(s, createRng(seed), a0(s), []);
        if ((s.pendingEvent as GameState['pendingEvent'])?.id === id) {
          n++;
          expect(s.eventWeeks![id]).toBe(100);
        }
      }
      return n;
    };
    const base = count('tribe_quarrel');
    expect(base).toBeGreaterThan(30);
    expect(count('tribe_quarrel', { tribe_quarrel: 90 })).toBeLessThan(base * 0.2);
    expect(count('tribe_quarrel', { tribe_quarrel: 60 })).toBeLessThan(base * 0.6);
    expect(count('tribe_quarrel', { tribe_quarrel: 20 })).toBe(base);
    expect(count('tribe_raid', { tribe_raid: 99 })).toBe(count('tribe_raid'));
  });

  it('遠くの煙は、まだ出会っていない部族がいて 12 週以降のときだけ', () => {
    const c = def('distant_smoke').condition;
    expect(meetsCondition(withNeighbors([]), c, a0(base()))).toBe(false); // 0 週
    expect(meetsCondition(withNeighbors([], { week: 12 }), c, a0(base()))).toBe(true);
    expect(meetsCondition(withNeighbors(TRIBES.map((t) => neighbor(t.id)), { week: 12 }), c, a0(base()))).toBe(false);
  });

  it('選択肢の文・結果文・年代記の {tribe} も名前になる', () => {
    const s = pending('tribe_quarrel', 'stone_clan', [neighbor('stone_clan')]);
    const v = getPendingEvent(s)!;
    expect(v.text).toContain('石の一族');
    expect(JSON.stringify(v)).not.toContain('{tribe}');
    const r = resolveEvent(s, 0);
    expect(r.log[0]!.text).toContain('石の一族');
    expect(r.state.chronicle[r.state.chronicle.length - 1]!.text).toContain('石の一族');
    expect(JSON.stringify(r)).not.toContain('{tribe}');
    expect(r.state.pendingEvent).toBeNull();
  });
});

describe('効果: relation / merge / meetTribe', () => {
  it('relation: 相手との仲が増減し、−100〜100 に収まる', () => {
    const s = pending('tribe_trade', 'river_folk', [neighbor('river_folk'), neighbor('stone_clan')], { materials: { hide: 3, bone: 0, herb: 0 } });
    const r = resolveEvent(s, 0);
    expect(r.state.neighbors.map((n) => n.relation)).toEqual([25, 0]); // 相手だけ +5
    expect(r.state.materials.hide).toBe(0);
    expect(r.state.food).toBe(s.food + 15);
    const no = resolveEvent(s, 1);
    expect(no.state.neighbors.map((n) => n.relation)).toEqual([18, 0]);
    const top = pending('tribe_trade', 'river_folk', [neighbor('river_folk', { relation: 98 })], { materials: { hide: 3, bone: 0, herb: 0 } });
    expect(resolveEvent(top, 0).state.neighbors[0]!.relation).toBe(100);
    const bottom = pending('tribe_trade', 'river_folk', [neighbor('river_folk', { relation: -99 })]);
    expect(resolveEvent(bottom, 1).state.neighbors[0]!.relation).toBe(-100);
  });

  it('相手がいなくなっていても（移住で離ればなれ）落ちない', () => {
    const s = pending('tribe_quarrel', 'river_folk', []);
    expect(() => resolveEvent(s, 1)).not.toThrow();
    expect(resolveEvent(s, 1).state.neighbors).toEqual([]);
  });

  it('merge: 3 人か 2 人が加わり、neighbors から外れ、年代記に残る', () => {
    const counts = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const s = pending('tribe_merge', 'river_folk', [neighbor('river_folk', { relation: 70 }), neighbor('stone_clan')], {}, seed);
      const r = resolveEvent(s, 0);
      counts.add(r.state.members.length - s.members.length);
      expect(r.state.neighbors.map((n) => n.id)).toEqual(['stone_clan']);
      expect(r.state.food).toBe(s.food - 15);
      expect(r.state.chronicle.some((c) => c.kind === 'tribe' && c.text.includes('川の民') && c.text.includes('合流'))).toBe(true);
      expect(r.state.pendingEvent).toBeNull();
    }
    expect(counts).toEqual(new Set([2, 3]));
    // 断ると仲が下がるだけ
    const s = pending('tribe_merge', 'river_folk', [neighbor('river_folk', { relation: 70 })]);
    const no = resolveEvent(s, 1);
    expect(no.state.neighbors[0]!.relation).toBe(65);
    expect(no.state.members.length).toBe(s.members.length);
    // 食料が足りなければ迎え入れられない
    expect(getPendingEvent({ ...s, food: 10 })!.choices[0]).toMatchObject({ ok: false, reason: '食料が 15 必要' });
  });

  it('meetTribe（遠くの煙）: 60% で出会っていない部族と出会う', () => {
    let met = 0;
    const N = 300;
    for (let seed = 1; seed <= N; seed++) {
      const s = { ...base(seed), week: 20, neighbors: [neighbor('river_folk')], pendingEvent: { id: 'distant_smoke' } };
      const r = resolveEvent(s, 0);
      if (r.state.neighbors.length === 2) {
        met += 1;
        expect(r.state.neighbors[1]!.id).not.toBe('river_folk');
        expect(r.state.neighbors[1]!.metWeek).toBe(20);
        expect(r.state.chronicle.some((c) => c.kind === 'tribe' && c.text.endsWith('と出会った。'))).toBe(true);
      } else {
        expect(r.state.neighbors.length).toBe(1);
      }
    }
    expect(met / N).toBeGreaterThan(0.5);
    expect(met / N).toBeLessThan(0.7);
    // 近づかなければ何も起きない
    const s = { ...base(), neighbors: [], pendingEvent: { id: 'distant_smoke' } };
    expect(resolveEvent(s, 1).state.neighbors).toEqual([]);
  });
});

describe('迎え撃ち（raidFight）', () => {
  it('守りの力 = 狩猟 × 1.0 + 偵察 × 0.7 + そのほかの働ける大人 × 0.3。投げ槍・弓で ×1.2 ずつ', () => {
    const s = base();
    // 働ける者（ケガなしの大人・老人）は 5 人
    expect(raidPower(s, { hunt: 2, scout: 1 })).toBeCloseTo(2 * 1.0 + 1 * 0.7 + 2 * 0.3, 9);
    expect(raidPower(s, { hunt: 0, scout: 0 })).toBeCloseTo(5 * 0.3, 9);
    const spear = { ...s, inventions: ['spear' as const] };
    expect(raidPower(spear, { hunt: 2, scout: 1 })).toBeCloseTo(3.3 * 1.2, 9);
    const both = { ...s, inventions: ['spear' as const, 'bow' as const] };
    expect(raidPower(both, { hunt: 2, scout: 1 })).toBeCloseTo(3.3 * 1.44, 9);
    // ケガ人は数えない
    s.members[0]!.injured = true;
    expect(raidPower(s, { hunt: 0, scout: 0 })).toBeCloseTo(4 * 0.3, 9);
  });

  it('勝つ確率 = clamp(守り ÷ (守り + 相手の強さ × 0.6), 0.1, 0.9)', () => {
    const s = withNeighbors([neighbor('wolf_fang')]);
    const a = { hunt: 2, scout: 1 };
    const power = raidPower(s, a);
    expect(raidWinChance(s, 'wolf_fang', a)).toBeCloseTo(power / (power + 10 * 0.6), 9);
    // 相手の強さが変わると確率も変わる
    const weak = withNeighbors([neighbor('wolf_fang', { strength: 2 })]);
    expect(raidWinChance(weak, 'wolf_fang', a)).toBeCloseTo(power / (power + 2 * 0.6), 9);
    // 上限 0.9、下限 0.1
    expect(raidWinChance(s, 'wolf_fang', { hunt: 100, scout: 0 })).toBe(0.9);
    const strong = withNeighbors([neighbor('wolf_fang', { strength: 1000 })]);
    expect(raidWinChance(strong, 'wolf_fang', a)).toBe(0.1);
    const nobody = withNeighbors([neighbor('wolf_fang')]);
    for (const m of nobody.members) m.injured = true;
    expect(raidWinChance(nobody, 'wolf_fang', { hunt: 0, scout: 0 })).toBe(0.1);
  });

  it('前の週の割り振り（狩猟・偵察）が守りの力に使われる', () => {
    const win = (lastAssignments: Assignments) => {
      let w = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { relation: -50 })], { lastAssignments }, seed);
        if (resolveEvent(s, 0).log.some((e) => e.text.includes('追い払った'))) w += 1;
      }
      return w / 300;
    };
    // 狩人 4 人（勝つ確率 4 + 0.3 ÷ (4.3 + 6) = 0.42）と、全員休み（1.5 ÷ 7.5 = 0.2）
    const hunters = win({ gather: 0, hunt: 4, craft: 0, scout: 0 });
    const resting = win(none);
    expect(hunters).toBeGreaterThan(0.34);
    expect(hunters).toBeLessThan(0.5);
    expect(resting).toBeGreaterThan(0.13);
    expect(resting).toBeLessThan(0.27);
  });

  it('勝ち: 相手の強さ −2（最低 2）、仲 +5、ケガ人も食料の減りもない', () => {
    let won = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { relation: -40 })], { lastAssignments: { gather: 0, hunt: 4, craft: 0, scout: 0 } }, seed);
      const r = resolveEvent(s, 0);
      if (!r.log.some((e) => e.text.includes('追い払った'))) continue;
      won += 1;
      expect(r.state.neighbors[0]).toMatchObject({ strength: 8, relation: -35 });
      expect(r.state.food).toBe(s.food);
      expect(r.state.members.length).toBe(s.members.length);
      expect(r.state.members.some((m) => m.injured)).toBe(false);
      expect(r.state.chronicle.some((c) => c.kind === 'tribe' && c.text.includes('狼の牙') && c.text.includes('追い払った'))).toBe(true);
      expect(r.log.some((e) => e.tone === 'good')).toBe(true);
    }
    expect(won).toBeGreaterThan(40);
    // 強さは 2 より下がらない
    for (const [from, to] of [[3, 2], [2, 2]] as const) {
      for (let seed = 1; seed <= 100; seed++) {
        const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { strength: from, relation: -40 })], {}, seed);
        const r = resolveEvent(s, 0);
        if (r.log.some((e) => e.text.includes('追い払った'))) {
          expect(r.state.neighbors[0]!.strength).toBe(to);
          break;
        }
      }
    }
  });

  it('負け: 2 人ケガ、30% で 1 人が亡くなる（onDeath を通る）、食料 −20%、仲 −5', () => {
    let lost = 0;
    let died = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { strength: 1000, relation: -40 })], { food: 100 }, seed);
      const r = resolveEvent(s, 0);
      if (!r.log.some((e) => e.text.includes('やられてしまった'))) continue;
      lost += 1;
      expect(r.state.neighbors[0]).toMatchObject({ strength: 1000, relation: -45 });
      expect(r.state.food).toBeCloseTo(80, 9);
      const death = r.state.members.length === s.members.length - 1;
      if (death) {
        died += 1;
        expect(r.state.stats.deaths).toBe(s.stats.deaths + 1);
        expect(r.state.chronicle.some((c) => c.kind === 'death' && c.text.includes('思いがけないできごとで'))).toBe(true);
      } else {
        expect(r.state.members.length).toBe(s.members.length);
      }
      // ケガは 2 人（亡くなったのがケガをした人なら 1 人）
      const hurt = r.state.members.filter((m) => m.injured).length;
      expect(hurt).toBeGreaterThanOrEqual(death ? 1 : 2);
      expect(hurt).toBeLessThanOrEqual(2);
      expect(r.state.chronicle.some((c) => c.kind === 'tribe' && c.text.includes('やられてしまった'))).toBe(true);
      expect(r.log.some((e) => e.tone === 'bad' && e.text.includes('やられてしまった'))).toBe(true);
    }
    expect(lost).toBeGreaterThan(400); // 勝つ確率は下限の 0.1
    expect(died / lost).toBeGreaterThan(0.22);
    expect(died / lost).toBeLessThan(0.38);
  });

  it('近づき方に合う迎え撃ち方なら勝ちやすく、裏目なら負けやすい', () => {
    expect(new Set(RAID_APPROACHES.map((x) => x.best)).size).toBe(3);
    expect(new Set(RAID_APPROACHES.map((x) => x.worst)).size).toBe(3);
    const tactics = ['surround', 'fire', 'strike'] as const;
    for (const ap of RAID_APPROACHES) {
      expect(ap.best).not.toBe(ap.worst);
      const wins = tactics.map((_, i) => {
        let w = 0;
        for (let seed = 1; seed <= 300; seed++) {
          const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { relation: -50 })], { lastAssignments: { gather: 0, hunt: 4, craft: 0, scout: 0 } }, seed);
          s.pendingEvent!.raid = { approach: ap.id, sign: 0 };
          if (resolveEvent(s, i).state.stats.raidsRepelled > 0) w++;
        }
        return w;
      });
      const best = wins[tactics.indexOf(ap.best)]!;
      const worst = wins[tactics.indexOf(ap.worst)]!;
      expect(best).toBe(Math.max(...wins));
      expect(worst).toBe(Math.min(...wins));
      expect(best - worst).toBeGreaterThan(50);
    }
  });

  it('文に近づき方のようすが、選択肢に勝ち目が出る', () => {
    const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { relation: -50 })]);
    s.pendingEvent!.raid = { approach: 'sneak', sign: 0 };
    const v = getPendingEvent(s)!;
    expect(v.text).toContain('草むらがあちこちでゆれている');
    expect(v.choices[0]!.hint).toMatch(/勝ち目 \d+%/);
    // 前の版のセーブ（近づき方がない）でも、文に記号が残らない
    delete s.pendingEvent!.raid;
    expect(JSON.stringify(getPendingEvent(s))).not.toMatch(/[{]\w+[}]/);
    expect(resolveEvent(s, 0).state.pendingEvent).toBeNull();
  });

  it('差し出す・隠れるは食料が減る', () => {
    const s = pending('tribe_raid', 'wolf_fang', [neighbor('wolf_fang', { relation: -40 })], { food: 100 });
    const give = resolveEvent(s, 3);
    expect(give.state.food).toBeCloseTo(70, 9);
    expect(give.state.neighbors[0]!.relation).toBe(-30);
    const hide = resolveEvent(s, 4);
    expect(hide.state.food).toBeCloseTo(55, 9);
    expect(hide.state.neighbors[0]!.relation).toBe(-40);
  });
});

describe('交易', () => {
  const stocked = (relation: number, id: TribeId = 'river_folk', patch: Partial<GameState> = {}) =>
    withNeighbors([neighbor(id, { relation })], { food: 50, materials: { hide: 5, bone: 5, herb: 5 }, ...patch });
  const foods = (s: GameState, id: TribeId) => getTradeOffers(s, id).map((o) => o.get);

  it('比率 r = 1 + 仲 ÷ 200 で、3 つの申し出を返す（食料は四捨五入）', () => {
    // 川の民は毛皮を好む。仲 20 → r = 1.1
    const offers = getTradeOffers(stocked(20), 'river_folk');
    expect(offers.map((o) => [o.give, o.get])).toEqual([
      [{ type: 'material', id: 'hide', amount: 2 }, { type: 'food', amount: 13 }], // 12 × 1.1 = 13.2
      [{ type: 'material', id: 'bone', amount: 2 }, { type: 'food', amount: 8 }], // 7 × 1.1 = 7.7
      [{ type: 'food', amount: 15 }, { type: 'material', id: 'hide', amount: 2 }], // 2 × 1.1 = 2.2
    ]);
    expect(offers[0]!.label).toBe('毛皮 2 → 食料 13');
    expect(offers[2]!.label).toBe('食料 15 → 毛皮 2');
    // 仲 0 → r = 1、仲 100 → r = 1.5
    expect(foods(stocked(0), 'river_folk')).toEqual([{ type: 'food', amount: 12 }, { type: 'food', amount: 7 }, { type: 'material', id: 'hide', amount: 2 }]);
    expect(foods(stocked(100), 'river_folk')).toEqual([{ type: 'food', amount: 18 }, { type: 'food', amount: 11 }, { type: 'material', id: 'hide', amount: 3 }]);
    // 骨を好む石の一族は、好まない素材が毛皮になる
    const stone = getTradeOffers(stocked(0, 'stone_clan'), 'stone_clan');
    expect(stone[0]!.give).toEqual({ type: 'material', id: 'bone', amount: 2 });
    expect(stone[1]!.give).toEqual({ type: 'material', id: 'hide', amount: 2 });
    expect(stone[2]!.get).toEqual({ type: 'material', id: 'bone', amount: 2 });
  });

  it('薬草を好む部族の申し出 2 は、毛皮と骨のうち持ち数の多いほう（同じなら毛皮）', () => {
    const give = (hide: number, bone: number) =>
      getTradeOffers(stocked(10, 'shell_traders', { materials: { hide, bone, herb: 5 } }), 'shell_traders').map((o) => o.give);
    expect(give(3, 3)[0]).toEqual({ type: 'material', id: 'herb', amount: 2 });
    expect(give(3, 3)[1]).toEqual({ type: 'material', id: 'hide', amount: 2 });
    expect(give(3, 4)[1]).toEqual({ type: 'material', id: 'bone', amount: 2 });
    expect(give(4, 3)[1]).toEqual({ type: 'material', id: 'hide', amount: 2 });
  });

  it('会っていない部族とは交易できない', () => {
    const s = stocked(20);
    expect(getTradeOffers(s, 'wolf_fang')).toEqual([]);
    const r = trade(s, 'wolf_fang', 0);
    expect(r.state).toBe(s);
  });

  it('trade: 渡して受け取り、仲 +2、lastTradePeriod を今の季節にする', () => {
    const s = stocked(20, 'river_folk', { week: 30 });
    const r = trade(s, 'river_folk', 0);
    expect(r.state.materials.hide).toBe(3);
    expect(r.state.food).toBe(63);
    expect(r.state.neighbors[0]).toMatchObject({ relation: 22, lastTradePeriod: 2 }); // 30 ÷ 12 = 2
    expect(r.log[0]).toMatchObject({ tone: 'good' });
    expect(r.log[0]!.scene).toBeUndefined();
    expect(r.log[0]!.text).toContain('川の民');
    // 食料を渡して好む素材をもらう
    const buy = trade(s, 'river_folk', 2);
    expect(buy.state.food).toBe(35);
    expect(buy.state.materials.hide).toBe(7);
    // 入力は変わらない
    expect(s.neighbors[0]!.lastTradePeriod).toBe(-1);
    expect(s.food).toBe(50);
  });

  it('1 季節に 1 回だけ。季節が変われば、また交易できる', () => {
    const s = stocked(20, 'river_folk', { week: 11 });
    const first = trade(s, 'river_folk', 0).state;
    expect(getTradeOffers(first, 'river_folk').every((o) => !o.ok && o.reason === 'この季節はもう交易した')).toBe(true);
    const again = trade(first, 'river_folk', 1);
    expect(again.state).toBe(first);
    expect(again.log[0]!.text).toBe('この季節はもう交易した');
    const next = { ...first, week: 12 };
    expect(getTradeOffers(next, 'river_folk').every((o) => o.ok)).toBe(true);
    expect(trade(next, 'river_folk', 1).state.neighbors[0]!.lastTradePeriod).toBe(1);
  });

  it('仲が 0 未満だと交易できない', () => {
    const s = stocked(-1, 'wolf_fang');
    const offers = getTradeOffers(s, 'wolf_fang');
    expect(offers.every((o) => !o.ok && o.reason === '仲が悪くて交易できない')).toBe(true);
    const r = trade(s, 'wolf_fang', 0);
    expect(r.state).toBe(s);
    expect(r.log[0]!.text).toBe('仲が悪くて交易できない');
    expect(getTradeOffers(stocked(0, 'wolf_fang'), 'wolf_fang').every((o) => o.ok)).toBe(true);
  });

  it('素材や食料が足りないと、その申し出だけできない', () => {
    const s = stocked(20, 'river_folk', { food: 10, materials: { hide: 1, bone: 2, herb: 0 } });
    const offers = getTradeOffers(s, 'river_folk');
    expect(offers.map((o) => [o.ok, o.reason])).toEqual([
      [false, '毛皮が足りない'],
      [true, undefined],
      [false, '食料が足りない'],
    ]);
    expect(trade(s, 'river_folk', 0).state).toBe(s);
    expect(trade(s, 'river_folk', 2).state).toBe(s);
    expect(trade(s, 'river_folk', 1).state.materials.bone).toBe(0);
    expect(trade(s, 'river_folk', 9).state).toBe(s);
  });

  it('ゲームが終わっていたら交易できない', () => {
    const s = stocked(20, 'river_folk', { status: 'lost' });
    expect(trade(s, 'river_folk', 0).state).toBe(s);
  });
});

describe('表示データ', () => {
  it('relationLabel: 段階のしきい値', () => {
    const labels = [-100, -41, -40, -1, 0, 29, 30, 59, 60, 100].map(relationLabel);
    expect(labels).toEqual(['敵対', '敵対', '冷たい', '冷たい', 'ふつう', 'ふつう', '友好', '友好', '親友', '親友']);
  });

  it('getTribesView: 出会った順に、旗の色・気質・好む素材・強さ・仲のバー・交易の申し出を返す', () => {
    expect(getTribesView(base())).toEqual([]);
    const s = withNeighbors([neighbor('wolf_fang', { relation: -50 }), neighbor('river_folk', { relation: 50 })]);
    const v = getTribesView(s);
    expect(v.map((t) => t.id)).toEqual(['wolf_fang', 'river_folk']);
    expect(v[0]).toMatchObject({
      name: '狼の牙', temperamentLabel: '好戦的', likes: { id: 'hide', name: '毛皮' }, strength: 10,
      relation: -50, relationLabel: '敵対', color: '#b8452f', bar: { left: 25, width: 25 },
    });
    expect(v[1]).toMatchObject({ name: '川の民', temperamentLabel: '友好', relationLabel: '友好', bar: { left: 50, width: 25 } });
    expect(v[1]!.offers.length).toBe(3);
    // バー: 中央が 0
    const bar = (relation: number) => getTribesView(withNeighbors([neighbor('river_folk', { relation })]))[0]!.bar;
    expect(bar(0)).toEqual({ left: 50, width: 0 });
    expect(bar(100)).toEqual({ left: 50, width: 50 });
    expect(bar(-100)).toEqual({ left: 0, width: 50 });
  });

  it('部族のマスタは SPEC の表どおり', () => {
    expect(TRIBES.map((t) => [t.id, t.temperament, t.likes, t.strength, t.initialRelation, t.baseline])).toEqual([
      ['river_folk', 'friendly', 'hide', 6, 20, 20],
      ['stone_clan', 'wary', 'bone', 8, 0, 0],
      ['wolf_fang', 'warlike', 'hide', 10, -30, -30],
      ['shell_traders', 'merchant', 'herb', 5, 10, 10],
    ]);
    expect(new Set(TRIBES.map((t) => t.color)).size).toBe(4);
  });
});
