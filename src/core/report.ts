// 結果画面用の表示データ（部族のあゆみのグラフ・共有文）。純粋関数だけ。
import { getCalendar } from './calendar';
import { getDifficultyDef } from './difficulty';
import { getVictoryInfo } from './inventions';
import { getOriginDef } from './origins';
import { getScenarioView } from './scenarios';
import { computeScore } from './score';
import type { GameState, HistoryPoint } from './types';

export type HistoryKey = 'population' | 'food';

export interface ChartPoint {
  x: number;
  y: number;
}

export interface HistoryChartData {
  points: ChartPoint[];
  /** SVG の path の d。点がなければ空文字 */
  path: string;
  /** 最大値（点がなければ 0） */
  max: number;
  /** 最大値の点の位置（同じ値が並ぶときは最初の点） */
  maxPoint: ChartPoint | null;
  /** 最後の値（点がなければ 0） */
  last: number;
  /** 冬の期間の帯 */
  winters: { x: number; width: number }[];
}

/** 記録は数週ごとなので、今の状態がまだ入っていなければ最後に足して返す */
export function historyWithNow(state: Pick<GameState, 'history' | 'week' | 'members' | 'food'>): HistoryPoint[] {
  const last = state.history[state.history.length - 1];
  if (last && last.week >= state.week) return state.history;
  return [...state.history, { week: state.week, population: state.members.length, food: Math.round(state.food) }];
}

const round = (v: number) => Math.round(v * 100) / 100;

/** 横は週、縦は 0 から最大値まで（上が最大値）。点が 1 つなら中央に置く */
export function buildHistoryChart(
  history: readonly HistoryPoint[],
  width: number,
  height: number,
  key: HistoryKey,
): HistoryChartData {
  const first = history[0];
  const end = history[history.length - 1];
  if (!first || !end) return { points: [], path: '', max: 0, maxPoint: null, last: 0, winters: [] };
  const span = end.week - first.week;
  const toX = (week: number) => (span > 0 ? round(((week - first.week) / span) * width) : width / 2);
  const max = Math.max(0, ...history.map((h) => h[key]));
  const points = history.map((h) => ({
    x: toX(h.week),
    y: max > 0 ? round(height - (Math.max(0, h[key]) / max) * height) : height,
  }));
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

  const winters: { x: number; width: number }[] = [];
  let start: number | null = null;
  for (let week = first.week; week <= end.week; week++) {
    const winter = week < end.week && getCalendar(week).season === 'winter';
    if (winter && start === null) start = week;
    if (!winter && start !== null) {
      winters.push({ x: toX(start), width: round(toX(week) - toX(start)) });
      start = null;
    }
  }

  return {
    points,
    path,
    max,
    maxPoint: points[history.findIndex((h) => h[key] === max)] ?? null,
    last: end[key],
    winters,
  };
}

/** 結果を人に伝える短い文。URL は UI 側で足す。個人情報は入れない */
export function buildShareText(state: GameState): string {
  const sc = getScenarioView(state);
  if (sc) {
    const stars = '★'.repeat(sc.stars) + '☆'.repeat(3 - sc.stars);
    const weeks = state.week - state.scenario!.from;
    return `tiny sapiens シナリオ「${sc.name}」\n${stars} ${state.status === 'won' ? `${sc.goalText}（${weeks} 週・亡くなったのは ${state.stats.deaths} 人）` : 'とどかなかった…'}`;
  }
  const origin = getOriginDef(state.origin).name;
  const head = state.daily
    ? `tiny sapiens 今日の部族 ${state.daily}`
    : `tiny sapiens（${getDifficultyDef(state.difficulty).name}・${origin}${state.trials.length > 0 ? `・試練${state.trials.length}` : ''}）`;
  const parts = [`${state.week}週`];
  let lead: string;
  if (state.status === 'won') {
    lead = `🎉 ${getVictoryInfo(state.victory ?? 'agriculture').title}`;
    parts.push(`人口${state.members.length}`);
  } else if (state.epilogueFrom !== undefined) {
    // 勝ったあとの物語は、得点ではなく、続いた年を伝える
    const text = `🔥 ${getCalendar(state.week).year} 年の物語（${getVictoryInfo(state.victory ?? 'agriculture').title}）`;
    return `${head}\n${text} ${state.week}週 / 最大人口${state.stats.peakPopulation}${state.legendsSlain.length > 0 ? ` / 伝説${state.legendsSlain.length}` : ''}`;
  } else {
    lead = '🔥 部族の火は消えた…';
    parts.push(`最大人口${state.stats.peakPopulation}`);
  }
  if (state.legendsSlain.length > 0) parts.push(`伝説${state.legendsSlain.length}`);
  parts.push(`${computeScore(state).total}点`);
  return `${head}\n${lead} ${parts.join(' / ')}`;
}
