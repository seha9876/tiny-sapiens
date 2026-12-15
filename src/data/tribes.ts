import type { Temperament, TribeDef } from '../core/types';

// 近くの部族（SPEC §4.4）。偵察で出会う。旗の色は絵（icon.tribe）に使う。
export const TRIBES: TribeDef[] = [
  {
    id: 'river_folk', name: '川の民', description: '川のほとりで魚をとってくらす、人なつっこい部族。',
    temperament: 'friendly', likes: 'hide', strength: 6, initialRelation: 20, baseline: 20, color: '#4f9ed8',
  },
  {
    id: 'stone_clan', name: '石の一族', description: '岩山で石を削ってくらす、口数の少ない部族。',
    temperament: 'wary', likes: 'bone', strength: 8, initialRelation: 0, baseline: 0, color: '#8d8a82',
  },
  {
    id: 'wolf_fang', name: '狼の牙', description: 'オオカミの牙を首にさげた、気の荒い部族。',
    temperament: 'warlike', likes: 'hide', strength: 10, initialRelation: -30, baseline: -30, color: '#b8452f',
  },
  {
    id: 'shell_traders', name: '貝の商人', description: '海辺の貝を持って、あちこちをまわる部族。',
    temperament: 'merchant', likes: 'herb', strength: 5, initialRelation: 10, baseline: 10, color: '#e0a23a',
  },
];

export const TEMPERAMENT_LABELS: Record<Temperament, string> = {
  friendly: '友好',
  wary: '用心深い',
  warlike: '好戦的',
  merchant: '商い好き',
};
