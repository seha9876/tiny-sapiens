import type { ScenarioDef } from '../core/types';

// シナリオ（SPEC §34）。決まったはじまりから、決まった週のうちに目標をめざす短い物語。
// stars は、★3・★2 になる条件（survive は亡くなった人数の上限、ほかはかかった週の上限）。
export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'first_snow', name: 'はじめての雪', story: '秋のおわりが近い。たくわえは、ほんの少し。空のにおいが、変わりはじめた。',
    goalText: '春まで生きのびる', goal: { metric: 'survive', target: 1 }, weeks: 24, stars: [0, 2],
    seed: 5, difficulty: 'normal', startWeek: 24, setup: { food: 70, tools: 4, hide: 3, adults: 1 },
  },
  {
    id: 'horn_king', name: '大角を追え', story: '森の王が、とうとう姿を見せた。足あとは深く、そして新しい。追うなら、今だ。',
    goalText: '「大角の主」をたおす', goal: { metric: 'legend', target: 1 }, weeks: 12, stars: [6, 9],
    seed: 4, difficulty: 'normal', startWeek: 12, setup: { food: 60, tools: 6, adults: 4, inventions: ['stone_tools', 'spear'], legend: 'great_antler', legendHp: 62 },
  },
  {
    id: 'two_alone', name: 'ふたりぼっち', story: '残ったのは、ふたりだけ。それでも火は、まだ消えていない。',
    goalText: '6 人の部族にする', goal: { metric: 'population', target: 6 }, weeks: 72, stars: [36, 54],
    seed: 5, difficulty: 'normal', startWeek: 0, setup: { origin: 'last_two', food: 60 },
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
    id: 'long_night', name: '長い夜', story: '厳しい冬が来る。人は多く、食べものは少ない。だれも置いていかないと、決めた。',
    goalText: '厳寒の冬を越える', goal: { metric: 'survive', target: 1 }, weeks: 18, stars: [1, 4],
    seed: 1, difficulty: 'hard', startWeek: 78, setup: { food: 58, tools: 3, adults: 5, inventions: ['stone_tools', 'fire'], winterKind: 'bitter' },
  },
];
