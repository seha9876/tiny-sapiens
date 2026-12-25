import type { Temperament, TribeDef } from '../core/types';

// 近くの部族（SPEC §4.4）。偵察で出会う。旗の色は絵（icon.tribe）に使う。
export const TRIBES: TribeDef[] = [
  {
    id: 'river_folk', name: '川の民', description: '川のほとりで魚をとってくらす、人なつっこい部族。',
    temperament: 'friendly', likes: 'hide', strength: 6, initialRelation: 20, baseline: 20, color: '#4f9ed8',
    pact: { effect: '採集 ×1.06', modifiers: [{ target: 'gather', mult: 1.06 }] },
  },
  {
    id: 'stone_clan', name: '石の一族', description: '岩山で石を削ってくらす、口数の少ない部族。',
    temperament: 'wary', likes: 'bone', strength: 8, initialRelation: 0, baseline: 0, color: '#8d8a82',
    pact: { effect: '道具づくり ×1.12', modifiers: [{ target: 'craft', mult: 1.12 }] },
  },
  {
    id: 'wolf_fang', name: '狼の牙', description: 'オオカミの牙を首にさげた、気の荒い部族。',
    temperament: 'warlike', likes: 'hide', strength: 10, initialRelation: -30, baseline: -30, color: '#b8452f',
    pact: { effect: '狩りの成功率 ×1.08・守りの力 ×1.3', modifiers: [{ target: 'huntSuccess', mult: 1.08 }, { target: 'raid', mult: 1.3 }] },
  },
  {
    id: 'shell_traders', name: '貝の商人', description: '海辺の貝を持って、あちこちをまわる部族。',
    temperament: 'merchant', likes: 'herb', strength: 5, initialRelation: 10, baseline: 10, color: '#e0a23a',
    pact: { effect: '発明の知恵 ×0.95', modifiers: [{ target: 'researchCost', mult: 0.95 }] },
  },
];

export const TEMPERAMENT_LABELS: Record<Temperament, string> = {
  friendly: '友好',
  wary: '用心深い',
  warlike: '好戦的',
  merchant: '商い好き',
};
