import type { MealDef } from '../core/types';

/** 食事の量（SPEC §33）。いつでも変えられ、次の週も同じ量が続く */
export const MEALS: MealDef[] = [
  { id: 'less', name: 'ひかえめ', effect: '消費 ×0.8・毎週 体力 -3・出生 ×0.5', modifiers: [{ target: 'consumption', mult: 0.8 }, { target: 'birth', mult: 0.5 }], bonuses: [{ type: 'healthPerWeek', amount: -3 }] },
  { id: 'normal', name: 'ふつう', effect: '' },
  { id: 'plenty', name: 'たっぷり', effect: '消費 ×1.25・毎週 体力 +3・出生 ×1.3', modifiers: [{ target: 'consumption', mult: 1.25 }, { target: 'birth', mult: 1.3 }], bonuses: [{ type: 'healthPerWeek', amount: 3 }] },
];
