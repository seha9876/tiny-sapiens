// 冬の見通し（SPEC §2.1）。秋の終わりと冬のあいだ、冬越しに必要な食料の目安を出す。
import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { clampAssignments } from './commands';
import { winterSeason } from './climate';
import { getSeasonDef, getWeatherDef } from './defs';
import { computeConsumption, computeProduction, type FoodContext } from './food';
import { huntSuccessChance } from './hunting';
import { getModifier } from './modifiers';
import type { Assignments, GameState, WeatherId } from './types';

export interface WinterOutlook {
  /** approaching = 冬が近い（秋の 7〜12 週）、winter = 冬のあいだ */
  phase: 'approaching' | 'winter';
  /** 冬が始まるまでの週（approaching のとき。秋 12 週なら 1。winter のときは 0） */
  weeksUntil: number;
  /** 冬の残りの週。approaching のときは 12、winter のときは今週をふくめた残り */
  weeksLeft: number;
  /** 今の割り振りのまま冬を過ごしたときの、1 週あたりの食料の増減 */
  weeklyNet: number;
  /** 冬越しに足りるように持っておきたい食料（腐敗の分をふくむ。切り上げ） */
  needFood: number;
  /** 今の食料が needFood 以上か */
  enough: boolean;
}

/** 冬の天候を、出現の重みで平均した係数 */
function winterWeatherAverage(): FoodContext['weather'] {
  const winter = getSeasonDef('winter');
  let total = 0;
  let gather = 0;
  let hunt = 0;
  let consumptionAdd = 0;
  for (const [id, w] of Object.entries(winter.weatherWeights) as [WeatherId, number][]) {
    const def = getWeatherDef(id);
    total += w;
    gather += def.gather * w;
    hunt += def.hunt * w;
    consumptionAdd += def.consumptionAdd * w;
  }
  if (total <= 0) return { gather: 1, hunt: 1, consumptionAdd: 0 };
  return { gather: gather / total, hunt: hunt / total, consumptionAdd: consumptionAdd / total };
}

/** 冬の見通し。冬でも冬の手前でもなければ null */
export function getWinterOutlook(state: GameState, assignments: Assignments): WinterOutlook | null {
  const { weeksPerSeason } = BALANCE.calendar;
  const cal = getCalendar(state.week);
  let phase: WinterOutlook['phase'];
  let weeksUntil = 0;
  let weeksLeft = weeksPerSeason;
  if (cal.season === 'autumn' && weeksPerSeason - cal.weekOfSeason + 1 <= 6) {
    phase = 'approaching';
    weeksUntil = weeksPerSeason - cal.weekOfSeason + 1;
  } else if (cal.season === 'winter') {
    phase = 'winter';
    weeksLeft = weeksPerSeason - cal.weekOfSeason + 1;
  } else {
    return null;
  }

  // 移動中の ×0.3 は一時的なので見通しには入れない。狩りは今週の獲物の期待値（成功率 × 成功したときの食料）で、伝説の獣は追わないものとする
  const base: GameState = { ...state, migrating: false, huntTarget: 'prey' };
  const a = clampAssignments(base, assignments);
  const ctx: FoodContext = { season: winterSeason(state), weather: winterWeatherAverage() };
  const p = computeProduction(base, a, huntSuccessChance(base, a), ctx);
  const weeklyNet = p.gather + p.hunt + p.trap - computeConsumption(base, ctx);

  const rot = BALANCE.spoilage * getModifier(state, 'spoilage');
  const needFood = Math.ceil(Math.max(0, -weeklyNet * weeksLeft) * (1 + (rot * weeksLeft) / 2));
  return { phase, weeksUntil, weeksLeft, weeklyNet, needFood, enough: state.food >= needFood };
}
