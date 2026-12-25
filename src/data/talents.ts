import type { TalentDef } from '../core/types';

// ネームドの才能（SPEC §3.4）。得意な仕事が Lv3 になると、その仕事の 2 つから 1 つを選ぶ。本人が生きているあいだ、部族みんなに効く。
export const TALENTS: TalentDef[] = [
  { id: 'berry_map', work: 'gather', name: '森のあるきかた', description: 'どこに何が実るか、すっかり覚えている。', effect: '採集 ×1.06', modifiers: [{ target: 'gather', mult: 1.06 }] },
  { id: 'herbalist', work: 'gather', name: '薬草つかい', description: '葉をかいだだけで、ききめを言いあてる。', effect: '薬草 ×1.4・毎週 健康 +0.6', modifiers: [{ target: 'herbGather', mult: 1.4 }], bonuses: [{ type: 'healthPerWeek', amount: 0.6 }] },
  { id: 'vital_point', work: 'hunt', name: '急所を知る者', description: '一の槍で、しとめるところを見ぬく。', effect: '狩りの成功率 ×1.07・狩猟の食料 ×1.04', modifiers: [{ target: 'huntSuccess', mult: 1.07 }, { target: 'hunt', mult: 1.04 }] },
  { id: 'guardian', work: 'hunt', name: '仲間の盾', description: 'いつも、いちばん前に立っている。', effect: '狩りの危険 ×0.7・守りの力 ×1.15', modifiers: [{ target: 'huntInjury', mult: 0.7 }, { target: 'raid', mult: 1.15 }] },
  { id: 'stone_voice', work: 'craft', name: '石の声', description: 'たたく前に、割れかたが見えている。', effect: '道具づくり ×1.15', modifiers: [{ target: 'craft', mult: 1.15 }] },
  { id: 'teacher', work: 'craft', name: '教え上手', description: '子どもたちが、いつもまわりに集まってくる。', effect: '毎週 知恵 +0.5', bonuses: [{ type: 'wisdomPerWeek', amount: 0.5 }] },
  { id: 'far_eyes', work: 'scout', name: '遠目', description: '山のむこうの煙まで見つける。', effect: '偵察 ×1.3', modifiers: [{ target: 'scout', mult: 1.3 }] },
  { id: 'night_watch', work: 'scout', name: '寝ずの番', description: '風のかわり目を、だれより早く感じとる。', effect: '天候の害 ×0.85・守りの力 ×1.25', modifiers: [{ target: 'weatherDamage', mult: 0.85 }, { target: 'raid', mult: 1.25 }] },
];
