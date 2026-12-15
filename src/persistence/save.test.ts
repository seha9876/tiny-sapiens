import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame, type GameState } from '../core';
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

const fakeState = { schemaVersion: 2, week: 7, food: 12 } as unknown as GameState;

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
    expect(raw.version).toBe(2);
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
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 2, savedAt: 0, state: { schemaVersion: 1 } }));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify('hello'));
    expect(loadGame()).toBeNull();
    storage.map.set(SAVE_KEY, JSON.stringify({ version: 99, savedAt: 0, state: fakeState }));
    expect(loadGame()).toBeNull();
  });

  it('古い version は migrations で変換する', () => {
    migrations[0] = (d) => ({ ...d, version: 2 });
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
    expect(s.schemaVersion).toBe(2);
    expect(s.region.id).toBe('lakeside');
    expect(typeof s.prey).toBe('string');
    expect(s.migrationOptions).toEqual([]);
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
