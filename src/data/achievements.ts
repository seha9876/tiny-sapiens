import type { AchievementId } from '../core/types';

export interface AchievementDef {
  id: AchievementId;
  name: string;
  description: string;
}

/** 実績の定義（SPEC §12.3）。この並びで AchievementsSheet に出す */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_winter', name: 'はじめての冬越え', description: '冬を 1 回越えた。' },
  { id: 'three_winters', name: '三度の冬', description: '冬を 3 回越えた。' },
  { id: 'perfect_winter', name: '誰も欠けない冬', description: '誰も亡くさずに冬を越えた。' },
  { id: 'mammoth', name: 'マンモスの狩人', description: 'マンモスをしとめた。' },
  { id: 'mammoth10', name: 'マンモスの王', description: 'マンモスを 10 頭しとめた。' },
  { id: 'tiger', name: '牙をこえて', description: 'サーベルタイガーをしとめた。' },
  { id: 'big_family', name: '大家族', description: '人口が 20 人になった。' },
  { id: 'master', name: '名手', description: 'ネームドの腕前が Lv5 になった。' },
  { id: 'partners', name: '相棒', description: '相棒ができた。' },
  { id: 'heir', name: '受け継がれる腕', description: '腕前を子が受け継いだ。' },
  { id: 'win_agriculture', name: '農耕の民', description: '農耕で勝った。' },
  { id: 'win_pastoralism', name: '牧畜の民', description: '牧畜で勝った。' },
  { id: 'win_village', name: 'はじまりの村', description: '村づくりで勝った。' },
  { id: 'win_alliance', name: 'ひとつの輪', description: '大集会で勝った。' },
  { id: 'fast', name: '駆け足の文明', description: '120 週より前に勝った。' },
  { id: 'hard_win', name: 'きびしい世界で', description: 'きびしいで勝った。' },
  { id: 'merge', name: 'ひとつの部族', description: 'ほかの部族と合流した。' },
  { id: 'defender', name: '守り抜く', description: '略奪を迎え撃って追い払った。' },
  { id: 'legend', name: '語りつがれる狩り', description: '伝説の獣をたおした。' },
  { id: 'legend_all', name: '伝説をこえて', description: '1 つの部族で、伝説の獣を 4 頭たおした。' },
  { id: 'builder', name: 'くらしの場所', description: '1 つの土地に設備を 3 つ築いた。' },
  { id: 'wishes', name: 'かなえる部族', description: '1 つの部族で、季節の願いを 6 つかなえた。' },
  { id: 'blessed', name: '祖霊とともに', description: '祖霊の加護を 3 つ授かった。' },
  { id: 'harsh_winter', name: '氷をこえて', description: '大雪・厳寒・獣の冬を越えた。' },
  { id: 'lightning', name: 'ひらめきの民', description: '90 週より前に勝った。' },
  { id: 'last_two_win', name: 'ふたりからはじまる', description: '「さいごのふたり」で勝った。' },
  { id: 'epilogue_ten', name: '十年の火', description: '勝ったあとも見守りつづけ、10 年目を越えた。' },
  { id: 'festival', name: '祭りの民', description: '1 つの部族で、季節の行事を 8 回開いた。' },
  { id: 'warmth_five', name: '氷とくらす', description: '寒さへの工夫を 5 段重ねた。' },
  { id: 'codex_half', name: '見聞きの半ば', description: '図鑑の半分を見つけた。' },
  { id: 'codex_all', name: 'すべてを見た部族', description: '図鑑をすべて見つけた。' },
  { id: 'scenario_one', name: '短い物語', description: 'シナリオを 1 つ達成した。' },
  { id: 'scenario_star', name: '三つ星', description: 'シナリオを ★3 で達成した。' },
  { id: 'scenario_all', name: '語り部の宝', description: '9 つのシナリオを、すべて達成した。' },
  { id: 'cave_deep', name: 'はじまりの壁画', description: '洞窟のいちばん奥にたどりついた。' },
  { id: 'bonded', name: '祖霊の輪', description: '加護の結びを 2 つ目ざめさせた。' },
  { id: 'opportunist', name: '風をよむ者', description: '1 回の物語で、好機を 12 回つかんだ。' },
  { id: 'dream_five', name: '夢みる部族', description: 'ひとつの部族で、ネームドの夢を 5 つかなえた。' },
  { id: 'contest_master', name: 'わざの達人', description: 'わざくらべで、13 点以上をとった。' },
  { id: 'track_perfect', name: '森の目', description: '足あとたどりで、一度もまちがえなかった。' },
  { id: 'knap_perfect', name: '名人の刃', description: '石割りで、最高の刃を作った。' },
  { id: 'berry_perfect', name: 'かごがいっぱい', description: '木の実つみで、最高の出来になった。' },
  { id: 'spear_perfect', name: '百発百中', description: '槍投げで、3 本すべて当てた。' },
  { id: 'trial_one', name: '試練をこえて', description: '試練を 1 つ以上重ねて勝った。' },
  { id: 'trial_all', name: '氷河の伝説', description: '試練をすべて重ねて勝った。' },
];
