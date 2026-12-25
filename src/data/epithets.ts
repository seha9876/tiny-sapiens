import type { AnimalId, WorkId } from '../core/types';

/** 異名の条件。rank が高いほうを名乗る（SPEC §3.3） */
export interface EpithetDef {
  id: string;
  name: string;
  /** なぜそう呼ばれるか */
  reason: string;
  rank: number;
  skill?: { work: WorkId; level: number };
  kill?: { animal: AnimalId; count: number };
  /** しとめた獲物の合計 */
  kills?: number;
  weeksWorked?: number;
  /** 伝説の獣をたおした狩りにいた */
  legend?: true;
}

export const EPITHETS: EpithetDef[] = [
  { id: 'legend', name: '伝説を終わらせた者', reason: '伝説の獣をたおした狩りにいた。', rank: 100, legend: true },
  { id: 'tiger', name: '牙を折る者', reason: 'サーベルタイガーをしとめた。', rank: 90, kill: { animal: 'tiger', count: 1 } },
  { id: 'mammoth', name: '大地をゆらす者', reason: 'マンモスを 2 頭しとめた。', rank: 80, kill: { animal: 'mammoth', count: 2 } },
  { id: 'veteran', name: '休まぬ手', reason: '150 週はたらいた。', rank: 70, weeksWorked: 150 },
  { id: 'kills', name: '百の足あとを読む者', reason: '獲物を 25 頭しとめた。', rank: 65, kills: 25 },
  { id: 'bear', name: 'クマをしりぞけし者', reason: 'ホラアナグマを 3 頭しとめた。', rank: 60, kill: { animal: 'bear', count: 3 } },
  { id: 'gather', name: '森の目', reason: '採集の名手になった。', rank: 40, skill: { work: 'gather', level: 5 } },
  { id: 'hunt', name: '風の槍', reason: '狩りの名手になった。', rank: 40, skill: { work: 'hunt', level: 5 } },
  { id: 'craft', name: '石の声を聞く者', reason: '道具づくりの名手になった。', rank: 40, skill: { work: 'craft', level: 5 } },
  { id: 'scout', name: '星を読む者', reason: '偵察の名手になった。', rank: 40, skill: { work: 'scout', level: 5 } },
  { id: 'rabbit', name: 'ウサギの好敵手', reason: 'ウサギを 8 羽しとめた。', rank: 10, kill: { animal: 'rabbit', count: 8 } },
];
