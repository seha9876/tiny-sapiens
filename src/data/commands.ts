import type { CommandDef } from '../core/types';

export const COMMANDS: CommandDef[] = [
  { id: 'gather', name: '採集', description: '木の実や草の根を集める。安定して食料が手に入る。' },
  { id: 'hunt', name: '狩猟', description: '今週の獲物を追う。大物ほど人数が必要で、危険も大きい。' },
  { id: 'craft', name: '道具づくり', description: '道具を作って、知恵もためる。' },
  { id: 'rest', name: '休養', description: 'ゆっくり休んで体力を回復する。ケガも治りやすい。' },
  { id: 'scout', name: '偵察', description: '新しい土地を探しに行く。ポイントがたまると移住先を選べる。' },
];
