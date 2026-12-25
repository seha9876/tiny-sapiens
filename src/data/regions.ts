import type { RegionDef } from '../core/types';

// 土地。豊かさは採集（と少しだけ狩猟）に、fauna は狩りで出会う獲物に効く。
export const REGIONS: RegionDef[] = [
  {
    id: 'riverside_forest', name: '川辺の森', description: '水も木の実も多い森。たまにクマが出る。',
    abundanceMin: 0.9, abundanceMax: 1.2, start: true, water: true,
    feature: { name: '川の冷たさ', effect: '腐敗 ×0.7', modifiers: [{ target: 'spoilage', mult: 0.7 }] },
    fauna: [{ animal: 'rabbit', weight: 30 }, { animal: 'boar', weight: 30 }, { animal: 'deer', weight: 25 }, { animal: 'bear', weight: 15 }],
  },
  {
    id: 'rocky_foothills', name: '岩山のふもと', description: '岩だらけで実りは少ない。猛獣のすみかが多い。',
    abundanceMin: 0.7, abundanceMax: 0.9,
    feature: { name: '石の宝庫', effect: '道具づくり ×1.2', modifiers: [{ target: 'craft', mult: 1.2 }] },
    fauna: [{ animal: 'rabbit', weight: 20 }, { animal: 'wolf', weight: 30 }, { animal: 'bear', weight: 30 }, { animal: 'tiger', weight: 20 }],
  },
  {
    id: 'grassland', name: '広い草原', description: '見渡すかぎりの草原。大きな獣の群れが通る。',
    abundanceMin: 0.8, abundanceMax: 1.0,
    feature: { name: '見わたす目', effect: '狩りの成功率 ×1.08', modifiers: [{ target: 'huntSuccess', mult: 1.08 }] },
    fauna: [
      { animal: 'rabbit', weight: 20 }, { animal: 'deer', weight: 30 }, { animal: 'rhino', weight: 25 },
      { animal: 'mammoth', weight: 15 }, { animal: 'tiger', weight: 10 },
    ],
  },
  {
    id: 'lakeside', name: '湖のほとり', description: 'おだやかな湖。シカやイノシシが水を飲みにくる。',
    abundanceMin: 0.9, abundanceMax: 1.2, start: true, water: true,
    feature: { name: 'おだやかな岸辺', effect: '子どもの生まれやすさ ×1.3', modifiers: [{ target: 'birth', mult: 1.3 }] },
    fauna: [{ animal: 'rabbit', weight: 35 }, { animal: 'deer', weight: 35 }, { animal: 'boar', weight: 30 }],
  },
  {
    id: 'quiet_valley', name: '静かな谷間', description: '危ない獣はいないが、獲物も小さいものばかり。',
    abundanceMin: 0.8, abundanceMax: 1.0, start: true,
    feature: { name: 'よく眠れる静けさ', effect: '毎週 健康 +0.5', bonuses: [{ type: 'healthPerWeek', amount: 0.5 }] },
    fauna: [{ animal: 'rabbit', weight: 60 }, { animal: 'deer', weight: 25 }, { animal: 'boar', weight: 15 }],
  },
  {
    id: 'sea_cave', name: '海辺の洞窟', description: '雨風をしのげる洞窟。ただし先客のクマがいるかも。',
    abundanceMin: 0.8, abundanceMax: 1.0, water: true,
    feature: { name: '岩の屋根', effect: '天候の害 ×0.4・冬の追加消費 ×0.8', modifiers: [{ target: 'weatherDamage', mult: 0.4 }, { target: 'winterConsumption', mult: 0.8 }] },
    fauna: [{ animal: 'rabbit', weight: 35 }, { animal: 'wolf', weight: 30 }, { animal: 'bear', weight: 35 }],
  },
  {
    id: 'highland_woods', name: '高台の林', description: 'オオナマケモノが木の葉を食べにくる林。牙の猛獣の噂も。',
    abundanceMin: 0.8, abundanceMax: 1.1,
    feature: { name: '遠くが見える', effect: '偵察 ×1.4・守りの力 ×1.2', modifiers: [{ target: 'scout', mult: 1.4 }, { target: 'raid', mult: 1.2 }] },
    fauna: [{ animal: 'deer', weight: 30 }, { animal: 'sloth', weight: 30 }, { animal: 'boar', weight: 20 }, { animal: 'tiger', weight: 20 }],
  },
  {
    id: 'wetland', name: '湿地のそば', description: 'ぬかるんだ湿地。足の遅い大きな獣が狙い目。',
    abundanceMin: 0.9, abundanceMax: 1.1, start: true, water: true,
    feature: { name: '薬草の茂み', effect: '薬草 ×1.8', modifiers: [{ target: 'herbGather', mult: 1.8 }] },
    fauna: [{ animal: 'rabbit', weight: 40 }, { animal: 'boar', weight: 35 }, { animal: 'sloth', weight: 25 }],
  },
  {
    id: 'red_rocks', name: '赤い岩場', description: '乾いた岩場。気の荒い獣ばかりで、とても危険。',
    abundanceMin: 0.6, abundanceMax: 0.8,
    feature: { name: '赤い絵の具', effect: '毎週 知恵 +1', bonuses: [{ type: 'wisdomPerWeek', amount: 1 }] },
    fauna: [{ animal: 'wolf', weight: 35 }, { animal: 'rhino', weight: 30 }, { animal: 'tiger', weight: 35 }],
  },
  {
    id: 'nut_hill', name: '木の実の丘', description: '木の実がどっさり実る丘。大きな獲物はいない。',
    abundanceMin: 1.1, abundanceMax: 1.3,
    feature: { name: 'かわいた木の実', effect: '腐敗 ×0.6', modifiers: [{ target: 'spoilage', mult: 0.6 }] },
    fauna: [{ animal: 'rabbit', weight: 70 }, { animal: 'boar', weight: 30 }],
  },
  {
    id: 'frozen_plain', name: '凍てつく平原', description: '草も少ない寒い平原。でもマンモスの群れがいる。',
    abundanceMin: 0.5, abundanceMax: 0.8,
    feature: { name: '天然の氷室', effect: '腐敗 ×0.3・狩猟の食料 ×1.1', modifiers: [{ target: 'spoilage', mult: 0.3 }, { target: 'hunt', mult: 1.1 }] },
    fauna: [{ animal: 'mammoth', weight: 45 }, { animal: 'rhino', weight: 30 }, { animal: 'wolf', weight: 25 }],
  },
];
