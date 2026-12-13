import { INVENTIONS } from '../data/inventions';
import type { InventionId, ModifierTarget } from './types';

/** 解放済みの発明の補正を target ごとに掛け合わせる */
export function getModifier(inventions: readonly InventionId[], target: ModifierTarget): number {
  let m = 1;
  for (const inv of INVENTIONS) {
    if (!inventions.includes(inv.id)) continue;
    for (const mod of inv.modifiers) if (mod.target === target) m *= mod.mult;
  }
  return m;
}
