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
  { id: 'fast', name: '駆け足の文明', description: '120 週より前に勝った。' },
  { id: 'hard_win', name: 'きびしい世界で', description: 'きびしいで勝った。' },
  { id: 'merge', name: 'ひとつの部族', description: 'ほかの部族と合流した。' },
  { id: 'defender', name: '守り抜く', description: '略奪を迎え撃って追い払った。' },
];
