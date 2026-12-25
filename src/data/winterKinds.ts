import type { WinterKindDef } from '../core/types';

// 冬の種類（SPEC §16）。秋のはじめに前ぶれが出て、12 週のあいだに備えを変えられる。
export const WINTER_KINDS: WinterKindDef[] = [
  {
    id: 'mild', name: 'おだやかな冬', omen: '渡り鳥がのんびりしている。今年の冬は、おだやかになりそうだ。', effect: '消費が少し軽く、天候の害も小さい',
    gather: 1.2, hunt: 1, consumption: 0.92, weatherDamage: 0.7, huntInjury: 1, firstWeight: 30, weight: 18, harsh: false,
  },
  {
    id: 'normal', name: 'いつもの冬', omen: '木の葉がいつもどおりに色づいた。今年は、いつもの冬になりそうだ。', effect: 'とくに変わりなし',
    gather: 1, hunt: 1, consumption: 1, weatherDamage: 1, huntInjury: 1, firstWeight: 60, weight: 30, harsh: false,
  },
  {
    id: 'snowy', name: '大雪の冬', omen: 'リスがいつもより多く実をうめている。今年の冬は、大雪になりそうだ。', effect: '採集がほとんどできない（×0.4）。狩りの備えを',
    gather: 0.4, hunt: 1.05, consumption: 1, weatherDamage: 1, huntInjury: 1, firstWeight: 5, weight: 18, harsh: true,
  },
  {
    id: 'bitter', name: '厳寒の冬', omen: '朝の霜が、もう白く光っている。今年の冬は、きびしい寒さになりそうだ。', effect: '消費 ×1.08・天候の害 ×1.6。寒さへの備えを',
    gather: 1, hunt: 1, consumption: 1.08, weatherDamage: 1.6, huntInjury: 1, firstWeight: 5, weight: 18, harsh: true,
  },
  {
    id: 'beasts', name: '獣の冬', omen: '遠ぼえが、日ごとに近づいてくる。今年の冬は、飢えた獣がうろつきそうだ。', effect: '狩猟の食料 ×1.2、でも狩りの危険 ×1.6',
    gather: 0.9, hunt: 1.2, consumption: 1, weatherDamage: 1, huntInjury: 1.6, firstWeight: 0, weight: 16, harsh: true,
  },
];
