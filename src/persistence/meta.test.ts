import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { META_KEY, emptyMeta, loadMeta, recordBest, recordCodex, recordContest, recordDaily, recordRun, recordScenario, saveMeta, MAX_RUNS, unlockAchievements } from './meta';
import { clearAllData, saveGame } from './save';
import { newGame, toRunRecord } from '../core';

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
    expect(loadMeta()).toEqual({ version: 1, achievements: {}, best: {}, daily: {}, codex: {}, runs: [], scenarios: {}, contests: {} });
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
    expect(loadMeta()).toEqual({ version: 1, achievements: { mammoth: 5 }, best: { easy: 10 }, daily: {}, codex: {}, runs: [], scenarios: {}, contests: {} });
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

  it('recordDaily: その日の最高点を更新して保存し、低い点は無視する', () => {
    const a = recordDaily(emptyMeta(), '2026-12-25', 100);
    expect(a.daily).toEqual({ '2026-12-25': 100 });
    expect(recordDaily(a, '2026-12-25', 80)).toBe(a);
    expect(recordDaily(a, '2026-12-25', 100)).toBe(a);
    const b = recordDaily(a, '2026-12-25', 150);
    expect(b.daily).toEqual({ '2026-12-25': 150 });
    expect(loadMeta().daily).toEqual({ '2026-12-25': 150 });
  });

  it('daily の壊れた日付・数でない値は捨てる', () => {
    storage.map.set(
      META_KEY,
      JSON.stringify({ version: 1, daily: { '2026-12-25': 10, '2026-1-1': 5, today: 3, '2026-12-24': 'x' } }),
    );
    expect(loadMeta().daily).toEqual({ '2026-12-25': 10 });
  });

  it('recordDaily: 新しい日付の 60 日ぶんだけ残す', () => {
    let meta = emptyMeta();
    for (let i = 0; i < 61; i++) {
      const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
      meta = recordDaily(meta, date, i);
    }
    expect(Object.keys(meta.daily)).toHaveLength(60);
    expect(meta.daily['2026-01-01']).toBeUndefined();
    expect(meta.daily['2026-03-02']).toBe(60);
  });

  it('recordCodex: 新しいものだけ足して保存し、知らない id は捨てる', () => {
    const a = recordCodex(emptyMeta(), { animal: ['deer', 'dragon'], winter: ['mild'] });
    expect(a.codex).toEqual({ animal: ['deer'], winter: ['mild'] });
    expect(recordCodex(a, { animal: ['deer'] })).toBe(a);
    expect(loadMeta().codex).toEqual(a.codex);
  });

  it('recordRun: 新しい記録だけを残し、壊れた記録は読み飛ばす', () => {
    let meta = emptyMeta();
    for (let i = 0; i < MAX_RUNS + 2; i++) meta = recordRun(meta, toRunRecord(newGame(1), i));
    expect(meta.runs).toHaveLength(MAX_RUNS);
    expect(meta.runs[0]!.at).toBe(2);
    expect(loadMeta().runs).toEqual(meta.runs);
    storage.map.set(META_KEY, JSON.stringify({ version: 1, runs: [{ at: 1 }, 'x', { ...meta.runs[0], origin: 'nope' }, meta.runs[0]] }));
    expect(loadMeta().runs).toEqual([meta.runs[0]]);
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

describe('シナリオの ★', () => {
  it('良くなったときだけ残し、知らない id やおかしな値は捨てる', () => {
    const a = recordScenario(emptyMeta(), 'horn_king', 2);
    expect(recordScenario(a, 'horn_king', 1)).toBe(a);
    expect(recordScenario(a, 'horn_king', 3).scenarios).toEqual({ horn_king: 3 });
  });
});

describe('わざくらべの記録（SPEC §37）', () => {
  beforeEach(() => vi.stubGlobal('localStorage', makeStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it('上回ったときだけ更新し、おかしな値は読まない', () => {
    const a = recordContest(emptyMeta(), 'knap', 8);
    expect(recordContest(a, 'knap', 8)).toBe(a);
    expect(recordContest(a, 'knap', 12).contests).toEqual({ knap: 12 });
    expect(loadMeta().contests).toEqual({ knap: 12 });
    localStorage.setItem(META_KEY, JSON.stringify({ version: 1, contests: { knap: 99, spear: 4, berry: 'x', other: 3 } }));
    expect(loadMeta().contests).toEqual({ spear: 4 });
  });
});
