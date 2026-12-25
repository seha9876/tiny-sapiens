// 形見（SPEC §31）。終わった部族のくらしぶりから候補を作る。渡すのは persistence の meta。
import { KEEPSAKES } from '../data/keepsakes';
import { BALANCE } from '../data/balance';
import { createRng, pick } from './rng';
import type { GameState, KeepsakeDef } from './types';

export function getKeepsakeDef(id: string | undefined): KeepsakeDef | undefined {
  return KEEPSAKES.find((k) => k.id === id);
}

/** そのくらしぶりなら残る形見か。ここにないものは、いつでも候補になる */
const EARNED: Record<string, (s: GameState) => boolean> = {
  black_spear: (s) => Object.values(s.stats.kills).reduce((t, n) => t + (n ?? 0), 0) >= 12,
  seed_basket: (s) => s.stats.births >= 5,
  painted_stone: (s) => s.inventions.length >= 8,
  bone_flute: (s) => s.stats.partnerships >= 1,
  winter_cloak: (s) => s.week >= BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear * 2,
  star_map: (s) => s.chronicle.some((e) => e.kind === 'migration'),
  great_fang: (s) => s.legendsSlain.length >= 1,
  red_handprint: (s) => (s.stats.deepestCave ?? 0) >= 3,
  friend_beads: (s) => s.neighbors.some((n) => n.pact) || s.stats.merges >= 1,
};

const OPTIONS = 3;

/** 終わった部族が残す形見の候補（3 つ）。くらしぶりで残ったものを先に選ぶ。同じ結末なら、いつも同じ */
export function getKeepsakeOptions(state: GameState): KeepsakeDef[] {
  if (state.status === 'playing') return [];
  const rng = createRng(Math.imul(state.seed ^ 0x6a09e667, 0x9e3779b1) ^ state.week);
  const out: KeepsakeDef[] = [];
  const take = (pool: KeepsakeDef[]) => {
    while (out.length < OPTIONS && pool.length > 0) out.push(...pool.splice(pool.indexOf(pick(rng, pool)!), 1));
  };
  take(KEEPSAKES.filter((k) => EARNED[k.id]?.(state)));
  take(KEEPSAKES.filter((k) => !EARNED[k.id]));
  return out;
}

/** その部族の物語を見分ける印（同じ終了画面で選びなおせるように） */
export function keepsakeKey(state: GameState): string {
  return `${state.seed}-${state.difficulty}-${state.week}`;
}
