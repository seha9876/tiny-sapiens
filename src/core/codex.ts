// 図鑑と歴代の部族（SPEC §23）。遊びをまたいで残す記録のうち、state から取り出す部分。純粋関数だけ。
import { ANIMALS } from '../data/animals';
import { BLESSINGS } from '../data/blessings';
import { EVENTS } from '../data/events';
import { LEGENDS } from '../data/legends';
import { REGIONS } from '../data/regions';
import { STRUCTURES } from '../data/structures';
import { TRIBES } from '../data/tribes';
import { WINTER_KINDS } from '../data/winterKinds';
import { getDifficultyDef } from './difficulty';
import { getVictoryInfo } from './inventions';
import { getOriginDef } from './origins';
import { computeScore } from './score';
import type { Difficulty, GameState, OriginId, VictoryId } from './types';

export const CODEX_CATEGORIES = ['animal', 'legend', 'region', 'tribe', 'blessing', 'structure', 'winter', 'story'] as const;
export type CodexCategory = (typeof CODEX_CATEGORIES)[number];
/** 分類ごとの、見つけたものの id */
export type Codex = Partial<Record<CodexCategory, string[]>>;

interface Entry {
  id: string;
  name: string;
  text: string;
  /** 部族の旗の色 */
  color?: string;
}

/** 名前の差し込みを、ふつうの言葉に置き換える */
const plain = (text: string) => text.split('{tribe}').join('よその部族').split('{hero}').join('仲間').split('{partner}').join('相棒').split('{sign}').join('').split('{keepsake}').join('形見').split('{legend}').join('伝説の獣');

const TABLE: Record<CodexCategory, { name: string; hint: string; entries: Entry[] }> = {
  animal: { name: '獲物', hint: 'しとめると載る', entries: ANIMALS.map((x) => ({ id: x.id, name: x.name, text: x.description })) },
  legend: { name: '伝説', hint: 'たおすと載る', entries: LEGENDS.map((x) => ({ id: x.id, name: x.name, text: `${x.description} 戦利品「${x.trophy}」` })) },
  region: { name: '土地', hint: 'くらすと載る', entries: REGIONS.map((x) => ({ id: x.id, name: x.name, text: x.description })) },
  tribe: { name: '部族', hint: '出会うと載る', entries: TRIBES.map((x) => ({ id: x.id, name: x.name, text: x.description, color: x.color })) },
  blessing: { name: '加護', hint: '授かると載る', entries: BLESSINGS.map((x) => ({ id: x.id, name: x.name, text: `${x.description} ${x.effect}` })) },
  structure: { name: '設備', hint: '築くと載る', entries: STRUCTURES.map((x) => ({ id: x.id, name: x.name, text: x.description })) },
  winter: { name: '冬', hint: '前ぶれを見ると載る', entries: WINTER_KINDS.map((x) => ({ id: x.id, name: x.name, text: x.effect })) },
  story: {
    name: 'できごと',
    hint: '出会うと載る',
    entries: EVENTS.filter((x) => x.choices).map((x) => ({ id: x.id, name: plain(x.title), text: plain(x.text ?? '') })),
  },
};

/** 今の state で見つけているもの */
export function collectCodex(state: GameState): Codex {
  return {
    animal: Object.entries(state.stats.kills).filter(([, n]) => (n ?? 0) > 0).map(([id]) => id),
    legend: [...state.legendsSlain],
    region: [state.region.id],
    tribe: state.neighbors.map((n) => n.id),
    blessing: [...state.blessings],
    structure: [...state.camp.structures],
    winter: state.winterKind ? [state.winterKind] : [],
    story: state.pendingEvent ? [state.pendingEvent.id] : [],
  };
}

/** found を足した図鑑を返す。新しいものがなければ同じ codex を返す */
export function mergeCodex(codex: Codex, found: Codex): Codex {
  let next = codex;
  for (const c of CODEX_CATEGORIES) {
    const known = new Set(TABLE[c].entries.map((e) => e.id));
    const have = codex[c] ?? [];
    const added = [...new Set(found[c] ?? [])].filter((id) => known.has(id) && !have.includes(id));
    if (added.length > 0) next = { ...next, [c]: [...have, ...added] };
  }
  return next;
}

/** before から after までに増えたものの名前。できごとは数が多いので含めない */
export function newCodexNames(before: Codex, after: Codex): string[] {
  return CODEX_CATEGORIES.filter((c) => c !== 'story').flatMap((c) =>
    TABLE[c].entries.filter((e) => after[c]?.includes(e.id) && !before[c]?.includes(e.id)).map((e) => e.name),
  );
}

export interface CodexView {
  found: number;
  total: number;
  /** 切り捨て。すべて見つけたときだけ 100 */
  percent: number;
  categories: {
    id: CodexCategory;
    name: string;
    hint: string;
    found: number;
    total: number;
    entries: (Entry & { found: boolean })[];
  }[];
}

export function getCodexView(codex: Codex): CodexView {
  const categories = CODEX_CATEGORIES.map((id) => {
    const t = TABLE[id];
    const entries = t.entries.map((e) => ({ ...e, found: (codex[id] ?? []).includes(e.id) }));
    return { id, name: t.name, hint: t.hint, entries, found: entries.filter((e) => e.found).length, total: entries.length };
  });
  const found = categories.reduce((n, c) => n + c.found, 0);
  const total = categories.reduce((n, c) => n + c.total, 0);
  return { found, total, percent: Math.floor((found / total) * 100), categories };
}

/** 終わったゲームひとつぶんの記録 */
export interface RunRecord {
  /** プレイヤーがつけた部族の名前 */
  name?: string;
  /** 終わった日時（ミリ秒） */
  at: number;
  victory: VictoryId | null;
  difficulty: Difficulty;
  origin: OriginId;
  trials: number;
  week: number;
  peak: number;
  legends: number;
  score: number;
}

export function toRunRecord(state: GameState, at: number): RunRecord {
  return {
    ...(state.tribeName ? { name: state.tribeName } : {}),
    at,
    victory: state.status === 'won' ? state.victory : null,
    difficulty: state.difficulty,
    origin: state.origin,
    trials: state.trials.length,
    week: state.week,
    peak: state.stats.peakPopulation,
    legends: state.legendsSlain.length,
    score: computeScore(state).total,
  };
}

export interface RunView extends RunRecord {
  title: string;
  detail: string;
}

export interface RunsView {
  /** 新しい順 */
  runs: RunView[];
  wins: number;
  best: number;
}

/** 歴代の部族の表示用データ。records は古い順 */
export function getRunsView(records: readonly RunRecord[]): RunsView {
  return {
    runs: [...records].reverse().map((r) => ({
      ...r,
      title: (r.name ? `${r.name}: ` : '') + (r.victory ? getVictoryInfo(r.victory).title : `${r.week}週で絶滅`),
      detail: [
        getDifficultyDef(r.difficulty).name,
        getOriginDef(r.origin).name,
        r.trials > 0 ? `試練${r.trials}` : '',
        `${r.week}週`,
        `最大${r.peak}人`,
        r.legends > 0 ? `伝説${r.legends}` : '',
      ].filter(Boolean).join('・'),
    })),
    wins: records.filter((r) => r.victory).length,
    best: records.reduce((m, r) => Math.max(m, r.score), 0),
  };
}
