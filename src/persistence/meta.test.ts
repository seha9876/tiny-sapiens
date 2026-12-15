import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { META_KEY, emptyMeta, loadMeta, recordBest, saveMeta, unlockAchievements } from './meta';
import { clearAllData, saveGame } from './save';
import { newGame } from '../core';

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

describe('meta', () => {
  let storage: ReturnType<typeof makeStorage>;
  beforeEach(() => {
    storage = makeStorage();
    vi.stubGlobal('localStorage', storage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('何もなければ空の meta', () => {
    expect(loadMeta()).toEqual({ version: 1, achievements: {}, best: {} });
  });

  it('書いて読み込める（キーは tiny-sapiens/meta）', () => {
    const meta = { ...emptyMeta(), achievements: { mammoth: 1234 }, best: { hard: 2000 } };
    expect(saveMeta(meta)).toBe(true);
    expect(META_KEY).toBe('tiny-sapiens/meta');
    expect(JSON.parse(storage.map.get(META_KEY)!)).toEqual(meta);
    expect(loadMeta()).toEqual(meta);
  });

  it('壊れたデータ・知らない version は空として扱い、落ちない', () => {
    storage.map.set(META_KEY, '{not json');
    expect(loadMeta()).toEqual(emptyMeta());
    storage.map.set(META_KEY, JSON.stringify('hello'));
    expect(loadMeta()).toEqual(emptyMeta());
    storage.map.set(META_KEY, JSON.stringify({ version: 99, achievements: { mammoth: 1 } }));
    expect(loadMeta()).toEqual(emptyMeta());
    storage.map.set(META_KEY, JSON.stringify(null));
    expect(loadMeta()).toEqual(emptyMeta());
  });

  it('不正な中身（知らない実績・数でない値）は捨てる', () => {
    storage.map.set(
      META_KEY,
      JSON.stringify({ version: 1, achievements: { mammoth: 5, nope: 1, tiger: 'x' }, best: { easy: 10, normal: 'a', extra: 3 } }),
    );
    expect(loadMeta()).toEqual({ version: 1, achievements: { mammoth: 5 }, best: { easy: 10 } });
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
    expect(loadMeta()).toEqual(emptyMeta());
    expect(saveMeta(emptyMeta())).toBe(false);
    expect(() => unlockAchievements(emptyMeta(), ['mammoth'], 1)).not.toThrow();
    expect(() => recordBest(emptyMeta(), 'easy', 5)).not.toThrow();
  });

  it('unlockAchievements: 新しく解除したものだけ足し、日時を残す（解除済みは変えない）', () => {
    const first = unlockAchievements(emptyMeta(), ['mammoth', 'tiger'], 100);
    expect(first.added).toEqual(['mammoth', 'tiger']);
    expect(first.meta.achievements).toEqual({ mammoth: 100, tiger: 100 });
    expect(loadMeta().achievements).toEqual({ mammoth: 100, tiger: 100 });
    const second = unlockAchievements(first.meta, ['tiger', 'merge'], 200);
    expect(second.added).toEqual(['merge']);
    expect(second.meta.achievements).toEqual({ mammoth: 100, tiger: 100, merge: 200 });
    // 何も新しくなければ同じ meta を返す
    const same = unlockAchievements(second.meta, ['mammoth'], 300);
    expect(same.added).toEqual([]);
    expect(same.meta).toBe(second.meta);
  });

  it('recordBest: 難易度ごとに、上回ったときだけ更新する', () => {
    const a = recordBest(emptyMeta(), 'normal', 500);
    expect(a.isNewBest).toBe(true);
    expect(a.meta.best).toEqual({ normal: 500 });
    expect(recordBest(a.meta, 'normal', 400).isNewBest).toBe(false);
    expect(recordBest(a.meta, 'normal', 500).isNewBest).toBe(false);
    const b = recordBest(a.meta, 'hard', 100);
    expect(b.isNewBest).toBe(true);
    expect(b.meta.best).toEqual({ normal: 500, hard: 100 });
    expect(loadMeta().best).toEqual({ normal: 500, hard: 100 });
    expect(recordBest(b.meta, 'normal', 800).meta.best).toEqual({ normal: 800, hard: 100 });
  });

  it('「セーブデータを消す」（clearAllData）で meta も消える', () => {
    saveGame(newGame(1));
    saveMeta({ ...emptyMeta(), best: { easy: 9 } });
    storage.setItem('other/x', '1');
    clearAllData();
    expect(storage.map.has(META_KEY)).toBe(false);
    expect(loadMeta()).toEqual(emptyMeta());
    expect(storage.map.get('other/x')).toBe('1');
  });
});
