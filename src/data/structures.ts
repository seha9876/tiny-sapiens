import type { StructureDef } from '../core/types';

// 野営地の設備（SPEC §14）。今の土地にだけ効き、移住すると失う。1 週に 1 つ、BALANCE.camp.slots 個まで。
export const STRUCTURES: StructureDef[] = [
  {
    id: 'storage_pit', name: '貯蔵穴', description: '石で囲った深い穴。ひんやりして、食べ物が長もちする。',
    effect: '食料の傷み ×0.6', cost: { tools: 2 },
    modifiers: [{ target: 'spoilage', mult: 0.6 }],
  },
  {
    id: 'drying_rack', name: '干し棚', description: '肉を風にさらして干す。獲物をあますところなく使える。',
    effect: '狩猟の食料 ×1.15', cost: { tools: 1, materials: { bone: 2 } },
    modifiers: [{ target: 'hunt', mult: 1.15 }],
  },
  {
    id: 'windbreak', name: '風よけ', description: '枝に毛皮を張った壁。冷たい風をさえぎる。',
    effect: '天候の害 ×0.7・冬の追加消費 ×0.85', cost: { tools: 1, materials: { hide: 3 } },
    modifiers: [{ target: 'weatherDamage', mult: 0.7 }, { target: 'winterConsumption', mult: 0.85 }],
  },
  {
    id: 'watchtower', name: '見張り台', description: '丸太を組んだ高い台。遠くの獣も、よその部族も見のがさない。',
    effect: '守りの力 ×1.4・偵察 ×1.25・狩りの危険 ×0.85', cost: { tools: 2, materials: { bone: 2 } },
    modifiers: [{ target: 'raid', mult: 1.4 }, { target: 'scout', mult: 1.25 }, { target: 'huntInjury', mult: 0.85 }],
  },
  {
    id: 'herb_garden', name: '薬草の畑', description: '薬草を植えかえた小さな囲い。育てることの、はじめの一歩。',
    effect: '毎週 薬草 +0.4・発明の知恵 ×0.95', cost: { tools: 1, materials: { herb: 3 } },
    modifiers: [{ target: 'researchCost', mult: 0.95 }], bonuses: [{ type: 'herbPerWeek', amount: 0.4 }],
  },
  {
    id: 'workshop', name: '作業場', description: '切り株の台と石のかけら。みんなの手つきを見て覚える場所。',
    effect: '道具づくり ×1.2', cost: { tools: 3, materials: { bone: 1 } }, requires: 'stone_tools',
    modifiers: [{ target: 'craft', mult: 1.2 }],
  },
  {
    id: 'plaza', name: '祭りの広場', description: '大きなたき火を囲む広場。笑い声がたえない。',
    effect: '毎週 健康 +2・子が生まれやすい ×1.4', cost: { food: 12, materials: { hide: 2 } }, requires: 'fire',
    modifiers: [{ target: 'birth', mult: 1.4 }], bonuses: [{ type: 'healthPerWeek', amount: 2 }],
  },
  {
    id: 'fish_weir', name: '魚の梁', description: '川に杭を並べて魚をさそいこむ。寝ていても魚がかかる。',
    effect: '毎週 食料 +1.2（季節と実りで変わる）', cost: { tools: 3 }, requires: 'fishing', water: true,
    bonuses: [{ type: 'trapFood', amount: 1.2 }],
  },
];
