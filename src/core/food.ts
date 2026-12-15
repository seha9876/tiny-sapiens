import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { clampAssignments, crewPower, headcount, type ClampedAssignments } from './commands';
import { getAnimalDef, getSeasonDef, getWeatherDef } from './defs';
import { huntSuccessChance } from './hunting';
import { getModifier } from './modifiers';
import { getAgeStage } from './population';
import type { Assignments, GameState } from './types';

export interface Production {
  gather: number;
  hunt: number;
}

/**
 * 採集・狩猟の食料。clamp 済みの割り振りを渡す。
 * huntFactor は「狩りが成功したときの収穫」に掛ける値: 実際のターンでは 成功なら収穫の揺れ・失敗なら 0、見込みでは成功率。
 */
export function computeProduction(state: GameState, a: ClampedAssignments, huntFactor: number): Production {
  const season = getSeasonDef(getCalendar(state.week).season);
  const weather = getWeatherDef(state.weather);
  const workers = headcount(state, a, 'gather') + headcount(state, a, 'hunt');
  const toolBonus =
    workers > 0 ? 1 + BALANCE.tools.bonusMax * Math.min(1, state.tools / workers) : 1;
  const mig = state.migrating ? BALANCE.migration.yieldMult : 1;
  const ab = state.region.abundance;
  const gather =
    crewPower(state, a, 'gather') * BALANCE.gather.yieldPerPerson * season.gather * weather.gather * toolBonus * ab *
    getModifier(state.inventions, 'gather') * mig;
  const hunt =
    crewPower(state, a, 'hunt') * BALANCE.hunt.yieldPerPerson * getAnimalDef(state.prey).yield * season.hunt * weather.hunt * toolBonus *
    (BALANCE.hunt.abundanceBase + BALANCE.hunt.abundanceWeight * ab) *
    getModifier(state.inventions, 'hunt') * huntFactor * mig;
  return { gather, hunt };
}

export function computeConsumption(state: GameState): number {
  const season = getSeasonDef(getCalendar(state.week).season);
  const weather = getWeatherDef(state.weather);
  let base = 0;
  for (const m of state.members) {
    const stage = getAgeStage(m);
    base += stage === 'child' ? BALANCE.foodUse.child : stage === 'adult' ? BALANCE.foodUse.adult : BALANCE.foodUse.elder;
  }
  const factor =
    1 + (season.consumption - 1) * getModifier(state.inventions, 'winterConsumption') + weather.consumptionAdd;
  return base * factor * getModifier(state.inventions, 'consumption');
}

/** 今週の食料の見込み。狩猟は 成功率 × 成功時の収穫、イベント・腐敗は含めない */
export function forecastFood(
  state: GameState,
  assignments: Assignments,
): { production: number; consumption: number; net: number } {
  const a = clampAssignments(state, assignments);
  const p = computeProduction(state, a, huntSuccessChance(state, a));
  const production = p.gather + p.hunt;
  const consumption = computeConsumption(state);
  return { production, consumption, net: production - consumption };
}
