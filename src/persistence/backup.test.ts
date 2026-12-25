import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame } from '../core';
import { exportBackup, importBackup } from './backup';
import { emptyMeta, loadMeta, META_KEY, saveMeta } from './meta';
import { loadGame, SAVE_KEY, saveGame } from './save';

let map: Map<string, string>;
let failOn: string | null;
beforeEach(() => {
  map = new Map();
  failOn = null;
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (k === failOn) {
        failOn = null;
        throw new Error('quota');
      }
      map.set(k, v);
    },
    removeItem: (k: string) => void map.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('バックアップ', () => {
  it('書き出して読み込むと、もとに戻る', () => {
    const s = newGame(7);
    saveGame(s);
    saveMeta({ ...emptyMeta(), best: { normal: 1234 } });
    const text = exportBackup(1)!;
    map.clear();
    expect(importBackup(text)).toEqual({ ok: true, hasSave: true });
    expect(loadGame()).toEqual(s);
    expect(loadMeta().best.normal).toBe(1234);
  });

  it('セーブのないバックアップを読み込むと、いまのセーブは消える', () => {
    const text = exportBackup(1)!;
    saveGame(newGame(1));
    expect(importBackup(text)).toEqual({ ok: true, hasSave: false });
    expect(loadGame()).toBeNull();
  });

  it('ちがうもの・こわれたものは読み込まず、いまのデータも変えない', () => {
    saveGame(newGame(1));
    const before = new Map(map);
    const wrap = (data: unknown, format = 1) => JSON.stringify({ app: 'tiny-sapiens', format, data });
    const broken = { version: 10, state: { ...newGame(1), members: 'x' } };
    for (const text of ['', 'abc', '[]', '{}', JSON.stringify({ app: 'other', format: 1, data: {} }), wrap({}, 2), wrap(null), wrap({ save: 1 }), wrap({ save: broken }), wrap({ meta: 'x' })]) {
      expect(importBackup(text).ok, text.slice(0, 60)).toBe(false);
    }
    expect(map).toEqual(before);
  });

  it('途中で書けなくなったら、もとに戻す', () => {
    saveGame(newGame(1));
    const text = exportBackup(1)!.replace('"data":{', '"data":{"meta":{"version":1},');
    saveGame(newGame(2));
    const before = map.get(SAVE_KEY);
    failOn = META_KEY;
    expect(importBackup(text).ok).toBe(false);
    expect(map.get(SAVE_KEY)).toBe(before);
  });
});
