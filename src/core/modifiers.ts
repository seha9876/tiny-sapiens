// 補正（掛け算）とボーナス（足し算）の合計。発明・設備・加護・伝説の獣の戦利品・起源・試練をまとめて見る。
import { BLESSINGS } from '../data/blessings';
import { INVENTIONS } from '../data/inventions';
import { LEGENDS } from '../data/legends';
import { HUNT_STANCES } from '../data/stances';
import { ORIGINS } from '../data/origins';
import { REGIONS } from '../data/regions';
import { STRUCTURES } from '../data/structures';
import { TRIBES } from '../data/tribes';
import { TRIALS } from '../data/trials';
import type { BonusType, EffectSource, GameState, InventionId, ModifierTarget } from './types';

/** 補正のもとになる状態。発明の id の配列だけを渡してもよい */
export type ModSource = Partial<Pick<GameState, 'inventions' | 'camp' | 'blessings' | 'legendsSlain' | 'origin' | 'trials' | 'huntStance' | 'neighbors' | 'region'>>;

/** いま効いている補正のもとを、発明 → 土地 → 設備 → 加護 → 戦利品 → 起源 → 盟約 → 狩りの構え → 試練の順に集める */
function activeSources(src: readonly InventionId[] | ModSource): EffectSource[] {
  if (Array.isArray(src)) return INVENTIONS.filter((i) => src.includes(i.id));
  const s = src as ModSource;
  return [
    ...INVENTIONS.filter((i) => s.inventions?.includes(i.id)),
    ...REGIONS.filter((d) => d.id === s.region?.id).map((d) => d.feature),
    ...STRUCTURES.filter((d) => s.camp?.structures.includes(d.id)),
    ...BLESSINGS.filter((d) => s.blessings?.includes(d.id)),
    ...LEGENDS.filter((d) => s.legendsSlain?.includes(d.id)),
    ...ORIGINS.filter((d) => d.id === s.origin),
    ...TRIBES.filter((d) => s.neighbors?.some((n) => n.pact && n.id === d.id)).map((d) => d.pact),
    ...HUNT_STANCES.filter((d) => d.id === s.huntStance),
    ...TRIALS.filter((d) => s.trials?.includes(d.id)),
  ];
}

/** 効いている補正を target ごとに掛け合わせる */
export function getModifier(src: readonly InventionId[] | ModSource, target: ModifierTarget): number {
  let m = 1;
  for (const e of activeSources(src)) {
    for (const mod of e.modifiers ?? []) if (mod.target === target) m *= mod.mult;
  }
  return m;
}

/** 効いているボーナス（倍率ではない足し込みの効果）を type ごとに合計する */
export function getBonus(src: readonly InventionId[] | ModSource, type: BonusType): number {
  let total = 0;
  for (const e of activeSources(src)) {
    for (const b of e.bonuses ?? []) if (b.type === type) total += b.amount;
  }
  return total;
}
