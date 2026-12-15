import type { InventionDef } from '../core/types';

export const INVENTIONS: InventionDef[] = [
  {
    id: 'stone_tools', name: '石器', description: '石を割って道具にする。採集も狩猟も道具づくりもはかどる。',
    cost: 10, requires: [],
    modifiers: [{ target: 'gather', mult: 1.15 }, { target: 'hunt', mult: 1.15 }, { target: 'craft', mult: 1.2 }],
  },
  {
    id: 'fire', name: '火', description: 'あたたかい火を使いこなす。食料の消費が減り、悪天候にも強くなる。',
    cost: 15, requires: [],
    modifiers: [{ target: 'consumption', mult: 0.9 }, { target: 'weatherDamage', mult: 0.5 }],
  },
  {
    id: 'spear', name: '投げ槍', description: '遠くから獲物をしとめる。狩りが成功しやすくなり、ケガも減る。',
    cost: 20, requires: ['stone_tools'],
    modifiers: [{ target: 'hunt', mult: 1.15 }, { target: 'huntSuccess', mult: 1.2 }, { target: 'huntInjury', mult: 0.6 }],
  },
  {
    id: 'fur_clothes', name: '毛皮の服', description: '獲物の毛皮をまとう。冬の寒さがぐっと楽になる。',
    cost: 25, requires: ['fire', 'spear'], materials: { hide: 6 },
    modifiers: [{ target: 'winterConsumption', mult: 0.6 }, { target: 'weatherDamage', mult: 0.5 }],
  },
  {
    id: 'pottery', name: '土器', description: '食料をしまっておける器。備蓄が腐りにくくなる。',
    cost: 30, requires: ['fire'],
    modifiers: [{ target: 'spoilage', mult: 0.4 }],
  },
  {
    id: 'agriculture', name: '農耕', description: '種をまいて育てる。部族は新石器時代へ踏み出す。',
    cost: 60, requires: ['pottery', 'stone_tools'],
    modifiers: [], victory: true,
  },
];
