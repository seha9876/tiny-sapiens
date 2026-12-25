import type { ScenarioDef } from '../core/types';

// シナリオ（SPEC §34）。決まったはじまりから、決まった週のうちに目標をめざす短い物語。
// stars は、★3・★2 になる条件（survive は亡くなった人数の上限、ほかはかかった週の上限）。
export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'first_snow', name: 'はじめての雪', story: '秋のおわりが近い。たくわえは、ほんの少し。空のにおいが、変わりはじめた。',
    goalText: '春まで生きのびる', goal: { metric: 'survive', target: 1 }, weeks: 24, stars: [0, 2],
    seed: 7, difficulty: 'normal', startWeek: 24, setup: { food: 70, tools: 4, hide: 3, adults: 1 },
  },
  {
    id: 'horn_king', name: '大角を追え', story: '森の王が、とうとう姿を見せた。足あとは深く、そして新しい。追うなら、今だ。',
    goalText: '「大角の主」をたおす', goal: { metric: 'legend', target: 1 }, weeks: 12, stars: [6, 9],
    seed: 1, difficulty: 'normal', startWeek: 12, setup: { food: 60, tools: 6, adults: 4, inventions: ['stone_tools', 'spear'], legend: 'great_antler', legendHp: 62 },
  },
  {
    id: 'two_alone', name: 'ふたりぼっち', story: '残ったのは、ふたりだけ。それでも火は、まだ消えていない。',
    goalText: '6 人の部族にする', goal: { metric: 'population', target: 6 }, weeks: 72, stars: [36, 54],
    seed: 16, difficulty: 'normal', startWeek: 0, setup: { origin: 'last_two', food: 60 },
  },
  {
    id: 'full_store', name: '冬じたく', story: '長老は、つぼの底をのぞいて首をふった。「今年の冬は長いぞ。集められるだけ集めるんじゃ」。',
    goalText: '食料を 100 たくわえる', goal: { metric: 'food', target: 100 }, weeks: 24, stars: [12, 18],
    seed: 52, difficulty: 'normal', startWeek: 12, setup: { food: 40, tools: 4, adults: 2, inventions: ['stone_tools'] },
  },
  {
    id: 'bright_minds', name: 'ひらめきの季節', story: '長老が言う。「わしの目の黒いうちに、新しいものをたくさん見せておくれ」。',
    goalText: '発明を 6 つする', goal: { metric: 'inventions', target: 6 }, weeks: 48, stars: [30, 39],
    seed: 19, difficulty: 'normal', startWeek: 0, setup: { origin: 'sages', food: 50 },
  },
  {
    id: 'many_fires', name: 'つながる火', story: '丘にのぼると、遠くに三つの煙が見えた。みんな、同じ夜の寒さの中にいる。',
    goalText: '3 つの部族と盟約を結ぶ', goal: { metric: 'pacts', target: 3 }, weeks: 56, stars: [32, 42],
    seed: 20, difficulty: 'normal', startWeek: 0, setup: { food: 50, adults: 1, neighbors: ['river_folk', 'stone_clan', 'shell_traders'] },
  },
  {
    id: 'giants', name: '巨獣の平原', story: '地平線が、ゆっくり動いている。あれは山ではない。マンモスの群れだ。',
    goalText: 'マンモスを 6 頭しとめる', goal: { metric: 'mammoth', target: 6 }, weeks: 36, stars: [18, 27],
    seed: 1, difficulty: 'normal', startWeek: 0, setup: { food: 80, tools: 6, adults: 4, hide: 4, inventions: ['stone_tools', 'spear'], region: 'frozen_plain' },
  },
  {
    id: 'painted_depths', name: 'いちばん奥の壁画', story: '「洞窟の奥に、はじまりの絵がある」。子どものころに聞いた話を、だれも確かめたことがない。',
    goalText: '洞窟の深さ 6 までもぐる', goal: { metric: 'cave', target: 6 }, weeks: 48, stars: [8, 22],
    seed: 1, difficulty: 'normal', startWeek: 0, setup: { origin: 'wanderers', food: 60, herb: 4 },
  },
  {
    id: 'long_night', name: '長い夜', story: '厳しい冬が来る。人は多く、食べものは少ない。だれも置いていかないと、決めた。',
    goalText: '厳寒の冬を越える', goal: { metric: 'survive', target: 1 }, weeks: 18, stars: [1, 4],
    seed: 4, difficulty: 'hard', startWeek: 78, setup: { food: 58, tools: 3, adults: 5, inventions: ['stone_tools', 'fire'], winterKind: 'bitter' },
  },
];
