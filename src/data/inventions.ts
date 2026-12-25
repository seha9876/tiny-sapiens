import type { InventionDef, VictoryId } from '../core/types';

/** 段ごとの見出し（InventionSheet 用） */
export const INVENTION_TIERS: { tier: number; title: string }[] = [
  { tier: 1, title: 'はじまり' },
  { tier: 2, title: 'くらしの知恵' },
  { tier: 3, title: '腕をみがく' },
  { tier: 4, title: '住まい' },
  { tier: 5, title: '新しい時代' },
];

/** 勝ち方ごとの結果画面の文（SPEC §7） */
export const VICTORIES: Record<VictoryId, { title: string; text: string }> = {
  agriculture: { title: '新石器時代へ！', text: '種をまいて実りを待つ暮らしが、部族に定住の安らぎをもたらした。' },
  pastoralism: { title: '牧畜の民へ！', text: '獣を追う日々は終わり、家畜とともに草原を渡る新しい暮らしがはじまった。' },
  village: { title: 'はじまりの村！', text: 'たくさんの仲間が肩を寄せ合い、ひとつの村が生まれた。ここから歴史がつづいていく。' },
  alliance: { title: '大集会の民へ！', text: '旗のちがう部族たちが、ひとつの火を囲んだ。争いのかわりに、歌と約束が谷をわたっていく。' },
};

export const INVENTIONS: InventionDef[] = [
  // ---------- 段 1: はじまり ----------
  {
    id: 'stone_tools', name: '石器', description: '石を割って道具にする。採集も狩猟も道具づくりもはかどる。',
    tier: 1, cost: 10, requires: [],
    modifiers: [{ target: 'gather', mult: 1.15 }, { target: 'hunt', mult: 1.15 }, { target: 'craft', mult: 1.2 }],
  },
  {
    id: 'fire', name: '火', description: 'あたたかい火を使いこなす。食料の消費が減り、悪天候にも強くなる。',
    tier: 1, cost: 15, requires: [],
    modifiers: [{ target: 'consumption', mult: 0.9 }, { target: 'weatherDamage', mult: 0.5 }],
  },
  {
    id: 'trap', name: '罠', description: '仕掛けておけば、誰も見ていなくても獲物がかかる。人手いらずで毎週食料が増える。',
    tier: 1, cost: 12, requires: [],
    modifiers: [], bonuses: [{ type: 'trapFood', amount: 0.8 }],
  },
  // ---------- 段 2: くらしの知恵 ----------
  {
    id: 'spear', name: '投げ槍', description: '遠くから獲物をしとめる。狩りが成功しやすくなり、ケガも減る。',
    tier: 2, cost: 20, requires: ['stone_tools'],
    modifiers: [{ target: 'hunt', mult: 1.15 }, { target: 'huntSuccess', mult: 1.2 }, { target: 'huntInjury', mult: 0.6 }],
  },
  {
    id: 'fishing', name: '釣り', description: '骨のつりばりで魚をとる。湖や川、湿地のそばでは採集がぐっと増える。',
    tier: 2, cost: 18, requires: ['stone_tools'],
    modifiers: [{ target: 'waterGather', mult: 1.35 }],
  },
  {
    id: 'bone_needle', name: '骨の針', description: '骨をけずって針をつくる。細かい細工ができて、道具づくりが進む。',
    tier: 2, cost: 15, requires: ['stone_tools'], materials: { bone: 3 },
    modifiers: [{ target: 'craft', mult: 1.1 }],
  },
  {
    id: 'herbalism', name: '薬草学', description: '効く草とそうでない草を見わける。薬草がたくさん集まり、手当てもよく効く。',
    tier: 2, cost: 20, requires: ['fire'],
    modifiers: [{ target: 'herbGather', mult: 2 }], bonuses: [{ type: 'herbCure', amount: 0.15 }],
  },
  {
    id: 'smoking', name: '燻製', description: '煙でいぶして肉や魚を長もちさせる。備蓄が腐りにくくなる。',
    tier: 2, cost: 22, requires: ['fire'],
    modifiers: [{ target: 'spoilage', mult: 0.6 }],
  },
  {
    id: 'burial', name: '埋葬', description: '亡くなった仲間をていねいに見送る。別れのたびに、部族は大切なことを学ぶ。',
    tier: 2, cost: 20, requires: ['fire'],
    modifiers: [], bonuses: [{ type: 'burialWisdom', amount: 3 }],
  },
  // ---------- 段 3: 腕をみがく ----------
  {
    id: 'fur_clothes', name: '毛皮の服', description: '獲物の毛皮をまとう。冬の寒さがぐっと楽になる。',
    tier: 3, cost: 50, requires: ['fire', 'bone_needle'], materials: { hide: 6 },
    modifiers: [{ target: 'winterConsumption', mult: 0.6 }, { target: 'weatherDamage', mult: 0.5 }],
  },
  {
    id: 'bow', name: '弓', description: '矢を放って遠くの獲物をねらう。狩りが成功しやすく、ケガも減る。',
    tier: 3, cost: 70, requires: ['spear'], materials: { bone: 2 },
    modifiers: [{ target: 'hunt', mult: 1.1 }, { target: 'huntSuccess', mult: 1.15 }, { target: 'huntInjury', mult: 0.7 }],
  },
  {
    id: 'pottery', name: '土器', description: '食料をしまっておける器。備蓄が腐りにくくなる。',
    tier: 3, cost: 60, requires: ['fire'],
    modifiers: [{ target: 'spoilage', mult: 0.4 }],
  },
  {
    id: 'dog', name: '犬の家畜化', description: 'オオカミの子を育てて、頼れる相棒にする。狩りも偵察もはかどる。',
    tier: 3, cost: 75, requires: ['spear'],
    discount: { flag: 'wolf_pup', mult: 0.5 },
    modifiers: [{ target: 'huntSuccess', mult: 1.15 }, { target: 'huntInjury', mult: 0.8 }, { target: 'scout', mult: 1.3 }],
  },
  {
    id: 'cave_painting', name: '壁画', description: '洞窟の壁に、狩りやくらしの絵をえがく。見るたびに、みんなの知恵が深まる。',
    tier: 3, cost: 65, requires: ['fire'],
    modifiers: [], bonuses: [{ type: 'wisdomPerWeek', amount: 0.5 }],
  },
  // ---------- 段 4: 住まい ----------
  {
    id: 'shelter', name: '住居', description: '骨組みに毛皮をかけた、しっかりした住まい。風も雪もしのげる。',
    tier: 4, cost: 90, requires: ['bone_needle', 'fire'], materials: { hide: 8, bone: 6 },
    modifiers: [{ target: 'weatherDamage', mult: 0.6 }, { target: 'winterConsumption', mult: 0.8 }],
  },
  // ---------- 段 5: 新しい時代（勝利。補正は、勝ったあとの物語 SPEC §25 で効く） ----------
  {
    id: 'agriculture', name: '農耕', description: '種をまいて育てる。部族は新石器時代へ踏み出す。',
    tier: 5, cost: 240, requires: ['pottery', 'herbalism'],
    modifiers: [{ target: 'gather', mult: 1.25 }, { target: 'spoilage', mult: 0.7 }], victory: 'agriculture',
  },
  {
    id: 'pastoralism', name: '牧畜', description: '獣を飼いならし、群れとともに暮らす。部族は牧畜の民になる。',
    tier: 5, cost: 150, requires: ['dog', 'shelter'], materials: { hide: 4 },
    modifiers: [{ target: 'consumption', mult: 0.85 }], bonuses: [{ type: 'trapFood', amount: 2 }], victory: 'pastoralism',
  },
  {
    id: 'village', name: '村づくり', description: '大勢で力を合わせて住まいを並べる。部族は、はじまりの村をつくる。',
    tier: 5, cost: 130, requires: ['shelter', 'cave_painting'], materials: { hide: 10, bone: 10 },
    minPopulation: 18,
    modifiers: [{ target: 'birth', mult: 1.3 }, { target: 'weatherDamage', mult: 0.6 }, { target: 'raid', mult: 1.5 }], victory: 'village',
  },
];
