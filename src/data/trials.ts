import type { TrialDef } from '../core/types';

/** 試練（SPEC §22）。はじめるときに好きなだけ重ねられる不利な条件。重ねるほど得点の倍率が上がる */
export const TRIALS: TrialDef[] = [
  { id: 'long_ice', name: '長い氷', effect: '冬の追加消費 ×1.5・天候の害 ×1.8', score: 0.25, modifiers: [{ target: 'winterConsumption', mult: 1.5 }, { target: 'weatherDamage', mult: 1.8 }] },
  { id: 'thin_soil', name: 'やせた大地', effect: '採集 ×0.85', score: 0.25, modifiers: [{ target: 'gather', mult: 0.85 }] },
  { id: 'fierce_beasts', name: '荒ぶる獣', effect: '狩りの危険 ×2・守りの力 ×0.6', score: 0.15, modifiers: [{ target: 'huntInjury', mult: 2 }, { target: 'raid', mult: 0.6 }] },
  { id: 'far_wisdom', name: '遠い知恵', effect: '発明の知恵 ×1.2', score: 0.2, modifiers: [{ target: 'researchCost', mult: 1.2 }] },
  { id: 'silent_spirits', name: '祖霊の沈黙', effect: '冬を越えても、加護を授からない', score: 0.1, noBlessings: true },
];
