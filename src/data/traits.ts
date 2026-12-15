// 性格のマスタ（SPEC §3.2）。倍率は「なければ ×1」。
import type { TraitDef } from '../core/types';

export const TRAITS: TraitDef[] = [
  {
    id: 'brave', name: '勇敢', description: '狩りで頼もしいが、危ない目にもあいやすい。',
    work: { hunt: 1.15 }, risk: 1.3,
  },
  {
    id: 'careful', name: '慎重', description: '危ない目にあいにくいが、狩りの働きはやや控えめ。',
    work: { hunt: 0.9 }, risk: 0.6,
  },
  {
    id: 'diligent', name: '働き者', description: 'どの仕事もよく働き、働いても疲れにくい。',
    work: { gather: 1.05, hunt: 1.05, craft: 1.05, scout: 1.05 }, fatigue: 0.5,
  },
  {
    id: 'glutton', name: '食いしん坊', description: '採集が得意だが、食べる量も多い。',
    work: { gather: 1.2 }, foodUse: 1.4,
  },
  {
    id: 'scholar', name: '物知り', description: '道具づくりが得意。老人になると長老の知恵が倍になる。',
    work: { craft: 1.2 }, elderWisdom: 2,
  },
  {
    id: 'swift', name: '俊足', description: '偵察が得意で、狩りもやや得意。',
    work: { scout: 1.4, hunt: 1.05 },
  },
];
