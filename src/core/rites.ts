// 季節の行事（SPEC §26）。食料を使って、しばらく続く力を得る。
import { BALANCE } from '../data/balance';
import { RITES } from '../data/rites';
import { computeConsumption } from './food';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import { addQuestProgress } from './quests';
import type { GameState, LogEntry, RiteDef, TurnResult } from './types';

/** 季節の通し番号 */
const period = (week: number) => Math.floor(week / BALANCE.calendar.weeksPerSeason);

export function riteCost(state: Pick<GameState, 'members'>): number {
  return Math.ceil(BALANCE.rite.base + BALANCE.rite.perMember * state.members.length);
}

/** いま続いている行事 */
export function activeRite(state: Pick<GameState, 'rite' | 'week'>): RiteDef | undefined {
  const r = state.rite;
  return r && state.week < r.until ? RITES.find((d) => d.id === r.id) : undefined;
}

export interface RiteView {
  cost: number;
  /** 続いている行事と、あと何週か */
  active: { name: string; effect: string; weeksLeft: number } | null;
  /** 今の季節に開けるもの */
  options: { id: string; name: string; description: string; effect: string }[];
  weeks: number;
  /** 開くと、たくわえが心ぼそくなるときの注意 */
  warning: string | null;
  ok: boolean;
  reason?: string;
}

export function getRiteView(state: GameState): RiteView {
  const season = getCalendar(state.week).season;
  const cost = riteCost(state);
  const now = activeRite(state);
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : state.rite && period(state.rite.heldWeek) === period(state.week) ? 'この季節は、もう開いた'
    : state.week < BALANCE.rite.fromWeek ? `あと ${BALANCE.rite.fromWeek - state.week} 週で開ける`
    : state.food < cost ? `食料が ${cost} 必要`
    : undefined;
  const left = (state.food - cost) / Math.max(0.1, computeConsumption(state));
  return {
    cost,
    active: now ? { name: now.name, effect: now.effect, weeksLeft: state.rite!.until - state.week } : null,
    options: RITES.filter((d) => d.season === season).map(({ id, name, description, effect }) => ({ id, name, description, effect })),
    weeks: BALANCE.rite.weeks,
    warning: reason === undefined && left < BALANCE.rite.safeWeeks ? `開くと、食料はあと ${Math.floor(left)} 週ぶんになる` : null,
    ok: reason === undefined,
    reason,
  };
}

/** 行事を開く。前の季節の行事が続いていれば、新しいものに変わる */
export function holdRite(state: GameState, id: string): TurnResult {
  const view = getRiteView(state);
  const def = view.options.find((d) => d.id === id);
  if (!def || !view.ok) return { state, log: [] };
  const s = structuredClone(state);
  s.food -= view.cost;
  s.rite = { id, heldWeek: s.week, until: s.week + BALANCE.rite.weeks, count: (state.rite?.count ?? 0) + 1 };
  const log: LogEntry[] = [{ tone: 'good', text: `「${def.name}」を開いた！（食料 -${view.cost}）${def.description}（${BALANCE.rite.weeks} 週のあいだ、${def.effect}）` }];
  record(s, 'event', `「${def.name}」を開いた。`);
  addQuestProgress(s, 'rite', 1, log);
  return { state: s, log };
}
