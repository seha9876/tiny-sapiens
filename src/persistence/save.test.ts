import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame, upgradeStateV1, type GameState } from '../core';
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

const fakeState = { schemaVersion: 6, week: 7, food: 12 } as unknown as GameState;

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
    expect(raw.version).toBe(6);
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
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 6, savedAt: 0, state: { schemaVersion: 1 } }));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify('hello'));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 99, savedAt: 0, state: fakeState }));
    expect(loadGame()).toBeNull();
  });

  it('古い version は migrations で変換する', () => {
    migrations[0] = (d) => ({ ...d, version: 6 });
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
    expect(s.schemaVersion).toBe(6);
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
    expect(s.schemaVersion).toBe(6);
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
    expect(s.schemaVersion).toBe(6);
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
    expect(s.schemaVersion).toBe(6);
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
    expect(playing.schemaVersion).toBe(6);
    expect(playing.victory).toBeNull();
    expect(playing.week).toBe(40);
    expect(playing.members).toEqual(v5.members);
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 5, savedAt: 0, state: { ...v5, status: 'won' } }));
    const won = loadGame()!;
    expect(won.status).toBe('won');
    expect(won.victory).toBe('agriculture');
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
