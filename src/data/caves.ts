import type { CaveFindId, CaveRiskId, QuestReward } from '../core/types';

// 洞窟たんけん（SPEC §30）。道のようすの文と、見つかるもの。unit は、浅いところの安全な道での量。
export const CAVE_FINDS: { id: CaveFindId; name: string; hint: string; unit: number; toReward: (n: number) => QuestReward }[] = [
  { id: 'mushroom', name: '光るきのこ', hint: '壁がぼんやり光っている', unit: 7, toReward: (n) => ({ food: n }) },
  { id: 'flint', name: 'つややかな火打ち石', hint: '足もとの石が、かちりと鳴る', unit: 1.7, toReward: (n) => ({ tools: n }) },
  { id: 'painting', name: 'だれかの描いた絵', hint: '壁に、赤い手のあとがある', unit: 2.8, toReward: (n) => ({ wisdom: n }) },
  { id: 'bones', name: '大きな獣の骨', hint: '白いものが、ころがっている', unit: 1.4, toReward: (n) => ({ materials: { bone: n } }) },
  { id: 'moss', name: '薬になる苔', hint: 'しめった、青いにおいがする', unit: 2, toReward: (n) => ({ materials: { herb: n } }) },
];

/** 道のあぶなさ。danger は浅いところでの失敗の確率、amount は見つかる量の倍率 */
export const CAVE_RISKS: { id: CaveRiskId; label: string; signs: string[]; danger: number; amount: number; weight: number }[] = [
  { id: 'calm', label: '静か', signs: ['しんと静まっている。', '床は平らで、歩きやすそうだ。', '空気がすんでいる。'], danger: 0.04, amount: 1, weight: 5 },
  { id: 'odd', label: 'あやしい', signs: ['ときどき、小石がぱらぱら落ちてくる。', '奥から、風のうなる音がする。', '道がせまく、足もとがぬれている。'], danger: 0.14, amount: 1.7, weight: 4 },
  { id: 'beast', label: '危ない', signs: ['獣のにおいが、むっとただよう。', '暗がりで、なにかの息づかいが聞こえる。', '新しい爪あとが、いくつも残っている。'], danger: 0.27, amount: 2.7, weight: 3 },
];

export const CAVE_ACCIDENTS = ['足もとがくずれて、すべり落ちた！', '眠っていた獣が目をさました！', '天井から石がふってきた！', '急に水があふれだした！'];
