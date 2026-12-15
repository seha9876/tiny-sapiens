import type { AnimalDef } from '../core/types';

// 狩りの獲物。成功率 × yield が「1 人あたりの期待値の倍率」、injury と fatal が危険度。
export const ANIMALS: AnimalDef[] = [
  {
    id: 'rabbit', name: 'ウサギ', description: 'すばしっこいけれど、ひとりでも捕まえられる。肉は少なめ。',
    difficulty: 1, success: 0.9, minHunters: 1, yield: 0.6, injury: 0.01, fatal: 0,
    drops: { hide: 1, bone: 0 },
  },
  {
    id: 'deer', name: 'オオツノジカ', description: '大きな角のシカ。足が速いので、何人かで追い込みたい。',
    difficulty: 2, success: 0.7, minHunters: 2, yield: 1.4, injury: 0.04, fatal: 0,
    drops: { hide: 2, bone: 1 },
  },
  {
    id: 'boar', name: 'イノシシ', description: '突進してくるので油断は禁物。肉はたっぷり。',
    difficulty: 2, success: 0.75, minHunters: 2, yield: 1.3, injury: 0.08, fatal: 0,
    drops: { hide: 2, bone: 1 },
  },
  {
    id: 'wolf', name: 'オオカミ', description: '群れで反撃してくる。危ないわりに肉は少ない。',
    difficulty: 3, success: 0.65, minHunters: 3, yield: 1.1, injury: 0.12, fatal: 0.01,
    drops: { hide: 2, bone: 1 },
  },
  {
    id: 'sloth', name: 'オオナマケモノ', description: 'のんびりした大きな獣。爪は鋭いけれど、大勢なら狙い目。冬は見かけない。',
    difficulty: 3, success: 0.7, minHunters: 3, yield: 2.0, injury: 0.06, fatal: 0, absentSeasons: ['winter'],
    drops: { hide: 3, bone: 2 },
  },
  {
    id: 'bear', name: 'ホラアナグマ', description: '洞窟に住む大きなクマ。怒らせると命が危ない。冬は眠っている。',
    difficulty: 4, success: 0.55, minHunters: 3, yield: 1.8, injury: 0.18, fatal: 0.03, absentSeasons: ['winter'],
    drops: { hide: 3, bone: 2 },
  },
  {
    id: 'rhino', name: 'ケサイ', description: '毛におおわれたサイ。角でひっくり返されないよう、4 人以上で挑みたい。',
    difficulty: 4, success: 0.55, minHunters: 4, yield: 2.4, injury: 0.15, fatal: 0.02,
    drops: { hide: 3, bone: 3 },
  },
  {
    id: 'mammoth', name: 'マンモス', description: '見上げるほどの巨獣。しとめれば大ごちそうだが、5 人以上は必要。',
    difficulty: 5, success: 0.5, minHunters: 5, yield: 3.2, injury: 0.12, fatal: 0.02,
    drops: { hide: 4, bone: 5 },
  },
  {
    id: 'tiger', name: 'サーベルタイガー', description: '長い牙の猛獣。狩るどころか、狩られるかもしれない。',
    difficulty: 5, success: 0.45, minHunters: 3, yield: 1.2, injury: 0.2, fatal: 0.05,
    drops: { hide: 2, bone: 2 },
  },
];
