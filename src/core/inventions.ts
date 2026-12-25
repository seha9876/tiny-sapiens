import { INVENTION_TIERS, INVENTIONS, VICTORIES } from '../data/inventions';
import { record } from './chronicle';
import { getInventionDef } from './defs';
import { difficultyOf } from './difficulty';
import { findShortMaterial, getMaterialCosts, spendMaterials, type MaterialAmounts, type MaterialCostView } from './materials';
import { getModifier, type ModSource } from './modifiers';
import { addQuestProgress } from './quests';
import type { Difficulty, GameState, InventionId, LogEntry, TurnResult, VictoryId } from './types';

export interface ResearchCost {
  /** 実際に必要な知恵（割引をふくむ） */
  wisdom: number;
  /** 割引の元の知恵 */
  baseWisdom: number;
  /** 割引が効いているか */
  discounted: boolean;
  materials: MaterialAmounts | undefined;
}

/** 発明の実際のコスト。割引のフラグが立っていれば知恵のコストに mult を、さらに難易度の倍率と、加護などの補正を掛ける（切り上げ。素材は割り引かない） */
export function getResearchCost(state: Pick<GameState, 'flags'> & { difficulty?: Difficulty } & ModSource, id: InventionId): ResearchCost {
  const def = getInventionDef(id);
  const discounted = !!def.discount && state.flags.includes(def.discount.flag);
  // 割引と難易度の倍率を続けて掛け、最後に切り上げる（浮動小数の誤差で 1 増えないよう丸めてから）
  const raw = def.cost * (discounted ? def.discount!.mult : 1) * difficultyOf(state).research * getModifier(state, 'researchCost');
  const wisdom = Math.ceil(Math.round(raw * 1e6) / 1e6);
  return { wisdom, baseWisdom: def.cost, discounted, materials: def.materials };
}

export function canResearch(state: GameState, id: InventionId): { ok: boolean; reason?: string } {
  const def = INVENTIONS.find((i) => i.id === id);
  if (!def) return { ok: false, reason: '不明な発明' };
  if (state.inventions.includes(id)) return { ok: false, reason: '発明済み' };
  if (def.requires.some((r) => !state.inventions.includes(r))) return { ok: false, reason: '前提の発明が必要' };
  if (def.minPopulation !== undefined && state.members.length < def.minPopulation) {
    return { ok: false, reason: `人口が ${def.minPopulation} 人必要` };
  }
  const cost = getResearchCost(state, id);
  if (state.wisdom < cost.wisdom) return { ok: false, reason: '知恵が足りない' };
  const short = findShortMaterial(state, cost.materials);
  if (short) return { ok: false, reason: `${short.name}が足りない` };
  if (state.status !== 'playing') return { ok: false, reason: 'ゲームは終わっている' };
  return { ok: true };
}

export function research(state: GameState, id: InventionId): TurnResult {
  const check = canResearch(state, id);
  if (!check.ok) return { state, log: [{ tone: 'info', text: check.reason ?? '発明できない' }] };
  const def = getInventionDef(id);
  const cost = getResearchCost(state, id);
  const s = structuredClone(state);
  s.wisdom -= cost.wisdom;
  if (cost.materials) spendMaterials(s, cost.materials);
  s.inventions.push(id);
  const log: LogEntry[] = [{ tone: 'good', text: `「${def.name}」を発明した！` }];
  if (def.victory && s.epilogueFrom === undefined) {
    s.status = 'won';
    s.victory = def.victory;
    record(s, 'invention', `『${def.name}』を発明し、部族は新しい時代へ踏み出した。`);
    log.push({ tone: 'good', text: '部族は新しい時代へ踏み出した。おめでとう！' });
  } else {
    record(s, 'invention', `『${def.name}』を発明した。`);
    addQuestProgress(s, 'research', 1, log);
  }
  return { state: s, log };
}

/** 結果画面の見出しと文 */
export function getVictoryInfo(victory: VictoryId): { title: string; text: string } {
  return VICTORIES[victory];
}

// ---------- InventionSheet 用 ----------

export type InventionStatus = 'unlocked' | 'ready' | 'locked';

export interface InventionView {
  id: InventionId;
  name: string;
  description: string;
  /** 実際に必要な知恵（割引をふくむ） */
  wisdomCost: number;
  baseWisdomCost: number;
  discounted: boolean;
  /** 持っている知恵で足りるか */
  wisdomEnough: boolean;
  materials: MaterialCostView[];
  requires: { id: InventionId; name: string; done: boolean }[];
  minPopulation?: number;
  status: InventionStatus;
  /** 発明できない理由（status が locked のとき） */
  reason?: string;
  /** 勝利の発明なら勝ち方 */
  victory: VictoryId | null;
}

export interface InventionTier {
  tier: number;
  title: string;
  inventions: InventionView[];
}

/** 発明シートに並べるデータ。段ごとの見出しと、各発明の表示情報 */
export function getInventionTree(state: GameState): InventionTier[] {
  return INVENTION_TIERS.map(({ tier, title }) => ({
    tier,
    title,
    inventions: INVENTIONS.filter((i) => i.tier === tier).map((def): InventionView => {
      const unlocked = state.inventions.includes(def.id);
      const check = canResearch(state, def.id);
      const cost = getResearchCost(state, def.id);
      return {
        id: def.id,
        name: def.name,
        description: def.description,
        wisdomCost: cost.wisdom,
        baseWisdomCost: cost.baseWisdom,
        discounted: cost.discounted,
        wisdomEnough: state.wisdom >= cost.wisdom,
        materials: getMaterialCosts(state, cost.materials),
        requires: def.requires.map((r) => ({ id: r, name: getInventionDef(r).name, done: state.inventions.includes(r) })),
        minPopulation: def.minPopulation,
        status: unlocked ? 'unlocked' : check.ok ? 'ready' : 'locked',
        reason: unlocked || check.ok ? undefined : check.reason,
        victory: def.victory ?? null,
      };
    }),
  }));
}

/** 上の帯に出す「次の発明」の短い文。前提と人口を満たす、いちばん安いものを選ぶ。なければ null */
export function getNextInventionText(state: GameState): string | null {
  const next = INVENTIONS
    .filter((d) => !state.inventions.includes(d.id) && d.requires.every((r) => state.inventions.includes(r)) && state.members.length >= (d.minPopulation ?? 0))
    .map((def) => ({ def, cost: getResearchCost(state, def.id) }))
    .sort((a, b) => a.cost.wisdom - b.cost.wisdom)[0];
  if (!next) return null;
  const left = next.cost.wisdom - state.wisdom;
  if (left > 0) return `${next.def.name}まで ${Math.ceil(left)}`;
  const short = findShortMaterial(state, next.cost.materials);
  return short ? `${next.def.name}に${short.name}不足` : `${next.def.name}が発明できる`;
}
