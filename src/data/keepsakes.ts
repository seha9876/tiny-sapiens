import type { KeepsakeDef } from '../core/types';

// 形見（SPEC §31）。部族の物語が終わったとき、そのくらしぶりから候補が出て、1 つが次の部族に渡る。
// icon は絵の id の手がかり（UI が Sprite に置きかえる）。
export const KEEPSAKES: KeepsakeDef[] = [
  { id: 'clay_doll', name: '土の人形', story: 'だれかが、子どものために作った小さな人形。', effect: '毎週 健康 +0.4', icon: 'birth', bonuses: [{ type: 'healthPerWeek', amount: 0.4 }] },
  { id: 'ember_pot', name: '火種のつぼ', story: '灰の下で、まだ赤く光っていた。', effect: '最初の食料 +15', icon: 'food', start: { food: 15 } },
  { id: 'worn_axe', name: '手になじむ石斧', story: '何人もの手をわたって、つるつるになった柄。', effect: '最初の道具 +3', icon: 'craft', start: { tools: 3 } },
  { id: 'black_spear', name: '黒い槍先', story: '数えきれない獲物をしとめた、黒曜石の槍先。', effect: '狩りの成功率 ×1.06', icon: 'hunt', modifiers: [{ target: 'huntSuccess', mult: 1.06 }] },
  { id: 'seed_basket', name: '種のかご', story: 'かごの底に、来年のための種がのこっていた。', effect: '採集 ×1.05', icon: 'gather', modifiers: [{ target: 'gather', mult: 1.05 }] },
  { id: 'painted_stone', name: '絵のある石', story: '小さな石に、びっしりと印が刻まれている。', effect: '最初の知恵 +8', icon: 'wisdom', start: { wisdom: 8 } },
  { id: 'bone_flute', name: '骨の笛', story: 'ふたりで吹くと、音がきれいに重なるという。', effect: '子が生まれやすい ×1.15', icon: 'bone', modifiers: [{ target: 'birth', mult: 1.15 }] },
  { id: 'winter_cloak', name: '冬の外套', story: 'いくつもの冬を越えた、継ぎはぎだらけの外套。', effect: '天候の害 ×0.8・冬の追加消費 ×0.93', icon: 'hide', modifiers: [{ target: 'weatherDamage', mult: 0.8 }, { target: 'winterConsumption', mult: 0.93 }] },
  { id: 'star_map', name: '星の地図', story: '皮にあけた小さな穴が、星のならびになっている。', effect: '偵察 ×1.3', icon: 'scout', modifiers: [{ target: 'scout', mult: 1.3 }] },
  { id: 'great_fang', name: '大きな牙', story: '伝説の獣のものだと、みんなが言う。', effect: '狩猟の食料 ×1.07', icon: 'legend', modifiers: [{ target: 'hunt', mult: 1.07 }] },
  { id: 'red_handprint', name: '赤い手形', story: '洞窟の奥で写しとった、はるか昔の手のあと。', effect: '毎週 知恵 +0.35', icon: 'cave', bonuses: [{ type: 'wisdomPerWeek', amount: 0.35 }] },
  { id: 'friend_beads', name: '友のかざり玉', story: 'よその部族の色の玉が、ひとつずつ通してある。', effect: '最初の毛皮 +4・骨 +4', icon: 'tribe', start: { hide: 4, bone: 4 } },
];
