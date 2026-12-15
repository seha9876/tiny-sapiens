// セーブとは別に残す記録（解除した実績・難易度ごとの最高点）。SPEC §12.3。
// キーは STORAGE_PREFIX で始まるので、「セーブデータを消す」で一緒に消える。
import { listAchievements, type AchievementId, type Difficulty } from '../core';
import { STORAGE_PREFIX } from './save';

export const META_KEY = `${STORAGE_PREFIX}meta`;
export const META_VERSION = 1;

export interface Meta {
  version: 1;
  /** 解除した実績 → 解除した日時（ミリ秒） */
  achievements: Partial<Record<AchievementId, number>>;
  /** 難易度ごとの最高点 */
  best: Partial<Record<Difficulty, number>>;
}

const DIFFICULTY_IDS: Difficulty[] = ['easy', 'normal', 'hard'];

export function emptyMeta(): Meta {
  return { version: META_VERSION, achievements: {}, best: {} };
}

function getStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** 保存された値から、使えるものだけを取り出す（壊れていても落ちない） */
function sanitize(raw: unknown): Meta {
  const meta = emptyMeta();
  if (!isRecord(raw) || raw.version !== META_VERSION) return meta;
  if (isRecord(raw.achievements)) {
    for (const def of listAchievements()) {
      const at = raw.achievements[def.id];
      if (typeof at === 'number' && Number.isFinite(at)) meta.achievements[def.id] = at;
    }
  }
  if (isRecord(raw.best)) {
    for (const d of DIFFICULTY_IDS) {
      const v = raw.best[d];
      if (typeof v === 'number' && Number.isFinite(v)) meta.best[d] = v;
    }
  }
  return meta;
}

/** 読み込む。なければ・壊れていれば空の meta */
export function loadMeta(): Meta {
  const storage = getStorage();
  if (!storage) return emptyMeta();
  try {
    const text = storage.getItem(META_KEY);
    return text ? sanitize(JSON.parse(text)) : emptyMeta();
  } catch {
    return emptyMeta();
  }
}

export function saveMeta(meta: Meta): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(META_KEY, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}

/** まだ解除していない実績を meta に足して保存し、新しく解除したものを返す。now は解除の日時 */
export function unlockAchievements(meta: Meta, ids: readonly AchievementId[], now: number): { meta: Meta; added: AchievementId[] } {
  const added = ids.filter((id) => meta.achievements[id] === undefined);
  if (added.length === 0) return { meta, added };
  const next: Meta = { ...meta, achievements: { ...meta.achievements } };
  for (const id of added) next.achievements[id] = now;
  saveMeta(next);
  return { meta: next, added };
}

/** 最高点を更新する。上回ったときだけ保存して isNewBest を true にする */
export function recordBest(meta: Meta, difficulty: Difficulty, score: number): { meta: Meta; isNewBest: boolean } {
  const prev = meta.best[difficulty];
  if (prev !== undefined && prev >= score) return { meta, isNewBest: false };
  const next: Meta = { ...meta, best: { ...meta.best, [difficulty]: score } };
  saveMeta(next);
  return { meta: next, isNewBest: true };
}
