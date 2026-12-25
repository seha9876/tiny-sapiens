// ターンの前後をくらべた、結果シートの見出し用の要約（SPEC §20）。UI では計算しない。
import type { GameState } from './types';

export interface TurnDelta {
  key: 'population' | 'food' | 'tools' | 'wisdom';
  name: string;
  before: number;
  after: number;
  /** 小数 1 桁 */
  delta: number;
}

const KEYS: { key: TurnDelta['key']; name: string; get: (s: GameState) => number }[] = [
  { key: 'population', name: '人口', get: (s) => s.members.length },
  { key: 'food', name: '食料', get: (s) => s.food },
  { key: 'tools', name: '道具', get: (s) => s.tools },
  { key: 'wisdom', name: '知恵', get: (s) => s.wisdom },
];

export function summarizeTurn(before: GameState, after: GameState): TurnDelta[] {
  return KEYS.map(({ key, name, get }) => {
    const a = get(before);
    const b = get(after);
    return { key, name, before: Math.floor(a), after: Math.floor(b), delta: Math.round((b - a) * 10) / 10 };
  });
}
