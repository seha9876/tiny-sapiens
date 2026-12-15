import { MATERIALS } from '../data/materials';
import { getMaterialDef } from './defs';
import type { GameState, MaterialId } from './types';

export type MaterialAmounts = Partial<Record<MaterialId, number>>;

/** 「毛皮 +4・骨 +5」のように、0 より大きい素材だけを並べる。なければ空文字 */
export function formatMaterials(amounts: MaterialAmounts, sign = '+'): string {
  return MATERIALS.filter((m) => (amounts[m.id] ?? 0) > 0)
    .map((m) => `${m.name} ${sign}${amounts[m.id]}`)
    .join('・');
}

/** 足りない素材を 1 つ探す（なければ undefined） */
export function findShortMaterial(
  state: Pick<GameState, 'materials'>,
  need: MaterialAmounts | undefined,
): { id: MaterialId; name: string; need: number } | undefined {
  if (!need) return undefined;
  for (const m of MATERIALS) {
    const n = need[m.id] ?? 0;
    if (n > 0 && state.materials[m.id] < n) return { id: m.id, name: m.name, need: n };
  }
  return undefined;
}

/** 素材を引く（0 未満にはしない） */
export function spendMaterials(state: Pick<GameState, 'materials'>, cost: MaterialAmounts): void {
  for (const m of MATERIALS) {
    const n = cost[m.id] ?? 0;
    if (n > 0) state.materials[m.id] = Math.max(0, state.materials[m.id] - n);
  }
}

export interface MaterialCostView {
  id: MaterialId;
  name: string;
  amount: number;
  /** 持ち数が足りているか */
  enough: boolean;
}

/** UI 用。素材のコストを名前・数・足りているかつきで返す */
export function getMaterialCosts(state: Pick<GameState, 'materials'>, cost: MaterialAmounts | undefined): MaterialCostView[] {
  if (!cost) return [];
  return MATERIALS.filter((m) => (cost[m.id] ?? 0) > 0).map((m) => ({
    id: m.id,
    name: getMaterialDef(m.id).name,
    amount: cost[m.id] ?? 0,
    enough: state.materials[m.id] >= (cost[m.id] ?? 0),
  }));
}
