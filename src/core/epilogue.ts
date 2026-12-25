// 勝ったあとの物語（SPEC §25）。同じ部族を、火が消えるまで見守りつづける。
import { BALANCE } from '../data/balance';
import { wintersSinceVictory } from './modifiers';
import { getCalendar } from './calendar';
import { record } from './chronicle';
import type { GameState, TurnResult } from './types';

/** 勝ったあとの物語の途中か（終わったあとも true） */
export function inEpilogue(state: Pick<GameState, 'epilogueFrom'>): boolean {
  return state.epilogueFrom !== undefined;
}

export function canContinue(state: GameState): boolean {
  return state.status === 'won' && !inEpilogue(state);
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
    yieldPercent: Math.round(BALANCE.epilogue.yieldPerWinter ** winters * 100),
  };
}
