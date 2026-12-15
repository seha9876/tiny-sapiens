import type { MaterialDef } from '../core/types';

// 素材。狩りの獲物から毛皮と骨、採集から薬草が手に入る（SPEC §4.3）。
export const MATERIALS: MaterialDef[] = [
  { id: 'hide', name: '毛皮', description: '獲物の皮。服や敷物になる。狩りで手に入る。' },
  { id: 'bone', name: '骨', description: '獲物の骨。道具や飾りになる。狩りで手に入る。' },
  { id: 'herb', name: '薬草', description: 'ケガの手当てに使う草。採集で手に入る。' },
];
