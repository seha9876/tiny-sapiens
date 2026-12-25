import { describe, expect, it } from 'vitest';
import { newGame } from './index';
import { buildMural } from './mural';

describe('壁画', () => {
  it('最大 9 場面を古い順に選び、種類がかたよらない', () => {
    const s = newGame(1);
    s.chronicle = [
      { week: 0, kind: 'founding', text: 'はじまり' },
      ...Array.from({ length: 20 }, (_, i) => ({ week: i + 1, kind: 'birth' as const, text: `子${i}が生まれた。` })),
      { week: 30, kind: 'hunt', text: '狩人たちがマンモスをしとめた！' },
      { week: 50, kind: 'legend', text: '狩人たちが、伝説の獣「山のヌシ」をたおした！' },
    ];
    const m = buildMural(s);
    expect(m.scenes).toHaveLength(9);
    expect(m.scenes[0]!.kind).toBe('founding');
    expect(m.scenes.map((x) => x.week)).toEqual([...m.scenes.map((x) => x.week)].sort((a, b) => a - b));
    expect(m.scenes.find((x) => x.kind === 'hunt')!.animal).toBe('mammoth');
    expect(m.scenes.find((x) => x.kind === 'legend')!.legend).toBe('mountain_bear');
    expect(m.hands).toBe(s.members.length);
  });

  it('全滅したら、いちばん多かったときの人数ぶんの手形になる', () => {
    const s = newGame(1);
    expect(buildMural({ ...s, members: [], stats: { ...s.stats, peakPopulation: 40 } }).hands).toBe(24);
  });
});
