import { upgradeStateV1, upgradeStateV2, upgradeStateV3, upgradeStateV4, upgradeStateV5, upgradeStateV6, upgradeStateV7, upgradeStateV8, upgradeStateV9, type GameState } from '../core';

/** このゲームが localStorage に書くキーはすべてこの接頭辞で始める */
export const STORAGE_PREFIX = 'tiny-sapiens/';
export const SAVE_KEY = `${STORAGE_PREFIX}save/v1`;
/** シナリオと「今日の部族」のセーブ。ふだんの部族とは別に残す（SPEC §34） */
export const SIDE_SAVE_KEY = `${STORAGE_PREFIX}save/side`;
export type SaveSlot = 'main' | 'side';
const SLOT_KEYS: Record<SaveSlot, string> = { main: SAVE_KEY, side: SIDE_SAVE_KEY };
export const slotOf = (state: Pick<GameState, 'scenario' | 'daily'>): SaveSlot => (state.scenario || state.daily ? 'side' : 'main');
export const CURRENT_SAVE_VERSION = 10;

export interface SaveData {
  version: number;
  savedAt: number;
  state: GameState;
}

/**
 * セーブの version ごとの変換。migrations[n] は version n のデータを n+1 に変える。
 * v1 → v2: 土地の id・今週の獲物・移住先の候補を足す。
 * v2 → v3: 人口に応じた数のネームドを昇格させる。
 * v3 → v4: 選択待ちのイベント・フラグ・年代記（最初の 1 件）を足す。
 * v4 → v5: 素材（毛皮・骨・薬草）を 0 で足す。
 * v5 → v6: 勝ち方 victory を足す（勝っていれば農耕）。
 * v6 → v7: ネームドに性格を抽選して付ける（相棒・親・悲しみ・継承は空）。
 * v7 → v8: 近くの部族 neighbors を空で足す。
 * v8 → v9: 難易度（ふつう）・シード（0）・実績用の stats を足す。
 * v9 → v10: 起源（旅の民）・設備・加護・冬の種類・願い・伝説の獣・移り変わりの記録を足す。
 */
export const migrations: Record<number, (data: SaveData) => SaveData> = {
  1: (d) => ({ ...d, version: 2, state: upgradeStateV1(d.state) as unknown as GameState }),
  2: (d) => ({ ...d, version: 3, state: upgradeStateV2(d.state) as unknown as GameState }),
  3: (d) => ({ ...d, version: 4, state: upgradeStateV3(d.state) as unknown as GameState }),
  4: (d) => ({ ...d, version: 5, state: upgradeStateV4(d.state) as unknown as GameState }),
  5: (d) => ({ ...d, version: 6, state: upgradeStateV5(d.state) as unknown as GameState }),
  6: (d) => ({ ...d, version: 7, state: upgradeStateV6(d.state) as unknown as GameState }),
  7: (d) => ({ ...d, version: 8, state: upgradeStateV7(d.state) as unknown as GameState }),
  8: (d) => ({ ...d, version: 9, state: upgradeStateV8(d.state) as unknown as GameState }),
  9: (d) => ({ ...d, version: 10, state: upgradeStateV9(d.state) }),
};

function getStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function upgrade(raw: unknown): SaveData | null {
  if (!isRecord(raw) || typeof raw.version !== 'number') return null;
  let data = raw as unknown as SaveData;
  while (data.version < CURRENT_SAVE_VERSION) {
    const step = migrations[data.version];
    if (!step) return null;
    data = step(data);
  }
  if (data.version !== CURRENT_SAVE_VERSION) return null;
  if (!isRecord(data.state) || data.state.schemaVersion !== CURRENT_SAVE_VERSION) return null;
  return data;
}

/** セーブデータの形（JSON を読んだもの）を確かめ、今の版に直した state を返す。使えなければ null */
export function parseSave(raw: unknown): GameState | null {
  try {
    const s = upgrade(raw)?.state;
    if (!s || !Array.isArray(s.members) || !Array.isArray(s.chronicle) || !Array.isArray(s.inventions) || !isRecord(s.region) || !isRecord(s.stats)) return null;
    if (![s.week, s.food, s.tools, s.wisdom, s.rngState].every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
    return s;
  } catch {
    return null;
  }
}

export function loadGame(slot: SaveSlot = 'main'): GameState | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const text = storage.getItem(SLOT_KEYS[slot]);
    if (!text) return null;
    return upgrade(JSON.parse(text))?.state ?? null;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    const data: SaveData = { version: CURRENT_SAVE_VERSION, savedAt: Date.now(), state };
    storage.setItem(SLOT_KEYS[slotOf(state)], JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(slot: SaveSlot = 'main'): void {
  try {
    getStorage()?.removeItem(SLOT_KEYS[slot]);
  } catch {
    // 無視する
  }
}

/** このゲームが保存したデータ（STORAGE_PREFIX で始まるキー）をすべて消す。もう遊ばない人向け */
export function clearAllData(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
  } catch {
    // 無視する
  }
}

export function hasSave(): boolean {
  return loadGame() !== null;
}
