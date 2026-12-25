import type { OpportunityDef } from '../core/types';

// 今週の好機（SPEC §29）。その週に、決まった仕事へ share（動ける人のうちの割合）以上を集めるとほうびが入る。
// food は人口 1 人あたり。集めなくても罰はない。
export const OPPORTUNITIES: OpportunityDef[] = [
  { id: 'berries', title: '木の実のあたり年', text: '林いちめんに、実がなっている。', work: 'gather', share: 0.85, weight: 10, seasons: ['summer', 'autumn'], reward: { food: 0.9 } },
  { id: 'fish_run', title: '魚の群れ', text: '川が、魚の背で光っている。', work: 'gather', share: 0.8, weight: 10, water: true, seasons: ['spring', 'summer', 'autumn'], reward: { food: 0.8, wisdom: 1 } },
  { id: 'herb_field', title: '薬草の群れ', text: '日あたりのよい斜面に、薬草がしげっている。', work: 'gather', share: 0.75, weight: 7, seasons: ['spring', 'summer'], reward: { wisdom: 1, materials: { herb: 3 } } },
  { id: 'herd', title: '大きな群れ', text: '土けむりを上げて、群れが近くを通る。', work: 'hunt', share: 0.5, weight: 10, reward: { food: 0.6, materials: { hide: 1 } } },
  { id: 'snow_tracks', title: '雪の足あと', text: '新しい雪に、足あとがくっきり残っている。', work: 'hunt', share: 0.45, weight: 9, seasons: ['winter'], reward: { food: 0.6, materials: { hide: 1 } } },
  { id: 'flint_bed', title: '火打ち石の地層', text: 'がけがくずれて、よい石があらわれた。', work: 'craft', share: 0.4, weight: 9, reward: { tools: 3, wisdom: 1 } },
  { id: 'elder_idea', title: '長老のひらめき', text: '「わしに、よい考えがある。手をかしておくれ」', work: 'craft', share: 0.35, weight: 9, reward: { wisdom: 4 } },
  { id: 'long_night', title: '長い夜の手しごと', text: '外は寒い。火のそばで、手を動かすのによい。', work: 'craft', share: 0.45, weight: 8, seasons: ['winter'], reward: { tools: 2, wisdom: 2 } },
  { id: 'strange_tracks', title: '見なれない足あと', text: '知らないだれかが、ここを通ったらしい。', work: 'scout', share: 0.3, weight: 8, reward: { scout: 15, wisdom: 2 } },
  { id: 'old_bones', title: '古い骨の谷', text: '遠くの谷に、大きな骨がねむっているという。', work: 'scout', share: 0.3, weight: 8, reward: { materials: { bone: 3 }, wisdom: 1 } },
  { id: 'frozen_beast', title: '氷づけの獣', text: '氷の中に、大きな影が見えたという。', work: 'scout', share: 0.4, weight: 8, seasons: ['winter'], reward: { food: 0.8, materials: { hide: 1 } } },
  { id: 'hot_spring', title: '湯のわく泉', text: '近くの岩かげから、湯気が立っている。', work: 'rest', share: 0.5, weight: 9, reward: { health: 7, wisdom: 1 } },
  { id: 'star_night', title: '星のふる夜', text: '今夜は、星がいくつも流れるという。', work: 'rest', share: 0.4, weight: 8, reward: { health: 3, wisdom: 3 } },
];
