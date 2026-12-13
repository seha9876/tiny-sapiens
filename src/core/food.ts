import { BALANCE } from '../data/balance';
import { getCalendar } from './calendar';
import { clampAssignments, type ClampedAssignments } from './commands';
import { getSeasonDef, getWeatherDef } from './defs';
import { getModifier } from './modifiers';
import { averageEfficiency, getAgeStage } from './population';
import type { Assignments, GameState } from './types';

export interface Production {
  gather: number;
  hunt: number;
}

/** 採集・狩猟の食料。huntRoll は狩猟の乱数（期待値 1.0）。clamp 済みの割り振りを渡す */
export function computeProduction(state: GameState, a: ClampedAssignments, huntRoll: number): Production {
  const season = getSeasonDef(getCalendar(state.week).season);
  const weather = getWeatherDef(state.weather);
  const eff = averageEfficiency(state);
  const workers = a.gather + a.hunt;
  const toolBonus =
    workers > 0 ? 1 + BALANCE.tools.bonusMax * Math.min(1, state.tools / workers) : 1;
  const mig = state.migrating ? BALANCE.migration.yieldMult : 1;
  const ab = state.region.abundance;
  const gather =
    a.gather * eff * BALANCE.gather.yieldPerPerson * season.gather * weather.gather * toolBonus * ab *
    getModifier(state.inventions, 'gather') * mig;
  const hunt =
    a.hunt * eff * BALANCE.hunt.yieldPerPerson * season.hunt * weather.hunt * toolBonus *
    (BALANCE.hunt.abundanceBase + BALANCE.hunt.abundanceWeight * ab) *
    getModifier(state.inventions, 'hunt') * huntRoll * mig;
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

/** 今週の食料の見込み。狩猟の乱数は期待値、イベント・腐敗は含めない */
export function forecastFood(
  state: GameState,
  assignments: Assignments,
): { production: number; consumption: number; net: number } {
  const a = clampAssignments(state, assignments);
  const p = computeProduction(state, a, BALANCE.hunt.rollExpected);
  const production = p.gather + p.hunt;
  const consumption = computeConsumption(state);
  return { production, consumption, net: production - consumption };
}
