// 語りつがれる物語（SPEC §12.5）のテスト
import { describe, expect, it } from 'vitest';
import { newGame } from './setup';
import { getTale } from './tale';
import type { GameState } from './types';

const ended = (patch: Partial<GameState> = {}): GameState => ({ ...newGame(1), status: 'lost', week: 20, ...patch });

describe('語りつがれる物語', () => {
  it('終わるまでは空。何もなくても、はじめと終わりがある', () => {
    expect(getTale(newGame(1))).toEqual([]);
    const t = getTale(ended({ members: [] }));
    expect(t.length).toBeGreaterThanOrEqual(2);
    expect(t.at(-1)).toContain('1 年');
  });

  it('したことが物語になる。長くても 6 つまで', () => {
    const s = ended({ status: 'won', week: 120, tribeName: 'ほしのたみ', legendsSlain: ['great_antler'] });
    s.stats = { ...s.stats, deepestCave: 6, perfectWinters: 2, births: 8, deaths: 3, kills: { mammoth: 2 }, merges: 1 };
    s.chronicle.push({ week: 30, kind: 'migration', text: '湖のほとりへ移り住んだ。' });
    const t = getTale(s);
    expect(t).toHaveLength(6);
    expect(t[0]).toContain('ほしのたみ');
    expect(t.join()).toContain('大角の主');
    expect(t.at(-1)).toContain('3 年目');
    expect(t.join()).not.toMatch(/undefined|NaN/);
  });

  it('誰も残らなかった部族は、最後の名手の名を語る', () => {
    const s = ended({ members: [] });
    s.chronicle.push({ week: 19, kind: 'death', text: '「風の足」ククダ（30 歳）が寿命で亡くなった。偵察 Lv4 の名手だった。' });
    expect(getTale(s).join()).toContain('「風の足」ククダの名は');
  });
});
