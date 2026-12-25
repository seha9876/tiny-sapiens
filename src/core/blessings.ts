// 祖霊の加護（SPEC §15）。冬を越えるたびに候補が出て、1 つ選ぶ。
import { BALANCE } from '../data/balance';
import { BLESSINGS } from '../data/blessings';
import { record } from './chronicle';
import { blessingsSilenced } from './trials';
import { pick, type Rng } from './rng';
import type { BlessingDef, BlessingId, GameState, TurnResult } from './types';

export function getBlessingDef(id: BlessingId): BlessingDef {
  const d = BLESSINGS.find((x) => x.id === id);
  if (!d) throw new Error(`unknown blessing: ${id}`);
  return d;
}

/** 候補を作る。まだ授かっていない加護から選ぶ（state は呼び出し側が所有するコピー） */
export function offerBlessings(state: GameState, rng: Rng, perfect: boolean): void {
  // 試練「祖霊の沈黙」では授からない
  if (blessingsSilenced(state)) return;
  const pool = BLESSINGS.filter((b) => !state.blessings.includes(b.id));
  const count = BALANCE.blessing.options + (perfect ? BALANCE.blessing.perfectExtra : 0);
  const out: BlessingId[] = [];
  while (out.length < count && pool.length > 0) {
    const b = pick(rng, pool)!;
    pool.splice(pool.indexOf(b), 1);
    out.push(b.id);
  }
  state.blessingOffer = out;
}

export function chooseBlessing(state: GameState, id: BlessingId): TurnResult {
  if (state.status !== 'playing' || !state.blessingOffer.includes(id)) return { state, log: [] };
  const s = structuredClone(state);
  const def = getBlessingDef(id);
  s.blessings.push(id);
  s.blessingOffer = [];
  record(s, 'blessing', `祖霊から「${def.name}」の加護を授かった。`);
  return { state: s, log: [{ tone: 'good', text: `「${def.name}」の加護を授かった！（${def.effect}）` }] };
}

export function getBlessingOffer(state: GameState): BlessingDef[] {
  return state.blessingOffer.map(getBlessingDef);
}
