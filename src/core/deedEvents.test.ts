// 部族のしてきたことが返ってくるできごと（SPEC §8.1）のテスト
import { describe, expect, it } from 'vitest';
import { DEED_EVENTS } from '../data/deedEvents';
import { clampAssignments } from './commands';
import { getPendingEvent, meetsCondition, resolveEvent } from './events';
import { newGame } from './setup';
import type { GameState } from './types';

const plan = { gather: 1, hunt: 0, craft: 0, scout: 0 };
const ids = (s: GameState) => DEED_EVENTS.filter((e) => meetsCondition(s, e.condition, clampAssignments(s, plan) as never)).map((e) => e.id);
const base = (patch: Partial<GameState> = {}): GameState => ({ ...newGame(2), week: 20, food: 50, ...patch });

describe('してきたことのできごと', () => {
  it('何もしていなければ起きない', () => {
    expect(ids(base())).toEqual([]);
  });

  it('形見・洞窟・伝説・食事で起きる', () => {
    expect(ids(base({ keepsake: 'bone_flute' }))).toEqual(['deed_keepsake']);
    expect(ids(base({ meal: 'plenty' }))).toEqual(['deed_full_belly']);
    expect(ids(base({ legendsSlain: ['mist_wolf'] }))).toEqual(['deed_legend_song', 'deed_legend_cub']);
    const s = base();
    s.stats.deepestCave = 6;
    expect(ids(s)).toContain('deed_cave_voice');
  });

  it('名前が文に入り、一度きりで、つづきは時間をおいて起きる', () => {
    const s = base({ keepsake: 'bone_flute', pendingEvent: { id: 'deed_keepsake' } });
    expect(getPendingEvent(s)!.text).toContain('骨の笛');
    const after = resolveEvent(s, 0).state;
    expect(ids(after)).toEqual([]);
    expect(ids({ ...after, week: 60 })).toEqual(['deed_keepsake_2']);
    const song = getPendingEvent(base({ legendsSlain: ['mist_wolf'], pendingEvent: { id: 'deed_legend_song' } }))!;
    expect(song.title).toBe('霧のおさの歌');
  });
});
