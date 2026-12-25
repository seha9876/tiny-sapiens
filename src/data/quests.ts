import type { QuestDef } from '../core/types';

// 季節の願い（SPEC §17）。季節のはじめに 1 つ選ばれ、季節のうちにかなえると、ほうびがもらえる。罰はない。
export const QUESTS: QuestDef[] = [
  { id: 'full_belly', title: 'おなかいっぱい', text: '採集と狩りで、食料を {n} 集める', metric: 'food', base: 20, perMember: 9, weight: 10, condition: { seasons: ['spring', 'summer', 'autumn'] }, reward: { wisdom: 5 } },
  { id: 'good_hunt', title: '狩りの季節', text: '狩りを {n} 回成功させる', metric: 'huntSuccess', base: 5, weight: 10, reward: { wisdom: 4, materials: { bone: 2 } } },
  { id: 'many_tools', title: '石を打つ音', text: '道具を {n} つくる', metric: 'tools', base: 7, weight: 8, reward: { wisdom: 3, food: 10 } },
  { id: 'think_deep', title: '考える季節', text: '知恵を {n} ためる（使った分も数える）', metric: 'wisdom', base: 16, weight: 8, reward: { tools: 3 } },
  { id: 'herb_bag', title: '薬草ぶくろ', text: '薬草を {n} 集める', metric: 'herb', base: 5, weight: 6, condition: { seasons: ['spring', 'summer', 'autumn'] }, reward: { wisdom: 4, health: 8 } },
  { id: 'build_camp', title: '野営地をととのえる', text: '設備を {n} つ築く', metric: 'build', base: 1, weight: 9, reward: { food: 15 } },
  { id: 'new_idea', title: 'あたらしい工夫', text: '発明を {n} つする', metric: 'research', base: 1, weight: 9, reward: { food: 12, materials: { hide: 2 } } },
  { id: 'trade_once', title: 'よそとのつきあい', text: '近くの部族と {n} 回交易する', metric: 'trade', base: 1, weight: 10, condition: { tribe: { minRelation: 0 } }, reward: { wisdom: 5 } },
  { id: 'look_far', title: '山のむこう', text: '偵察を {n} 進める', metric: 'scout', base: 60, weight: 5, condition: { minWeek: 12 }, reward: { wisdom: 5, food: 6 } },
  { id: 'grow', title: 'にぎやかな野営地', text: '人口を {n} 人にする', metric: 'population', base: 2, perMember: 1, weight: 8, condition: { seasons: ['spring', 'summer', 'autumn'] }, reward: { food: 15, health: 5 } },
  { id: 'hold_rite', title: 'にぎやかな夜', text: '季節の行事を {n} 回開く', metric: 'rite', base: 1, weight: 7, condition: { minWeek: 12 }, reward: { wisdom: 4, health: 5 } },
  { id: 'give_gift', title: '心をこめて', text: '近くの部族に {n} 回贈り物をする', metric: 'gift', base: 1, weight: 8, condition: { minWeek: 12, tribe: { minRelation: 0 } }, reward: { wisdom: 4, food: 10 } },
  { id: 'warm_hides', title: 'あたたかい毛皮', text: '狩りで、毛皮を {n} 手に入れる', metric: 'hide', base: 6, weight: 7, condition: { seasons: ['summer', 'autumn'] }, reward: { wisdom: 4, tools: 2 } },
  { id: 'winter_store', title: '冬じたく', text: '食料を {n} たくわえる', metric: 'stock', base: 30, perMember: 6, weight: 24, condition: { seasons: ['autumn'] }, reward: { materials: { hide: 3 }, wisdom: 3 } },
  { id: 'all_alive', title: 'みんなで春へ', text: '春まで、誰も欠けない', metric: 'survive', base: 1, weight: 30, condition: { seasons: ['winter'] }, reward: { wisdom: 8, health: 10 } },
];
