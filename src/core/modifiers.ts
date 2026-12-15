import { INVENTIONS } from '../data/inventions';
import type { BonusType, InventionId, ModifierTarget } from './types';

/** 解放済みの発明の補正を target ごとに掛け合わせる */
export function getModifier(inventions: readonly InventionId[], target: ModifierTarget): number {
  let m = 1;
  for (const inv of INVENTIONS) {
    if (!inventions.includes(inv.id)) continue;
    for (const mod of inv.modifiers) if (mod.target === target) m *= mod.mult;
  }
  return m;
}

/** 解放済みの発明のボーナス（倍率ではない足し込みの効果）を type ごとに合計する */
export function getBonus(inventions: readonly InventionId[], type: BonusType): number {
  let total = 0;
  for (const inv of INVENTIONS) {
    if (!inventions.includes(inv.id)) continue;
    for (const b of inv.bonuses ?? []) if (b.type === type) total += b.amount;
  }
  return total;
}
