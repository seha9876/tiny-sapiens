import type { BlessingDef } from '../core/types';

// 祖霊の加護（SPEC §15）。冬を越えるたびに、候補から 1 つ選ぶ。土地を移っても失わない。
export const BLESSINGS: BlessingDef[] = [
  { id: 'mammoth', name: 'マンモスの魂', description: '大きな体に、大きな恵み。', effect: '狩猟の食料 ×1.2', modifiers: [{ target: 'hunt', mult: 1.2 }] },
  { id: 'wolf', name: 'オオカミの群れ', description: '息を合わせれば、獲物は逃げられない。', effect: '狩りの成功率 ×1.15', modifiers: [{ target: 'huntSuccess', mult: 1.15 }] },
  { id: 'turtle', name: 'カメの甲', description: '固い守りが、狩人の命を守る。', effect: '狩りの危険 ×0.6・天候の害 ×0.85', modifiers: [{ target: 'huntInjury', mult: 0.6 }, { target: 'weatherDamage', mult: 0.85 }] },
  { id: 'sabre', name: '牙の誓い', description: '命をかける者だけが、牙の力を手にする。', effect: '狩猟の食料 ×1.4、でも狩りの危険 ×1.4', modifiers: [{ target: 'hunt', mult: 1.4 }, { target: 'huntInjury', mult: 1.4 }] },
  { id: 'tree', name: '大樹の守り', description: '根をはるように、大地の実りとともにある。', effect: '採集 ×1.12', modifiers: [{ target: 'gather', mult: 1.12 }] },
  { id: 'river', name: '川の歌', description: '水のほとりには、命があつまる。', effect: '水辺の採集 ×1.25・薬草 ×1.5', modifiers: [{ target: 'waterGather', mult: 1.25 }, { target: 'herbGather', mult: 1.5 }] },
  { id: 'ant', name: 'アリの教え', description: '少しずつ、みんなで分けあう。', effect: '食料の消費 ×0.93', modifiers: [{ target: 'consumption', mult: 0.93 }] },
  { id: 'squirrel', name: 'リスのほお袋', description: 'ためこむことにかけては、かなう者なし。', effect: '食料の傷み ×0.5', modifiers: [{ target: 'spoilage', mult: 0.5 }] },
  { id: 'bear', name: 'クマの眠り', description: '寒い冬は、じっとたえるもの。', effect: '冬の追加消費 ×0.7', modifiers: [{ target: 'winterConsumption', mult: 0.7 }] },
  { id: 'sun', name: '太陽の子', description: '日の光が、いつも背中をおしてくれる。', effect: '天候の害 ×0.7・毎週 健康 +1', modifiers: [{ target: 'weatherDamage', mult: 0.7 }], bonuses: [{ type: 'healthPerWeek', amount: 1 }] },
  { id: 'rabbit', name: 'ウサギの恵み', description: 'ぴょんぴょん、子だくさん。', effect: '子が生まれやすい ×1.6', modifiers: [{ target: 'birth', mult: 1.6 }] },
  { id: 'owl', name: 'フクロウの目', description: '夜の静けさが、考えを深くする。', effect: '毎週 知恵 +0.6', bonuses: [{ type: 'wisdomPerWeek', amount: 0.6 }] },
  { id: 'raven', name: 'カラスのひらめき', description: 'かしこい鳥が、近道を教えてくれる。', effect: '発明の知恵 ×0.9', modifiers: [{ target: 'researchCost', mult: 0.9 }] },
  { id: 'flint', name: '火打石の心', description: '打てば火花がちる。手も頭もさえわたる。', effect: '道具づくり ×1.2', modifiers: [{ target: 'craft', mult: 1.2 }] },
  { id: 'deer', name: 'シカの足', description: '軽い足どりで、どこまでも。', effect: '偵察 ×1.5・狩りの成功率 ×1.05', modifiers: [{ target: 'scout', mult: 1.5 }, { target: 'huntSuccess', mult: 1.05 }] },
];
