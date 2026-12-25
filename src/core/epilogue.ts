// 勝ったあとの物語（SPEC §25）。同じ部族を、火が消えるまで見守りつづける。
import { BALANCE } from '../data/balance';
import { findShortMaterial, getMaterialCosts, spendMaterials, type MaterialCostView } from './materials';
import { earthYield, wintersSinceVictory } from './modifiers';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import type { GameState, TurnResult } from './types';

/** 勝ったあとの物語の途中か（終わったあとも true） */
export function inEpilogue(state: Pick<GameState, 'epilogueFrom'>): boolean {
  return state.epilogueFrom !== undefined;
}

export function canContinue(state: GameState): boolean {
  return state.status === 'won' && !state.scenario && !inEpilogue(state);
}

/** 勝った部族で、つづきを始める。得点や歴代の記録は、勝ったときのまま変わらない */
export function continueAfterVictory(state: GameState): TurnResult {
  if (!canContinue(state)) return { state, log: [] };
  const s = structuredClone(state);
  s.status = 'playing';
  s.epilogueFrom = s.week;
  record(s, 'founding', '新しい時代の暮らしが、はじまった。');
  return {
    state: s,
    log: [
      { tone: 'good', text: '新しい時代の暮らしが、はじまった。この部族の火が消えるまで、見守りつづけよう。' },
      { tone: 'info', text: '大地は、冬を越えるたびに冷え、実りが減っていく。まだの「新しい時代」の発明が、暮らしを助けてくれる。' },
    ],
  };
}

export interface EpilogueView {
  /** 部族がはじまってからの年 */
  year: number;
  /** 勝ってからの週 */
  weeksSince: number;
  /** 勝ってから越えた冬 */
  winters: number;
  /** 大地の実りの割合（%） */
  yieldPercent: number;
}

export function getEpilogueView(state: GameState): EpilogueView | null {
  if (state.epilogueFrom === undefined) return null;
  const winters = wintersSinceVictory(state);
  return {
    year: getCalendar(state.week).year,
    weeksSince: state.week - state.epilogueFrom,
    winters,
    yieldPercent: Math.round(earthYield(state) * 100),
  };
}

export interface WarmthView {
  level: number;
  wisdom: number;
  wisdomEnough: boolean;
  materials: MaterialCostView[];
  /** 1 段で実りが何 % 増えるか */
  gainPercent: number;
  ok: boolean;
  reason?: string;
}

function warmthCost(level: number) {
  const W = BALANCE.epilogue.warmth;
  return { wisdom: Math.round(W.wisdom * W.growth ** level), materials: { hide: W.hide * (level + 1), bone: W.bone * (level + 1) } };
}

/** 寒さへの工夫（何度でも重ねられるが、だんだん高くなる）。勝ったあとの物語でなければ null */
export function getWarmthView(state: GameState): WarmthView | null {
  if (!inEpilogue(state)) return null;
  const level = state.warmth ?? 0;
  const cost = warmthCost(level);
  const short = findShortMaterial(state, cost.materials);
  const reason = state.status !== 'playing' ? 'ゲームは終わっている'
    : state.wisdom < cost.wisdom ? '知恵が足りない'
    : short ? `${short.name}が足りない`
    : undefined;
  return {
    level,
    wisdom: cost.wisdom,
    wisdomEnough: state.wisdom >= cost.wisdom,
    materials: getMaterialCosts(state, cost.materials),
    gainPercent: Math.round((BALANCE.epilogue.warmth.yieldMult - 1) * 100),
    ok: reason === undefined,
    reason,
  };
}

export function improveWarmth(state: GameState): TurnResult {
  const v = getWarmthView(state);
  if (!v?.ok) return { state, log: [] };
  const s = structuredClone(state);
  const cost = warmthCost(v.level);
  s.wisdom -= cost.wisdom;
  spendMaterials(s, cost.materials);
  s.warmth = v.level + 1;
  record(s, 'invention', `寒さへの工夫を重ねた（${s.warmth} 段目）。`);
  return { state: s, log: [{ tone: 'good', text: `寒さへの工夫を重ねた！ 大地の実りが、もとの ${getEpilogueView(s)!.yieldPercent}% になった。` }] };
}
