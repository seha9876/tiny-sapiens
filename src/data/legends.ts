import type { HuntStanceId, LegendDef } from '../core/types';

// 伝説の獣（SPEC §18）。何週もかけて追いつめる大物。倒すと、ずっと効く戦利品が手に入る。
export const LEGENDS: LegendDef[] = [
  {
    id: 'great_antler', name: '大角の主', description: '森の木のような角をもつ、巨大なシカ。気高く、すばやい。', animal: 'deer',
    hp: 34, injury: 0.09, fatal: 0.004, food: 45, drops: { hide: 5, bone: 5 },
    trophy: '大角の冠', effect: '子が生まれやすい ×1.3・毎週 健康 +1',
    modifiers: [{ target: 'birth', mult: 1.3 }], bonuses: [{ type: 'healthPerWeek', amount: 1 }],
  },
  {
    id: 'mist_wolf', name: '霧のおさ', description: '霧とともにあらわれる、銀のオオカミ。額に三日月のしるしがある。', animal: 'wolf',
    hp: 36, injury: 0.12, fatal: 0.008, food: 30, drops: { hide: 6, bone: 3 },
    trophy: '三日月の毛皮', effect: '偵察 ×1.4・狩りの成功率 ×1.08',
    modifiers: [{ target: 'scout', mult: 1.4 }, { target: 'huntSuccess', mult: 1.08 }],
  },
  {
    id: 'mountain_bear', name: '山のヌシ', description: '背中に苔のはえた、山のように大きなクマ。', animal: 'bear',
    hp: 46, injury: 0.13, fatal: 0.012, food: 55, drops: { hide: 8, bone: 5 },
    trophy: 'ヌシの爪', effect: '狩りの危険 ×0.75・守りの力 ×1.3',
    modifiers: [{ target: 'huntInjury', mult: 0.75 }, { target: 'raid', mult: 1.3 }],
  },
  {
    id: 'one_eye_tiger', name: '片目の牙', description: '片目に古い傷をもつサーベルタイガー。何人もの狩人をしりぞけてきた。', animal: 'tiger',
    hp: 46, injury: 0.18, fatal: 0.02, food: 30, drops: { hide: 6, bone: 6 },
    trophy: '片目の牙かざり', effect: '狩猟の食料 ×1.1・狩りの成功率 ×1.1',
    modifiers: [{ target: 'hunt', mult: 1.1 }, { target: 'huntSuccess', mult: 1.1 }],
  },
  {
    id: 'stone_back', name: '岩の背', description: '岩のよろいをまとったサイ。歩くだけで、地面がひびわれる。', animal: 'rhino',
    hp: 55, injury: 0.15, fatal: 0.014, food: 65, drops: { hide: 6, bone: 9 },
    trophy: '燃える角', effect: '道具づくり ×1.25・守りの力 ×1.2',
    modifiers: [{ target: 'craft', mult: 1.25 }, { target: 'raid', mult: 1.2 }],
  },
  {
    id: 'white_mammoth', name: '白き王', description: '雪のように白いマンモス。その姿を見た者は、一生語りつぐという。', animal: 'mammoth',
    hp: 64, injury: 0.13, fatal: 0.015, food: 90, drops: { hide: 10, bone: 12 },
    trophy: '白き毛皮', effect: '冬の追加消費 ×0.75・天候の害 ×0.75',
    modifiers: [{ target: 'winterConsumption', mult: 0.75 }, { target: 'weatherDamage', mult: 0.75 }],
  },
];

/** 伝説の獣の、その週のようす。文から読みとって、合う狩りの構え（best）で挑むと有利になる */
export const LEGEND_MOODS: { id: string; best: HuntStanceId; signs: string[] }[] = [
  { id: 'rage', best: 'careful', signs: ['怒りくるって、木をなぎ倒している。', '目が血走り、近づくものに見さかいなくおそいかかる。', '地面をけり、今にも突っこんできそうだ。'] },
  { id: 'calm', best: 'normal', signs: ['あたりを見まわし、こちらの出かたをうかがっている。', '一定の間をあけて、ゆっくり歩いている。', '風のにおいをかぎ、落ちついて身がまえている。'] },
  { id: 'weary', best: 'bold', signs: ['足をひきずり、息があがっている。', '水場にうずくまり、目を閉じている。', '頭を低くたれて、ふらついている。'] },
];
