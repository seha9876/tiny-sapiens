// 石割り（SPEC §35）。道具づくりの前に、石を打って刃を作る。強く打つほど鋭くなるが、打ちすぎると割れる。
// 石のねばり（何回ぶんの負担にたえるか）はかくれていて、音で見当をつける。運の目もここで決め、画面は打ち方を渡すだけ。
import { BALANCE } from '../data/balance';
import { headcount, type ClampedAssignments } from './commands';
import { skillPupils, teachBySkill, weeksUntilSkill } from './crafts';
import { createRng, int } from './rng';
import type { GameState } from './types';

const K = BALANCE.knapping;

export type KnapBlow = 'soft' | 'hard';

interface KnapPlan {
  toughness: number;
  /** 打つ順ごとの、打ち方べつの負担 */
  strain: Record<KnapBlow, number>[];
}

export interface KnapState {
  sharp: number;
  broken: boolean;
  /** 割れたか、打てる回数を使いきった */
  over: boolean;
  blowsLeft: number;
  /** 0〜3。石から聞こえる音のあやうさ */
  danger: number;
  sound: string;
  /** 出来 0〜3。割れたら 0 */
  grade: number;
}

export interface KnapView {
  /** 最高の出来なら経験を積むネームド */
  pupils: string[];
  weeksLeft: number;
  blows: Record<KnapBlow, number>;
  grades: { sharp: number; effect: string }[];
}

const SOUNDS = ['カーン。すんだ、いい音だ', 'コン。まだまだ、いけそうだ', 'ゴッ。音が、にぶくなってきた', 'ミシッ……。いやな音がする'];

/** その週の石。同じ週なら、いつも同じ */
function knapPlan(state: Pick<GameState, 'seed' | 'week' | 'difficulty'>): KnapPlan {
  const rng = createRng(Math.imul(state.seed ^ 0x1b873593, 0x9e3779b1) ^ Math.imul(state.week + 1, 0xc2b2ae35));
  // そっと打つだけなら割れないところは、どの難易度でも守る
  const toughness = Math.max(K.blows, int(rng, K.toughness[0], K.toughness[1]) + K.toughnessBonus[state.difficulty]);
  const strain = Array.from({ length: K.blows }, () => ({ soft: int(rng, K.soft.strain[0], K.soft.strain[1]), hard: int(rng, K.hard.strain[0], K.hard.strain[1]) }));
  return { toughness, strain };
}

/** ここまでの打ち方から、いまの石のようすを出す。割れたあとの打ち方は数えない */
export function knapState(state: Pick<GameState, 'seed' | 'week' | 'difficulty'>, blows: readonly KnapBlow[]): KnapState {
  const plan = knapPlan(state);
  let sharp = 0;
  let strain = 0;
  let used = 0;
  for (const b of blows.slice(0, K.blows)) {
    if (strain > plan.toughness) break;
    strain += plan.strain[used]![b];
    sharp += K[b].sharp;
    used++;
  }
  const broken = strain > plan.toughness;
  const margin = plan.toughness - strain;
  const danger = K.dangerMargins.filter((m) => margin <= m).length;
  return {
    sharp, broken, over: broken || used >= K.blows, blowsLeft: K.blows - used, danger,
    sound: broken ? 'バキッ！ 石がまっぷたつに割れた' : SOUNDS[danger]!,
    grade: broken ? 0 : K.grades.filter((g) => sharp >= g).length,
  };
}

/** 石割りの案内。道具づくりに誰も出ていなければ null */
export function getKnapView(state: GameState, a: ClampedAssignments): KnapView | null {
  if (state.status !== 'playing' || headcount(state, a, 'craft') === 0) return null;
  const last = state.knapping;
  return {
    pupils: skillPupils(state, 'craft'),
    weeksLeft: weeksUntilSkill(state, last, K),
    blows: { soft: K.soft.sharp, hard: K.hard.sharp },
    grades: K.rewards.map((tools, i) => ({ sharp: i === 0 ? 0 : K.grades[i - 1]!, effect: tools === 0 ? '道具はふえない' : `道具 +${tools}` })),
  };
}

/** 作った刃を、その場で道具に足す */
export function finishKnapping(state: GameState, a: ClampedAssignments, blows: readonly KnapBlow[]): GameState {
  const view = getKnapView(state, a);
  if (!view || view.weeksLeft > 0 || blows.length === 0) return state;
  const { grade } = knapState(state, blows);
  const next: GameState = {
    ...state,
    tools: state.tools + K.rewards[grade]!,
    knapping: { week: state.week, grade, perfects: (state.knapping?.perfects ?? 0) + (grade === K.rewards.length - 1 ? 1 : 0) },
  };
  return teachBySkill(next, 'craft', grade === K.rewards.length - 1);
}
