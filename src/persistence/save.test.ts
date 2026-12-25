import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { advanceTurn, newGame, upgradeStateV1, upgradeStateV6, upgradeStateV7, upgradeStateV8, type GameState } from '../core';
import { TRAITS } from '../data/traits';
import { SAVE_KEY, clearAllData, clearSave, hasSave, loadGame, migrations, saveGame } from './save';

function makeStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
  };
}

const fakeState = { schemaVersion: 10, week: 7, food: 12 } as unknown as GameState;

describe('save', () => {
  let storage: ReturnType<typeof makeStorage>;

  beforeEach(() => {
    storage = makeStorage();
    vi.stubGlobal('localStorage', storage);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete migrations[0];
  });

  it('保存して読み込める', () => {
    expect(hasSave()).toBe(false);
    expect(saveGame(fakeState)).toBe(true);
    expect(hasSave()).toBe(true);
    expect(loadGame()).toEqual(fakeState);
    const raw = JSON.parse(storage.map.get(SAVE_KEY)!);
    expect(raw.version).toBe(10);
    expect(typeof raw.savedAt).toBe('number');
  });

  it('clearAllData でこのゲームのデータだけが消える', () => {
    saveGame(fakeState);
    storage.setItem('tiny-sapiens/settings', '{}');
    storage.setItem('other-game/save', 'keep');
    clearAllData();
    expect(hasSave()).toBe(false);
    expect(storage.map.has('tiny-sapiens/settings')).toBe(false);
    expect(storage.map.get('other-game/save')).toBe('keep');
  });

  it('clearSave で消える', () => {
    saveGame(fakeState);
    clearSave();
    expect(loadGame()).toBeNull();
  });

  it('壊れたデータは null', () => {
    storage.map.set(SAVE_KEY, '{not json');
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 10, savedAt: 0, state: { schemaVersion: 1 } }));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify('hello'));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 99, savedAt: 0, state: fakeState }));
    expect(loadGame()).toBeNull();
  });

  it('古い version は migrations で変換する', () => {
    migrations[0] = (d) => ({ ...d, version: 10 });
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 0, savedAt: 0, state: fakeState }));
    expect(loadGame()).toEqual(fakeState);
  });

  it('v1 のセーブは土地・獲物・移住先の候補を足して読み込める', () => {
    const v1 = { ...newGame(5), schemaVersion: 1 } as Record<string, unknown>;
    delete v1.prey;
    delete v1.migrationOptions;
    v1.region = { name: '湖のほとり', abundance: 0.9, maxAbundance: 1 };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 1, savedAt: 0, state: v1 }));
    const s = loadGame()!;
    // v1 → v2 → v3 → v4 → v5 と順に変換される
    expect(s.schemaVersion).toBe(10);
    expect(s.region.id).toBe('lakeside');
    expect(typeof s.prey).toBe('string');
    expect(s.migrationOptions).toEqual([]);
    expect(s.members.filter((m) => m.named).length).toBe(2);
  });

  it('v2 のセーブは人口に応じた数のネームドを足して読み込める', () => {
    const v2 = upgradeStateV1({ ...newGame(5), schemaVersion: 1, region: { name: '湖のほとり', abundance: 0.9, maxAbundance: 1 } });
    const old = structuredClone(v2) as unknown as GameState;
    for (const m of old.members) delete m.named;
    old.members.push(...old.members.slice(0, 3).map((m, i) => ({ ...m, id: 100 + i, name: `たし${i}` })));
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 2, savedAt: 0, state: { ...old, schemaVersion: 2 } }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    // 人口 9 → 目標 3 人
    expect(s.members.length).toBe(9);
    expect(s.members.filter((m) => m.named).length).toBe(3);
    for (const m of s.members.filter((x) => x.named)) {
      expect(m.named!.job).toBe(m.named!.specialty);
      expect(m.named!.skills[m.named!.specialty]).toBe(4);
    }
    expect(s.members.length).toBe(old.members.length);
  });

  it('v3 のセーブは選択待ちなし・フラグなし・年代記の最初の 1 件を足して読み込める', () => {
    const { pendingEvent: _p, flags: _f, chronicle: _c, ...rest } = newGame(7);
    const v3 = { ...rest, schemaVersion: 3, week: 20 };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 3, savedAt: 0, state: v3 }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    expect(s.pendingEvent).toBeNull();
    expect(s.flags).toEqual([]);
    expect(s.chronicle).toEqual([{ week: 20, kind: 'founding', text: 'ここから記録がはじまる。' }]);
    expect(s.members).toEqual(v3.members);
    expect(s.week).toBe(20);
  });

  it('v4 のセーブは素材を 0 で足して読み込める', () => {
    const { materials: _m, ...rest } = newGame(7);
    const v4 = { ...rest, schemaVersion: 4, week: 30, food: 21 };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 4, savedAt: 0, state: v4 }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    expect(s.materials).toEqual({ hide: 0, bone: 0, herb: 0 });
    expect(s.week).toBe(30);
    expect(s.food).toBe(21);
    expect(s.members).toEqual(v4.members);
    expect(s.chronicle).toEqual(v4.chronicle);
  });

  it('v5 のセーブは勝ち方 victory を足して読み込める（勝っていれば農耕）', () => {
    const { victory: _v, ...rest } = newGame(7);
    const v5 = { ...rest, schemaVersion: 5, week: 40 };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 5, savedAt: 0, state: v5 }));
    const playing = loadGame()!;
    expect(playing.schemaVersion).toBe(10);
    expect(playing.victory).toBeNull();
    expect(playing.week).toBe(40);
    expect(playing.members.map((m) => [m.id, m.name])).toEqual(v5.members.map((m) => [m.id, m.name]));
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 5, savedAt: 0, state: { ...v5, status: 'won' } }));
    const won = loadGame()!;
    expect(won.status).toBe('won');
    expect(won.victory).toBe('agriculture');
  });

  it('v6 のセーブは、ネームドに性格を付け、相棒・親・悲しみなしで読み込める', () => {
    const cur = newGame(7);
    const members = cur.members.map((m) => {
      if (!m.named) return m;
      const { trait: _t, together: _g, ...named } = m.named;
      return { ...m, named };
    });
    const v6 = { ...cur, members, schemaVersion: 6, week: 33 };
    expect(v6.members.filter((m) => m.named).length).toBe(2);
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 6, savedAt: 0, state: v6 }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    expect(s.week).toBe(33);
    const named = s.members.filter((m) => m.named);
    expect(named.length).toBe(2);
    for (const m of named) {
      expect(TRAITS.some((t) => t.id === m.named!.trait)).toBe(true);
      expect(m.named!.together).toEqual({});
      expect(m.named!.partnerId).toBeUndefined();
      expect(m.named!.skills).toEqual(cur.members.find((x) => x.id === m.id)!.named!.skills);
    }
    for (const m of s.members) {
      expect(m.parentIds).toBeUndefined();
      expect(m.griefWeeks).toBeUndefined();
      expect(m.heir).toBeUndefined();
    }
    // 直接変換しても同じ（元の状態は変えない）
    const direct = upgradeStateV6(v6);
    expect(direct.schemaVersion).toBe(7);
    expect(s.neighbors).toEqual([]);
    expect(v6.schemaVersion).toBe(6);
    expect(advanceTurn(s, { gather: 2, hunt: 0, craft: 0, scout: 0 }).state.week).toBe(34);
  });

  it('v7 のセーブは、近くの部族なし（neighbors: []）で読み込める', () => {
    const { neighbors: _n, ...rest } = newGame(7);
    const v7 = { ...rest, schemaVersion: 7, week: 50, food: 44 };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 7, savedAt: 0, state: v7 }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    expect(s.neighbors).toEqual([]);
    expect(s.week).toBe(50);
    expect(s.food).toBe(44);
    expect(s.members).toEqual(v7.members);
    expect(s.chronicle).toEqual(v7.chronicle);
    // 直接変換しても同じ（元の状態は変えない）
    expect(upgradeStateV7(v7).neighbors).toEqual([]);
    expect(v7.schemaVersion).toBe(7);
    expect(advanceTurn(s, { gather: 2, hunt: 0, craft: 0, scout: 0 }).state.week).toBe(51);
  });

  it('v8 のセーブは、難易度ふつう・シード 0・実績用の stats で読み込める（kills は生きているネームドの戦績から）', () => {
    const cur = newGame(7);
    const named = cur.members.find((m) => m.named)!;
    named.named!.record.kills = { rabbit: 3, mammoth: 1 };
    const { difficulty: _d, seed: _s, ...rest } = cur;
    const v8 = { ...rest, schemaVersion: 8, week: 60, stats: { births: 2, deaths: 1, peakPopulation: 9 } };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 8, savedAt: 0, state: v8 }));
    const s = loadGame()!;
    expect(s.schemaVersion).toBe(10);
    expect(s.difficulty).toBe('normal');
    expect(s.seed).toBe(0);
    expect(s.week).toBe(60);
    expect(s.stats).toEqual({
      births: 2, deaths: 1, peakPopulation: 9,
      kills: { rabbit: 3, mammoth: 1 },
      maxSkillLevel: 0, partnerships: 0, inheritances: 0, perfectWinters: 0, merges: 0, raidsRepelled: 0,
      structuresBuilt: 0, questsDone: 0, harshWinters: 0,
    });
    expect(s.members).toEqual(v8.members);
    // 直接変換しても同じ（元の状態は変えない）
    expect(upgradeStateV8(v8).stats.kills).toEqual({ rabbit: 3, mammoth: 1 });
    expect(v8.schemaVersion).toBe(8);
    expect(advanceTurn(s, { gather: 2, hunt: 0, craft: 0, scout: 0 }).state.week).toBe(61);
  });

  it('v9 のセーブは、旅の民・設備も加護もなし・いつもの冬で読み込める', () => {
    const { origin: _o, daily: _d, camp: _c, blessings: _b, blessingOffer: _bo, winterKind: _w, quest: _q, legend: _l, legendsSlain: _ls, nextLegendWeek: _n, huntTarget: _h, history: _hi, ...rest } = newGame(7);
    const { structuresBuilt: _sb, questsDone: _qd, harshWinters: _hw, ...stats } = rest.stats;
    const v9 = { ...rest, schemaVersion: 9, week: 40, stats };
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 9, savedAt: 0, state: v9 }));
    const s = loadGame()!;
    expect(s).toMatchObject({
      schemaVersion: 10, origin: 'wanderers', daily: null, camp: { structures: [], builtWeek: -1 }, blessings: [], blessingOffer: [],
      winterKind: 'normal', quest: null, legend: null, legendsSlain: [], huntTarget: 'prey',
    });
    expect(s.stats.questsDone).toBe(0);
    expect(s.members).toEqual(v9.members);
    expect(advanceTurn(s, { gather: 2, hunt: 0, craft: 0, scout: 0 }).state.week).toBe(41);
  });

  it('localStorage が使えなくても落ちない', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    });
    expect(saveGame(fakeState)).toBe(false);
    expect(loadGame()).toBeNull();
    expect(() => clearSave()).not.toThrow();
  });
});
