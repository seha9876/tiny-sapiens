import { describe, expect, it } from 'vitest';
import { collectCodex, getCodexView, newCodexNames, getRunsView, mergeCodex, toRunRecord } from './codex';
import { newGame } from './index';

describe('図鑑', () => {
  it('state から、見つけたものを集める', () => {
    const s = newGame(1);
    s.stats.kills = { deer: 2, bear: 0 };
    s.blessings = ['owl'];
    s.pendingEvent = { id: 'honey' };
    const c = collectCodex(s);
    expect(c.animal).toEqual(['deer']);
    expect(c.region).toEqual([s.region.id]);
    expect(c.blessing).toEqual(['owl']);
    expect(c.story).toEqual(['honey']);
  });

  it('足しても重ならず、増えなければ同じものを返す', () => {
    const a = mergeCodex({}, { animal: ['deer', 'deer', 'nope'] });
    expect(a).toEqual({ animal: ['deer'] });
    expect(mergeCodex(a, { animal: ['deer'] })).toBe(a);
  });

  it('新しく載ったものの名前を出す（できごとは除く）', () => {
    const before = { animal: ['deer'] };
    const after = mergeCodex(before, { animal: ['rabbit'], story: ['honey'] });
    expect(newCodexNames(before, after)).toEqual(['ウサギ']);
    expect(newCodexNames(after, after)).toEqual([]);
  });

  it('全部そろうまで 100% にならない', () => {
    const empty = getCodexView({});
    expect(empty.percent).toBe(0);
    const all = Object.fromEntries(empty.categories.map((c) => [c.id, c.entries.map((e) => e.id)]));
    expect(getCodexView(all).percent).toBe(100);
    expect(getCodexView({ ...all, animal: [] }).percent).toBeLessThan(100);
    // 部族の名前の差し込みが残っていない
    expect(JSON.stringify(getCodexView(all))).not.toMatch(/\{\w+\}/);
  });
});

describe('歴代の部族', () => {
  it('新しい順に並べ、勝った数と最高点を出す', () => {
    const lost = toRunRecord({ ...newGame(1), status: 'lost', week: 20 }, 1);
    const won = toRunRecord({ ...newGame(2), status: 'won', victory: 'village', week: 100 }, 2);
    const v = getRunsView([lost, won]);
    expect(v.runs.map((r) => r.at)).toEqual([2, 1]);
    expect(v.wins).toBe(1);
    expect(v.best).toBe(won.score);
    expect(v.runs[1]!.title).toBe('20週で絶滅');
  });
});
