import type { RegionDef } from '../core/types';

// 土地。豊かさは採集（と少しだけ狩猟）に、fauna は狩りで出会う獲物に効く。
export const REGIONS: RegionDef[] = [
  {
    id: 'riverside_forest', name: '川辺の森', description: '水も木の実も多い森。たまにクマが出る。',
    abundanceMin: 0.9, abundanceMax: 1.2, start: true, water: true,
    fauna: [{ animal: 'rabbit', weight: 30 }, { animal: 'boar', weight: 30 }, { animal: 'deer', weight: 25 }, { animal: 'bear', weight: 15 }],
  },
  {
    id: 'rocky_foothills', name: '岩山のふもと', description: '岩だらけで実りは少ない。猛獣のすみかが多い。',
    abundanceMin: 0.7, abundanceMax: 0.9,
    fauna: [{ animal: 'rabbit', weight: 20 }, { animal: 'wolf', weight: 30 }, { animal: 'bear', weight: 30 }, { animal: 'tiger', weight: 20 }],
  },
  {
    id: 'grassland', name: '広い草原', description: '見渡すかぎりの草原。大きな獣の群れが通る。',
    abundanceMin: 0.8, abundanceMax: 1.0,
    fauna: [
      { animal: 'rabbit', weight: 20 }, { animal: 'deer', weight: 30 }, { animal: 'rhino', weight: 25 },
      { animal: 'mammoth', weight: 15 }, { animal: 'tiger', weight: 10 },
    ],
  },
  {
    id: 'lakeside', name: '湖のほとり', description: 'おだやかな湖。シカやイノシシが水を飲みにくる。',
    abundanceMin: 0.9, abundanceMax: 1.2, start: true, water: true,
    fauna: [{ animal: 'rabbit', weight: 35 }, { animal: 'deer', weight: 35 }, { animal: 'boar', weight: 30 }],
  },
  {
    id: 'quiet_valley', name: '静かな谷間', description: '危ない獣はいないが、獲物も小さいものばかり。',
    abundanceMin: 0.8, abundanceMax: 1.0, start: true,
    fauna: [{ animal: 'rabbit', weight: 60 }, { animal: 'deer', weight: 25 }, { animal: 'boar', weight: 15 }],
  },
  {
    id: 'sea_cave', name: '海辺の洞窟', description: '雨風をしのげる洞窟。ただし先客のクマがいるかも。',
    abundanceMin: 0.8, abundanceMax: 1.0, water: true,
    fauna: [{ animal: 'rabbit', weight: 35 }, { animal: 'wolf', weight: 30 }, { animal: 'bear', weight: 35 }],
  },
  {
    id: 'highland_woods', name: '高台の林', description: 'オオナマケモノが木の葉を食べにくる林。牙の猛獣の噂も。',
    abundanceMin: 0.8, abundanceMax: 1.1,
    fauna: [{ animal: 'deer', weight: 30 }, { animal: 'sloth', weight: 30 }, { animal: 'boar', weight: 20 }, { animal: 'tiger', weight: 20 }],
  },
  {
    id: 'wetland', name: '湿地のそば', description: 'ぬかるんだ湿地。足の遅い大きな獣が狙い目。',
    abundanceMin: 0.9, abundanceMax: 1.1, start: true, water: true,
    fauna: [{ animal: 'rabbit', weight: 40 }, { animal: 'boar', weight: 35 }, { animal: 'sloth', weight: 25 }],
  },
  {
    id: 'red_rocks', name: '赤い岩場', description: '乾いた岩場。気の荒い獣ばかりで、とても危険。',
    abundanceMin: 0.6, abundanceMax: 0.8,
    fauna: [{ animal: 'wolf', weight: 35 }, { animal: 'rhino', weight: 30 }, { animal: 'tiger', weight: 35 }],
  },
  {
    id: 'nut_hill', name: '木の実の丘', description: '木の実がどっさり実る丘。大きな獲物はいない。',
    abundanceMin: 1.1, abundanceMax: 1.3,
    fauna: [{ animal: 'rabbit', weight: 70 }, { animal: 'boar', weight: 30 }],
  },
  {
    id: 'frozen_plain', name: '凍てつく平原', description: '草も少ない寒い平原。でもマンモスの群れがいる。',
    abundanceMin: 0.5, abundanceMax: 0.8,
    fauna: [{ animal: 'mammoth', weight: 45 }, { animal: 'rhino', weight: 30 }, { animal: 'wolf', weight: 25 }],
  },
];
