// おまかせ割り振りと、まとめて進める処理（SPEC §20）。どちらも純粋関数。
import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { clampAssignments, computeCraft, computeScout, headcount, type ClampedAssignments } from './commands';
import { isAwaitingChoice } from './events';
import { computeConsumption, computeProduction, forecastFood } from './food';
import { fmt } from './format';
import { huntSuccessChance, previewHunt } from './hunting';
import { canResearch } from './inventions';
import { INVENTIONS } from '../data/inventions';
import { isHuntingLegend } from './legends';
import { getUnnamedAssignable } from './population';
import { advanceTurn } from './turn';
import type { Assignments, GameState, LogEntry } from './types';

/**
 * おまかせの割り振り（ネームド以外の人数）。疲れた者を休ませ、たくわえに余裕があれば道具づくり、
 * 土地がやせていれば偵察に 1 人、残りは食料の見込みと危険をくらべて採集と狩猟に分ける。
 */
export function suggestAssignments(state: GameState): ClampedAssignments {
  const able = getUnnamedAssignable(state);
  let n = able.filter((m) => m.health >= BALANCE.health.tired).length;
  const season = getCalendar(state.week).season;
  const { weeksPerSeason, seasonsPerYear } = BALANCE.calendar;
  const year = weeksPerSeason * seasonsPerYear;
  const weeksToSpring = year - (state.week % year);
  const stockGoal = season === 'winter'
    ? computeConsumption(state) * weeksToSpring * 0.6
    : computeConsumption(state) * 1.5 * weeksPerSeason * (weeksToSpring <= weeksPerSeason * 2 ? 1 : 0.4);
  const a = { gather: 0, hunt: 0, craft: 0, scout: 0 };
  if (n > 0 && state.food > stockGoal * 0.6) {
    a.craft = Math.min(n >= 5 ? 2 : 1, n);
    n -= a.craft;
  }
  if (n >= 4 && state.region.abundance < 0.65 && state.migrationOptions.length === 0) {
    a.scout = 1;
    n -= 1;
  }
  if (isHuntingLegend(state)) {
    // 伝説の獣を追っている週は、食料が心配なければ半分を狩りに出す
    a.hunt = state.food > computeConsumption(state) * 3 ? Math.ceil(n / 2) : 0;
    a.gather = n - a.hunt;
    return clampAssignments(state, a);
  }
  let best = -Infinity;
  const total = n;
  for (let k = 0; k <= total; k++) {
    const h = previewHunt(state, { hunt: k });
    const score = forecastFood(state, { ...a, gather: total - k, hunt: k }).production - k * (h.injury * 8 + h.fatal * 60);
    if (score > best + 1e-9) {
      best = score;
      a.hunt = k;
      a.gather = total - k;
    }
  }
  return clampAssignments(state, a);
}

export interface FastForwardResult {
  state: GameState;
  log: LogEntry[];
  weeks: number;
}

/**
 * 同じ割り振りで最大 max 週まで続けて進める。気をつけることが起きたら、その週で止まる:
 * 選択待ち・加護の候補・季節の変わり目・悪いできごと（ケガ・死亡・飢え）・移住先の発見・伝説の獣の出入り・
 * 願いの達成・新しく発明できるようになった・食料が次の週にも足りない・ゲームの終わり。
 */
export function advanceWeeks(state: GameState, assignments: Assignments, max: number = BALANCE.fastForward.weeks): FastForwardResult {
  let s = state;
  const log: LogEntry[] = [];
  let weeks = 0;
  const readyCount = (x: GameState) => INVENTIONS.filter((i) => canResearch(x, i.id).ok).length;
  while (weeks < max && s.status === 'playing' && !isAwaitingChoice(s)) {
    const before = s;
    const r = advanceTurn(s, assignments);
    if (r.state === s) break;
    s = r.state;
    weeks += 1;
    const cal = getCalendar(before.week);
    log.push({ tone: 'info', text: `― ${cal.seasonName} ${cal.weekOfSeason}週 ―`, heading: true }, ...r.log);
    if (
      s.status !== 'playing' ||
      isAwaitingChoice(s) ||
      s.blessingOffer.length > 0 ||
      getCalendar(s.week).season !== cal.season ||
      s.stats.deaths > before.stats.deaths ||
      s.members.some((m) => m.injured && !before.members.find((x) => x.id === m.id)?.injured) ||
      r.log.some((e) => e.scene === 'hunger' || e.scene === 'event' || e.scene === 'quest') ||
      (s.migrationOptions.length > 0) !== (before.migrationOptions.length > 0) ||
      s.legend?.id !== before.legend?.id ||
      readyCount(s) > readyCount(before) ||
      s.food + forecastFood(s, assignments).net < 0
    ) break;
  }
  return { state: s, log, weeks };
}

export interface WorkPreview {
  gather: string;
  hunt: string;
  craft: string;
  scout: string;
}

/** 割り振りの行に出す、今週の見込みの短い文。誰も就いていなければ空文字 */
export function previewWork(state: GameState, assignments: Assignments): WorkPreview {
  const a = clampAssignments(state, assignments);
  const p = computeProduction(state, a, huntSuccessChance(state, a));
  const craft = computeCraft(state, a);
  const scout = computeScout(state, a);
  return {
    gather: headcount(state, a, 'gather') > 0 ? `食料 +${fmt(p.gather)}` : '',
    hunt: headcount(state, a, 'hunt') > 0 && !isHuntingLegend(state) ? `食料 +${fmt(p.hunt)}` : '',
    craft: headcount(state, a, 'craft') > 0 ? `道具 +${fmt(craft.tools)}・知恵 +${fmt(craft.wisdom)}` : '',
    scout: headcount(state, a, 'scout') > 0 && state.migrationOptions.length === 0 ? `+${fmt(scout)}` : '',
  };
}
