// 食事の量（SPEC §33）。食料と体力の、どちらを大事にするかを決める。
import { MEALS } from '../data/meals';
import type { GameState, MealDef, MealId } from './types';

/** いまの食事の量。昔のセーブで欄がなければ「ふつう」 */
export function getMeal(state: Pick<GameState, 'meal'>): MealDef {
  return MEALS.find((m) => m.id === state.meal) ?? MEALS.find((m) => m.id === 'normal')!;
}

export function setMeal(state: GameState, id: MealId): GameState {
  if (state.status !== 'playing' || getMeal(state).id === id) return state;
  return { ...state, meal: id };
}

/** ボタンを押すたびに、ふつう → たっぷり → ひかえめ → ふつう と変わる */
export function nextMeal(state: Pick<GameState, 'meal'>): MealId {
  const i = MEALS.findIndex((m) => m.id === getMeal(state).id);
  return MEALS[(i + 1) % MEALS.length]!.id;
}
