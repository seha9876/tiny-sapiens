import type { BlessingBondDef } from '../core/types';

// 加護の結び（SPEC §15）。決まった 2 つの加護がそろうと、もう 1 つの力が目ざめる。どの加護にも、結びの相手が 1 つ以上いる。
export const BLESSING_BONDS: BlessingBondDef[] = [
  { id: 'great_hunt', name: '大いなる狩り', pair: ['mammoth', 'wolf'], effect: '狩猟の食料 ×1.15・成功率 ×1.08', modifiers: [{ target: 'hunt', mult: 1.15 }, { target: 'huntSuccess', mult: 1.08 }] },
  { id: 'fearless', name: 'おそれぬ者たち', pair: ['sabre', 'turtle'], effect: '狩りの危険 ×0.5', modifiers: [{ target: 'huntInjury', mult: 0.5 }] },
  { id: 'chase', name: '風の追い手', pair: ['wolf', 'deer'], effect: '狩りの成功率 ×1.12', modifiers: [{ target: 'huntSuccess', mult: 1.12 }] },
  { id: 'war_song', name: '牙と火花', pair: ['sabre', 'flint'], effect: '守りの力 ×1.5・狩猟の食料 ×1.1', modifiers: [{ target: 'raid', mult: 1.5 }, { target: 'hunt', mult: 1.1 }] },
  { id: 'green_bank', name: 'みどりの岸辺', pair: ['tree', 'river'], effect: '採集 ×1.12', modifiers: [{ target: 'gather', mult: 1.12 }] },
  { id: 'full_store', name: 'あふれる蔵', pair: ['ant', 'squirrel'], effect: '食料の消費 ×0.95・傷み ×0.6', modifiers: [{ target: 'consumption', mult: 0.95 }, { target: 'spoilage', mult: 0.6 }] },
  { id: 'deep_sleep', name: '深いねむり', pair: ['bear', 'turtle'], effect: '冬の追加消費 ×0.75・天候の害 ×0.8', modifiers: [{ target: 'winterConsumption', mult: 0.75 }, { target: 'weatherDamage', mult: 0.8 }] },
  { id: 'spring_light', name: '春のひざし', pair: ['sun', 'rabbit'], effect: '子が生まれやすい ×1.3・毎週 健康 +0.5', modifiers: [{ target: 'birth', mult: 1.3 }], bonuses: [{ type: 'healthPerWeek', amount: 0.5 }] },
  { id: 'day_and_night', name: '昼と夜', pair: ['sun', 'owl'], effect: '毎週 知恵 +0.6・健康 +0.5', bonuses: [{ type: 'wisdomPerWeek', amount: 0.6 }, { type: 'healthPerWeek', amount: 0.5 }] },
  { id: 'two_wings', name: 'ふたつの翼', pair: ['owl', 'raven'], effect: '発明の知恵 ×0.92', modifiers: [{ target: 'researchCost', mult: 0.92 }] },
  { id: 'bright_hands', name: 'さえる手', pair: ['flint', 'raven'], effect: '道具づくり ×1.2', modifiers: [{ target: 'craft', mult: 1.2 }] },
  { id: 'old_forest', name: '古い森のめぐみ', pair: ['tree', 'squirrel'], effect: '採集 ×1.1', modifiers: [{ target: 'gather', mult: 1.1 }] },
  { id: 'herd_mothers', name: '群れの母', pair: ['mammoth', 'rabbit'], effect: '子が生まれやすい ×1.4', modifiers: [{ target: 'birth', mult: 1.4 }] },
  { id: 'long_river', name: '長い川の旅', pair: ['river', 'deer'], effect: '偵察 ×1.4・薬草 ×1.4', modifiers: [{ target: 'scout', mult: 1.4 }, { target: 'herbGather', mult: 1.4 }] },
  { id: 'winter_nest', name: '冬のすみか', pair: ['ant', 'bear'], effect: '食料の消費 ×0.96', modifiers: [{ target: 'consumption', mult: 0.96 }] },
];
