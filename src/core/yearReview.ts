// 一年のふり返り（SPEC §15）。年代記と記録から、終わったばかりの年をまとめる。純粋関数だけ。
import { BALANCE } from '../data/balance';
import type { ChronicleKind, GameState } from './types';

const YEAR = BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear;
/** 思い出に選ぶ種類（先のものほど優先。1 種類から 1 件） */
const KINDS: ChronicleKind[] = ['legend', 'tribe', 'migration', 'named', 'invention', 'quest', 'camp', 'hunt'];
const MAX_MEMORIES = 3;

export interface YearReview {
  /** 何年目をふり返っているか */
  year: number;
  births: number;
  deaths: number;
  inventions: number;
  populationFrom: number;
  populationTo: number;
  /** その年の思い出（古い順） */
  memories: string[];
}

/** 終わったばかりの年のふり返り。まだ 1 年たっていなければ null */
export function getYearReview(state: Pick<GameState, 'week' | 'chronicle' | 'history' | 'members'>): YearReview | null {
  const year = Math.floor(state.week / YEAR);
  if (year < 1) return null;
  const from = (year - 1) * YEAR;
  const entries = state.chronicle.filter((e) => e.week >= from && e.week < from + YEAR);
  const count = (kind: ChronicleKind) => entries.filter((e) => e.kind === kind).length;
  const memories = KINDS.flatMap((k) => entries.filter((e) => e.kind === k).slice(-1)).slice(0, MAX_MEMORIES);
  const start = [...state.history].reverse().find((h) => h.week <= from) ?? state.history[0];
  return {
    year,
    births: count('birth'),
    deaths: count('death'),
    inventions: count('invention'),
    populationFrom: start?.population ?? state.members.length,
    populationTo: state.members.length,
    memories: memories.sort((a, b) => a.week - b.week).map((e) => e.text),
  };
}
