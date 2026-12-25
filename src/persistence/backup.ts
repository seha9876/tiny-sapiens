// バックアップ: このゲームのデータを 1 つの文字列（JSON）に書き出し、読み込む。
import { META_KEY } from './meta';
import { parseSave, SAVE_KEY, SIDE_SAVE_KEY } from './save';
import { SETTINGS_KEY } from './settings';

const APP = 'tiny-sapiens';
const FORMAT = 1;
/** 読み込むファイルの大きさの上限（文字数） */
export const MAX_BACKUP_LENGTH = 4_000_000;

const KEYS = { save: SAVE_KEY, side: SIDE_SAVE_KEY, meta: META_KEY, settings: SETTINGS_KEY } as const;
type Part = keyof typeof KEYS;
const PARTS = Object.keys(KEYS) as Part[];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** いまのデータを文字列にする。保存できない環境なら null */
export function exportBackup(now: number): string | null {
  try {
    const data: Partial<Record<Part, unknown>> = {};
    for (const p of PARTS) {
      const text = globalThis.localStorage.getItem(KEYS[p]);
      if (text) data[p] = JSON.parse(text);
    }
    return JSON.stringify({ app: APP, format: FORMAT, exportedAt: now, data });
  } catch {
    return null;
  }
}

export type ImportResult = { ok: true; hasSave: boolean } | { ok: false; reason: string };

/** 書き出した文字列を読み込み、いまのデータと置き換える。中身を確かめてから書くので、だめなら何も変わらない */
export function importBackup(text: string): ImportResult {
  const bad = { ok: false, reason: 'tiny sapiens のバックアップではないようです。' } as const;
  if (text.length > MAX_BACKUP_LENGTH) return bad;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return bad;
  }
  if (!isRecord(raw) || raw.app !== APP || !isRecord(raw.data)) return bad;
  if (raw.format !== FORMAT) return { ok: false, reason: '新しい版で作られたバックアップなので、読み込めません。' };
  const data = raw.data;
  if ([data.save, data.side].some((d) => d !== undefined && parseSave(d) === null)) return { ok: false, reason: 'セーブデータがこわれているので、読み込めません。' };
  if ((data.meta !== undefined && !isRecord(data.meta)) || (data.settings !== undefined && !isRecord(data.settings))) return bad;

  let before: (string | null)[] = [];
  try {
    const storage = globalThis.localStorage;
    before = PARTS.map((p) => storage.getItem(KEYS[p]));
    const put = (key: string, value: string | null) => (value === null ? storage.removeItem(key) : storage.setItem(key, value));
    try {
      for (const p of PARTS) put(KEYS[p], data[p] === undefined ? null : JSON.stringify(data[p]));
    } catch (e) {
      PARTS.forEach((p, i) => put(KEYS[p], before[i]!));
      throw e;
    }
  } catch {
    return { ok: false, reason: 'この端末に保存できませんでした。' };
  }
  return { ok: true, hasSave: data.save !== undefined };
}
