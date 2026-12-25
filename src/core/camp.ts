// 野営地の設備（SPEC §14）。今の土地にだけ効き、移住すると失う。
import { BALANCE } from '../data/balance';
import { STRUCTURES } from '../data/structures';
import { record } from './chronicle';
import { getInventionDef, getMaterialDef, getRegionDef } from './defs';
import { findShortMaterial, formatMaterials, getMaterialCosts, spendMaterials, type MaterialCostView } from './materials';
import { addQuestProgress } from './quests';
import type { GameState, LogEntry, MaterialId, StructureDef, StructureId, TurnResult } from './types';

export function getStructureDef(id: StructureId): StructureDef {
  const d = STRUCTURES.find((x) => x.id === id);
  if (!d) throw new Error(`unknown structure: ${id}`);
  return d;
}

/** 今の土地に築ける設備の数 */
export function campSlots(state: Pick<GameState, 'inventions'>): number {
  return BALANCE.camp.slots + (state.inventions.includes('shelter') ? BALANCE.camp.shelterExtra : 0);
}

export function canBuild(state: GameState, id: StructureId): { ok: boolean; reason?: string } {
  const def = STRUCTURES.find((x) => x.id === id);
  if (!def) return { ok: false, reason: '不明な設備' };
  if (state.status !== 'playing') return { ok: false, reason: 'ゲームは終わっている' };
  if (state.camp.structures.includes(id)) return { ok: false, reason: '築いてある' };
  if (def.requires && !state.inventions.includes(def.requires)) return { ok: false, reason: `「${getInventionDef(def.requires).name}」の発明が必要` };
  if (def.water && !getRegionDef(state.region.id).water) return { ok: false, reason: '水辺の土地でだけ築ける' };
  if (state.camp.structures.length >= campSlots(state)) return { ok: false, reason: 'もう場所がない' };
  if (state.camp.builtWeek === state.week) return { ok: false, reason: '築けるのは 1 週に 1 つ' };
  if (def.cost.food && state.food < def.cost.food) return { ok: false, reason: '食料が足りない' };
  if (def.cost.tools && state.tools < def.cost.tools) return { ok: false, reason: '道具が足りない' };
  const short = findShortMaterial(state, def.cost.materials);
  if (short) return { ok: false, reason: `${short.name}が足りない` };
  return { ok: true };
}

export function build(state: GameState, id: StructureId): TurnResult {
  const check = canBuild(state, id);
  if (!check.ok) return { state, log: [{ tone: 'info', text: check.reason ?? '築けない' }] };
  const def = getStructureDef(id);
  const s = structuredClone(state);
  s.food -= def.cost.food ?? 0;
  s.tools -= def.cost.tools ?? 0;
  if (def.cost.materials) spendMaterials(s, def.cost.materials);
  s.camp.structures.push(id);
  s.camp.builtWeek = s.week;
  s.stats.structuresBuilt += 1;
  record(s, 'camp', `${s.region.name}に「${def.name}」を築いた。`);
  const log: LogEntry[] = [{ tone: 'good', text: `「${def.name}」を築いた！（${def.effect}）` }];
  addQuestProgress(s, 'build', 1, log);
  return { state: s, log };
}

/** 移住するとき、設備をたたんで道具と素材の一部を持っていく（state は呼び出し側が所有するコピー） */
export function dismantleCamp(state: GameState, log: LogEntry[]): void {
  if (state.camp.structures.length > 0) {
    const back: Record<MaterialId, number> = { hide: 0, bone: 0, herb: 0 };
    let tools = 0;
    for (const id of state.camp.structures) {
      const cost = getStructureDef(id).cost;
      tools += cost.tools ?? 0;
      for (const [m, n] of Object.entries(cost.materials ?? {}) as [MaterialId, number][]) back[m] += n;
    }
    const keep = BALANCE.camp.migrateRefund;
    tools = Math.floor(tools * keep);
    state.tools += tools;
    for (const m of Object.keys(back) as MaterialId[]) {
      back[m] = Math.floor(back[m] * keep);
      state.materials[m] += back[m];
    }
    const got = [tools > 0 ? `道具 +${tools}` : '', formatMaterials(back)].filter(Boolean).join('・');
    log.push({ tone: 'info', text: `設備をたたんで旅に出た。${got ? `（${got}）` : ''}` });
  }
  // 築いた週は残す（同じ週に、移った先でもう 1 つ築けないように）
  state.camp = { structures: [], builtWeek: state.camp.builtWeek };
}

export interface StructureView {
  id: StructureId;
  name: string;
  description: string;
  effect: string;
  built: boolean;
  ok: boolean;
  reason?: string;
  costs: { key: string; name: string; amount: number; enough: boolean }[];
}

export interface CampView {
  used: number;
  slots: number;
  /** 今すぐ築けるものがあるか（ボタンの印に使う） */
  canBuildAny: boolean;
  structures: StructureView[];
}

/** 野営地シート用 */
export function getCampView(state: GameState): CampView {
  const structures = STRUCTURES.map((def): StructureView => {
    const check = canBuild(state, def.id);
    const built = state.camp.structures.includes(def.id);
    const costs: StructureView['costs'] = [];
    if (def.cost.food) costs.push({ key: 'food', name: '食料', amount: def.cost.food, enough: state.food >= def.cost.food });
    if (def.cost.tools) costs.push({ key: 'tools', name: '道具', amount: def.cost.tools, enough: state.tools >= def.cost.tools });
    const materials: MaterialCostView[] = getMaterialCosts(state, def.cost.materials);
    for (const m of materials) costs.push({ key: m.id, name: getMaterialDef(m.id).name, amount: m.amount, enough: m.enough });
    return { id: def.id, name: def.name, description: def.description, effect: def.effect, built, ok: check.ok, reason: check.ok || built ? undefined : check.reason, costs };
  });
  return { used: state.camp.structures.length, slots: campSlots(state), canBuildAny: structures.some((x) => x.ok), structures };
}
