import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { clampAssignments, crewPower, headcount, type ClampedAssignments } from './commands';
import { difficultyOf } from './difficulty';
import { getAnimalDef, getRegionDef, getSeasonDef, getWeatherDef } from './defs';
import { huntSuccessChance } from './hunting';
import { getBonus, getModifier } from './modifiers';
import { foodUseMult } from './named';
import { getAgeStage } from './population';
import type { Assignments, GameState, SeasonDef, WeatherDef } from './types';

/** 生産・消費の計算に使う季節と天候。省略すると今週のもの。冬の見通しでは冬と天候の平均に差し替える */
export interface FoodContext {
  season: Pick<SeasonDef, 'gather' | 'hunt' | 'consumption'>;
  weather: Pick<WeatherDef, 'gather' | 'hunt' | 'consumptionAdd'>;
}

/** 今週の季節と天候 */
export function currentFoodContext(state: GameState): FoodContext {
  return { season: getSeasonDef(getCalendar(state.week).season), weather: getWeatherDef(state.weather) };
}

export interface Production {
  gather: number;
  hunt: number;
  /** 罠にかかる食料（人手いらず。誰も採集していなくても入る） */
  trap: number;
}

/** 罠の食料 = 罠の補正 × 季節の採集係数 × 豊かさ。罠がなければ 0 */
export function computeTrapFood(state: GameState, ctx: FoodContext = currentFoodContext(state)): number {
  const amount = getBonus(state.inventions, 'trapFood');
  if (amount <= 0) return 0;
  return amount * ctx.season.gather * state.region.abundance;
}

/**
 * 採集・狩猟の食料。clamp 済みの割り振りを渡す。
 * huntFactor は「狩りが成功したときの収穫」に掛ける値: 実際のターンでは 成功なら収穫の揺れ・失敗なら 0、見込みでは成功率。
 */
export function computeProduction(
  state: GameState,
  a: ClampedAssignments,
  huntFactor: number,
  ctx: FoodContext = currentFoodContext(state),
): Production {
  const { season, weather } = ctx;
  const workers = headcount(state, a, 'gather') + headcount(state, a, 'hunt');
  const toolBonus =
    workers > 0 ? 1 + BALANCE.tools.bonusMax * Math.min(1, state.tools / workers) : 1;
  const mig = state.migrating ? BALANCE.migration.yieldMult : 1;
  const ab = state.region.abundance;
  // 水辺の土地でだけ釣りの補正が採集に掛かる
  const water = getRegionDef(state.region.id).water ? getModifier(state.inventions, 'waterGather') : 1;
  const gather =
    crewPower(state, a, 'gather') * BALANCE.gather.yieldPerPerson * season.gather * weather.gather * toolBonus * ab *
    getModifier(state.inventions, 'gather') * water * mig;
  const hunt =
    crewPower(state, a, 'hunt') * BALANCE.hunt.yieldPerPerson * getAnimalDef(state.prey).yield * season.hunt * weather.hunt * toolBonus *
    (BALANCE.hunt.abundanceBase + BALANCE.hunt.abundanceWeight * ab) *
    getModifier(state.inventions, 'hunt') * huntFactor * mig;
  return { gather, hunt, trap: computeTrapFood(state, ctx) };
}

export function computeConsumption(state: GameState, ctx: FoodContext = currentFoodContext(state)): number {
  const { season, weather } = ctx;
  let base = 0;
  for (const m of state.members) {
    const stage = getAgeStage(m);
    const use = stage === 'child' ? BALANCE.foodUse.child : stage === 'adult' ? BALANCE.foodUse.adult : BALANCE.foodUse.elder;
    base += use * foodUseMult(m);
  }
  const factor =
    1 + (season.consumption - 1) * getModifier(state.inventions, 'winterConsumption') + weather.consumptionAdd;
  return base * factor * getModifier(state.inventions, 'consumption') * difficultyOf(state).consumption;
}

/** 今週の食料の見込み。狩猟は 成功率 × 成功時の収穫、イベント・腐敗は含めない */
export function forecastFood(
  state: GameState,
  assignments: Assignments,
): { production: number; consumption: number; net: number } {
  const a = clampAssignments(state, assignments);
  const p = computeProduction(state, a, huntSuccessChance(state, a));
  const production = p.gather + p.hunt + p.trap;
  const consumption = computeConsumption(state);
  return { production, consumption, net: production - consumption };
}
