import type { RiteDef } from '../core/types';

// 季節の行事（SPEC §26）。季節ごとに 2 つから 1 つ、季節に 1 回だけ開ける。
export const RITES: RiteDef[] = [
  { id: 'budding', season: 'spring', name: '芽吹きの祭り', description: '花かんむりをかぶって、新しい命を願う。', effect: '子どもの生まれやすさ ×2', modifiers: [{ target: 'birth', mult: 2 }] },
  { id: 'pathfinding', season: 'spring', name: '旅立ちの儀', description: '足に赤い土をぬり、遠くへ行く者を送りだす。', effect: '偵察 ×1.6・採集 ×1.05', modifiers: [{ target: 'scout', mult: 1.6 }, { target: 'gather', mult: 1.05 }] },
  { id: 'hunt_games', season: 'summer', name: '狩りくらべ', description: '槍を投げ、足の速さをきそう。', effect: '狩りの成功率 ×1.12・狩猟の食料 ×1.12', modifiers: [{ target: 'huntSuccess', mult: 1.12 }, { target: 'hunt', mult: 1.12 }] },
  { id: 'star_night', season: 'summer', name: '星をよむ夜', description: '寝ころんで、星に名前をつけていく。', effect: '発明の知恵 ×0.9', modifiers: [{ target: 'researchCost', mult: 0.9 }] },
  { id: 'harvest', season: 'autumn', name: '実りの祭り', description: '歌いながら、みんなで森へ入る。', effect: '採集 ×1.18', modifiers: [{ target: 'gather', mult: 1.18 }] },
  { id: 'smoking', season: 'autumn', name: 'けむりの宴', description: '肉をいぶしながら、夜どおし語りあう。', effect: '腐敗 ×0.3・毎週 健康 +0.5', modifiers: [{ target: 'spoilage', mult: 0.3 }], bonuses: [{ type: 'healthPerWeek', amount: 0.5 }] },
  { id: 'fire_circle', season: 'winter', name: '火を囲む夜', description: '大きな火をたいて、肩を寄せあう。', effect: '毎週 健康 +1.5・天候の害 ×0.6', modifiers: [{ target: 'weatherDamage', mult: 0.6 }], bonuses: [{ type: 'healthPerWeek', amount: 1.5 }] },
  { id: 'ancestor_tale', season: 'winter', name: '祖先の物語', description: '長い夜に、古い話をひとつずつ。', effect: '毎週 知恵 +1.2', bonuses: [{ type: 'wisdomPerWeek', amount: 1.2 }] },
];
