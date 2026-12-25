// セーブとは別に残す記録（解除した実績・難易度ごとの最高点・図鑑・歴代の部族）。SPEC §12.3。
// キーは STORAGE_PREFIX で始まるので、「セーブデータを消す」で一緒に消える。
import { CONTEST_MAX, CONTESTS, type ContestId, getKeepsakeDef, CODEX_CATEGORIES, listAchievements, listOrigins, listScenarios, mergeCodex, type AchievementId, type Codex, type Difficulty, type RunRecord } from '../core';
import { STORAGE_PREFIX } from './save';

export const META_KEY = `${STORAGE_PREFIX}meta`;
export const META_VERSION = 1;

export interface Meta {
  version: 1;
  /** 解除した実績 → 解除した日時（ミリ秒） */
  achievements: Partial<Record<AchievementId, number>>;
  /** 難易度ごとの最高点 */
  best: Partial<Record<Difficulty, number>>;
  /** 「今日の部族」の日付（YYYY-MM-DD）→ その日の最高点 */
  daily: Record<string, number>;
  /** 図鑑で見つけたもの（SPEC §23） */
  codex: Codex;
  /** 歴代の部族。古い順に、新しい MAX_RUNS 件 */
  runs: RunRecord[];
  /** 次の部族に渡す形見（SPEC §31）。run は、それを残した物語の印 */
  keepsake?: { id: string; run: string };
  /** シナリオの id → 最高の ★（SPEC §34） */
  scenarios: Record<string, number>;
  /** わざくらべのわざ → 最高点（SPEC §37） */
  contests: Partial<Record<ContestId, number>>;
}

export const MAX_RUNS = 30;

const DIFFICULTY_IDS: Difficulty[] = ['easy', 'normal', 'hard'];

export function emptyMeta(): Meta {
  return { version: META_VERSION, achievements: {}, best: {}, daily: {}, codex: {}, runs: [], scenarios: {}, contests: {} };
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
  if (isRecord(raw.daily)) {
    for (const [date, v] of Object.entries(raw.daily)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && typeof v === 'number' && Number.isFinite(v)) meta.daily[date] = v;
    }
  }
  if (isRecord(raw.codex)) {
    const found: Codex = {};
    for (const c of CODEX_CATEGORIES) {
      const ids = raw.codex[c];
      if (Array.isArray(ids)) found[c] = ids.filter((x): x is string => typeof x === 'string');
    }
    // 知らない id は mergeCodex が捨てる
    meta.codex = mergeCodex({}, found);
  }
  if (Array.isArray(raw.runs)) meta.runs = raw.runs.filter(isRun).slice(-MAX_RUNS);
  if (isRecord(raw.scenarios)) {
    for (const { id } of listScenarios({})) {
      const n = raw.scenarios[id];
      if (n === 1 || n === 2 || n === 3) meta.scenarios[id] = n;
    }
  }
  if (isRecord(raw.contests)) {
    for (const { id } of CONTESTS) {
      const n = raw.contests[id];
      if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= CONTEST_MAX) meta.contests[id] = n;
    }
  }
  if (isRecord(raw.keepsake) && typeof raw.keepsake.id === 'string' && typeof raw.keepsake.run === 'string' && getKeepsakeDef(raw.keepsake.id)) {
    meta.keepsake = { id: raw.keepsake.id, run: raw.keepsake.run };
  }
  return meta;
}

function isRun(v: unknown): v is RunRecord {
  return (
    isRecord(v) &&
    (v.name === undefined || typeof v.name === 'string') &&
    (['at', 'trials', 'week', 'peak', 'legends', 'score'] as const).every((k) => typeof v[k] === 'number' && Number.isFinite(v[k])) &&
    (v.victory === null || v.victory === 'agriculture' || v.victory === 'pastoralism' || v.victory === 'village' || v.victory === 'alliance') &&
    DIFFICULTY_IDS.some((d) => d === v.difficulty) &&
    listOrigins({}).some((o) => o.id === v.origin)
  );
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

/** 「今日の部族」の、その日の最高点を更新する。残すのは新しい 60 日ぶん */
export function recordDaily(meta: Meta, date: string, score: number): Meta {
  const prev = meta.daily[date];
  if (prev !== undefined && prev >= score) return meta;
  const daily = Object.fromEntries(Object.entries({ ...meta.daily, [date]: score }).sort(([a], [b]) => b.localeCompare(a)).slice(0, 60));
  const next: Meta = { ...meta, daily };
  saveMeta(next);
  return next;
}

/** 図鑑に見つけたものを足す。新しいものがあったときだけ保存する */
export function recordCodex(meta: Meta, found: Codex): Meta {
  const codex = mergeCodex(meta.codex, found);
  if (codex === meta.codex) return meta;
  const next: Meta = { ...meta, codex };
  saveMeta(next);
  return next;
}

/** 終わったゲームを歴代の部族に足して保存する */
/** シナリオの ★ を残す（前より良いときだけ） */
export function recordScenario(meta: Meta, id: string, stars: number): Meta {
  if (stars <= (meta.scenarios[id] ?? 0)) return meta;
  const next: Meta = { ...meta, scenarios: { ...meta.scenarios, [id]: stars } };
  saveMeta(next);
  return next;
}

/** 次の部族に渡す形見を決める */
export function setKeepsake(meta: Meta, id: string, run: string): Meta {
  const next: Meta = { ...meta, keepsake: { id, run } };
  saveMeta(next);
  return next;
}

export function recordRun(meta: Meta, run: RunRecord): Meta {
  const next: Meta = { ...meta, runs: [...meta.runs, run].slice(-MAX_RUNS) };
  saveMeta(next);
  return next;
}

/** わざくらべの最高点を更新する */
export function recordContest(meta: Meta, id: ContestId, total: number): Meta {
  if (total <= (meta.contests[id] ?? -1)) return meta;
  const next: Meta = { ...meta, contests: { ...meta.contests, [id]: total } };
  saveMeta(next);
  return next;
}
