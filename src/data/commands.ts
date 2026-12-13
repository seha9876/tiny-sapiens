import type { CommandDef } from '../core/types';

export const COMMANDS: CommandDef[] = [
  { id: 'gather', name: '採集', description: '木の実や草の根を集める。安定して食料が手に入る。' },
  { id: 'hunt', name: '狩猟', description: '獲物を追う。大きな収穫もあるけれど、ケガに注意。' },
  { id: 'craft', name: '道具づくり', description: '道具を作って、知恵もためる。' },
  { id: 'rest', name: '休養', description: 'ゆっくり休んで体力を回復する。ケガも治りやすい。' },
  { id: 'scout', name: '移住', description: '新しい土地を探しに行く。ポイントがたまると移住できる。' },
];
