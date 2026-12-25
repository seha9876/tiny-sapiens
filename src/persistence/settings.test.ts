import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, SETTINGS_KEY, loadSettings, saveSettings, type Settings } from './settings';
import { clearAllData } from './save';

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

describe('settings', () => {
  let storage: ReturnType<typeof makeStorage>;
  beforeEach(() => {
    storage = makeStorage();
    vi.stubGlobal('localStorage', storage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('何もなければ既定値', () => {
    expect(loadSettings()).toEqual({ version: 1, sound: true, ambience: false, haptics: true, volume: 0.6, speed: 'normal', seenHelp: false });
  });

  it('書いて読み込める（キーは tiny-sapiens/settings）', () => {
    const s: Settings = { version: 1, sound: false, ambience: true, haptics: true, volume: 0, speed: 'off', seenHelp: true };
    expect(saveSettings(s)).toBe(true);
    expect(SETTINGS_KEY).toBe('tiny-sapiens/settings');
    expect(loadSettings()).toEqual(s);
  });

  it('壊れたデータ・知らない version は既定値', () => {
    for (const text of ['{not json', '"hello"', 'null', '[]', JSON.stringify({ version: 99, sound: false })]) {
      storage.map.set(SETTINGS_KEY, text);
      expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    }
  });

  it('壊れた・欠けた項目だけ既定値にする', () => {
    storage.map.set(SETTINGS_KEY, JSON.stringify({ version: 1, sound: false, volume: 3, speed: 'turbo' }));
    expect(loadSettings()).toEqual({ ...DEFAULT_SETTINGS, sound: false });
    storage.map.set(SETTINGS_KEY, JSON.stringify({ version: 1, sound: 'yes', volume: 1, speed: 'fast', seenHelp: 1 }));
    expect(loadSettings()).toEqual({ ...DEFAULT_SETTINGS, volume: 1, speed: 'fast' });
  });

  it('localStorage が使えなくても落ちない', () => {
    const deny = () => {
      throw new Error('denied');
    };
    vi.stubGlobal('localStorage', { getItem: deny, setItem: deny });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(saveSettings(DEFAULT_SETTINGS)).toBe(false);
  });

  it('返り値を書き換えても既定値は変わらない', () => {
    loadSettings().sound = false;
    expect(DEFAULT_SETTINGS.sound).toBe(true);
  });

  it('「セーブデータを消す」（clearAllData）で設定も消える', () => {
    saveSettings({ ...DEFAULT_SETTINGS, seenHelp: true });
    clearAllData();
    expect(storage.map.has(SETTINGS_KEY)).toBe(false);
  });
});
