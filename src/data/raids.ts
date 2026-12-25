import type { RaidApproach, RaidTactic } from '../core/types';

// 略奪の読みあい（SPEC §4.4）。相手の近づき方を文から読みとり、合う迎え撃ち方を選ぶ。
export const RAID_APPROACHES: { id: RaidApproach; signs: string[]; best: RaidTactic; worst: RaidTactic; read: string }[] = [
  {
    id: 'charge', best: 'surround', worst: 'strike', read: 'まっすぐ突っこんでくる',
    signs: ['大声を上げながら、いっせいに坂をかけおりてくる。', '土けむりを立てて、ひとかたまりで走ってくる。', '先頭の大男が吠えると、全員がわき目もふらずに走りだした。'],
  },
  {
    id: 'sneak', best: 'fire', worst: 'surround', read: '暗がりにまぎれて忍びよる',
    signs: ['日が落ちたあと、草むらがあちこちでゆれている。', '鳥がいっせいに飛びたった。姿は見えないが、枝をふむ音がする。', '見はりの者が、闇の中にいくつもの目を見たという。'],
  },
  {
    id: 'siege', best: 'strike', worst: 'fire', read: '遠くからかまえて待つ',
    signs: ['丘の上にずらりと並び、こちらをじっと見おろしている。', '谷の出口にすわりこんで、のんびり槍をといでいる。', '石の届かないところで足を止め、だれかが来るのを待っているようだ。'],
  },
];
