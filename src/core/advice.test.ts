import { describe, expect, it } from 'vitest';
import { getAdvice, getNextGoals, reviewDefeat } from './advice';
import { newGame } from './setup';
import type { AchievementId, GameState } from './types';
import { ACHIEVEMENTS } from '../data/achievements';

const none = { gather: 0, hunt: 0, craft: 0, scout: 0 };

/** 何も言うことがない状態: 食料・道具・土地に余裕がある */
function calm(patch: Partial<GameState> = {}): GameState {
  const s = newGame(1);
  for (const m of s.members) m.health = 90;
  return { ...s, food: 500, tools: 50, wisdom: 0, region: { ...s.region, abundance: 1 }, ...patch };
}

describe('getAdvice（長老の助言）', () => {
  it('余裕があれば何も言わない', () => {
    expect(getAdvice(calm(), { ...none, gather: 3 })).toBeNull();
  });

  it('食料が尽きそうなら、ほかの何より先に言う', () => {
    const a = getAdvice(calm({ food: 1, tools: 0 }), none)!;
    expect(a.tone).toBe('warn');
    expect(a.text).toContain('食べもの');
  });

  it('命にかかわる狩り・疲れ・やせた土地・道具・発明・手あきを知らせる', () => {
    expect(getAdvice(calm({ prey: 'mammoth' }), { ...none, hunt: 3 })!.text).toContain('マンモス');
    const tired = calm();
    const worker = calm();
    const named = worker.members.find((m) => m.named && m.named.job !== 'rest')!;
    named.health = 20;
    expect(getAdvice(worker, { ...none, gather: 3 })!.text).toContain(named.name);
    for (const m of tired.members) if (!m.named) m.health = 20;
    expect(getAdvice(tired, { ...none, gather: 3 })!.text).toContain('休ませたい');
    const poor = calm();
    poor.region.abundance = 0.4;
    expect(getAdvice(poor, { ...none, gather: 3 })!.text).toContain('偵察');
    expect(getAdvice({ ...poor, migrationOptions: [{ ...poor.region, id: 'grassland' }] }, { ...none, gather: 3 })!.text).toContain('移る');
    const found = calm({ migrationOptions: [{ ...poor.region, id: 'grassland' }] });
    for (const m of found.members) if (m.named) m.named.job = 'gather';
    expect(getAdvice(found, { ...none, gather: 3 })).toBeNull();
    expect(getAdvice(found, { ...none, gather: 2, scout: 1 })!.text).toContain('偵察の者に別の仕事');
    found.members.find((m) => m.named)!.named!.job = 'scout';
    expect(getAdvice(found, { ...none, gather: 3 })!.text).toContain('別の仕事');
    expect(getAdvice(calm({ tools: 0 }), { ...none, gather: 3 })!.text).toContain('道具');
    expect(getAdvice(calm({ wisdom: 50 }), { ...none, gather: 3 })!.text).toContain('発明');
    expect(getAdvice(calm(), none)!.text).toContain('手があいている');
  });

  it('終わったゲームでは何も言わず、state も変えない', () => {
    expect(getAdvice(calm({ status: 'lost', food: 0 }), none)).toBeNull();
    const s = calm({ food: 3 });
    const before = structuredClone(s);
    getAdvice(s, none);
    expect(s).toEqual(before);
  });
});

describe('reviewDefeat（敗因のふり返り）', () => {
  it('いちばん多かった死因を出す', () => {
    const death = (text: string) => ({ week: 1, kind: 'death' as const, text });
    const s = calm({ status: 'lost', week: 40, chronicle: [death('アがイノシシにやられて亡くなった。'), death('イが衰弱で亡くなった。'), death('ウが衰弱で亡くなった。')] });
    expect(reviewDefeat(s)).toMatchObject({ cause: '衰弱', count: 2, winter: true });
    expect(reviewDefeat({ ...s, status: 'won' })).toBeNull();
    expect(reviewDefeat({ ...s, chronicle: [] })).toBeNull();
  });
});

describe('getNextGoals（次の目標）', () => {
  it('はじめは冬越えと農耕をすすめ、かなえたものは消える', () => {
    expect(getNextGoals({}).map((g) => g.title)).toEqual(['冬を 1 回越える', '「農耕」で勝つ', '「牧畜」で勝つ']);
    expect(getNextGoals({ first_winter: 1, win_agriculture: 1 })[0]!.title).toBe('「牧畜」で勝つ');
    const all = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, 1])) as Record<AchievementId, number>;
    expect(getNextGoals(all)).toEqual([]);
  });
});
