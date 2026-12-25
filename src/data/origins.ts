import type { OriginDef } from '../core/types';

// 部族の起源（SPEC §19）。はじめるときに選ぶ。実績を解除すると増える。
export const ORIGINS: OriginDef[] = [
  { id: 'wanderers', name: '旅の民', description: 'どこから来たのか、誰もおぼえていない。くせのない基本の部族。', effect: 'とくになし' },
  {
    id: 'forest', name: '森の民', description: '木の実と草の根のことなら、何でも知っている。', effect: '採集 ×1.12・狩猟の食料 ×0.85・薬草 2 つ',
    modifiers: [{ target: 'gather', mult: 1.12 }, { target: 'hunt', mult: 0.85 }], materials: { herb: 2 },
  },
  {
    id: 'hunters', name: '狩人の一族', description: '獣の足あとを読んで育った、勇ましい一族。', effect: '狩猟の食料 ×1.15・狩りの成功率 ×1.08・採集 ×0.9',
    unlock: 'first_winter',
    modifiers: [{ target: 'hunt', mult: 1.15 }, { target: 'huntSuccess', mult: 1.08 }, { target: 'gather', mult: 0.9 }],
  },
  {
    id: 'river', name: '水辺の民', description: '魚と水鳥を追ってくらしてきた。水から離れると、少し心細い。', effect: '水辺からはじまる・水辺の採集 ×1.2・天候の害 ×1.15',
    unlock: 'partners', water: true,
    modifiers: [{ target: 'waterGather', mult: 1.2 }, { target: 'weatherDamage', mult: 1.15 }],
  },
  {
    id: 'sages', name: '語り部の一族', description: '長老たちが、古い知恵を語りつぐ。働き手は少ない。', effect: '老人 3 人・大人 3 人・知恵 8・発明の知恵 ×0.95',
    unlock: 'win_agriculture', adults: 3, elders: 3, wisdom: 8,
    modifiers: [{ target: 'researchCost', mult: 0.95 }],
  },
  {
    id: 'wolf_friends', name: 'オオカミの友', description: 'オオカミの子と、寝床を分けあってくらす。', effect: 'オオカミの子がいる（犬の家畜化が半分）・狩りの危険 ×0.85・消費 ×1.04',
    unlock: 'legend', flags: ['wolf_pup'],
    modifiers: [{ target: 'huntInjury', mult: 0.85 }, { target: 'consumption', mult: 1.04 }],
  },
  {
    id: 'last_two', name: 'さいごのふたり', description: '残されたのは、たったふたり。それでも、火は消えていない。', effect: '大人 2 人だけ・食料 +10・得点 ×1.5',
    unlock: 'win_village', adults: 2, elders: 0, children: 0, food: 10, score: 1.5,
  },
  {
    id: 'cave_folk', name: '洞窟の民', description: '岩の奥でくらしてきた。嵐も雪もこわくないが、日の光の下の実には、くわしくない。', effect: '天候の害 ×0.75・道具 +2・骨 2 つ・採集 ×0.94',
    unlock: 'scenario_star', tools: 2, materials: { bone: 2 },
    modifiers: [{ target: 'weatherDamage', mult: 0.75 }, { target: 'gather', mult: 0.94 }],
  },
  {
    id: 'fire_circle', name: '火をかこむ民', description: '旅の者をもてなし、遠くの友を大事にする。武器をとるのは、すきではない。', effect: '4 つの部族と、はじめから知りあい・狩猟の食料 ×0.92・守りの力 ×0.8',
    unlock: 'scenario_all', knowsTribes: true,
    modifiers: [{ target: 'hunt', mult: 0.92 }, { target: 'raid', mult: 0.8 }],
  },
];
