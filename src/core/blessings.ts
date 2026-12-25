// 祖霊の加護（SPEC §15）。冬を越えるたびに候補が出て、1 つ選ぶ。
import { BALANCE } from '../data/balance';
import { BLESSING_BONDS } from '../data/bonds';
import { BLESSINGS } from '../data/blessings';
import { record } from './chronicle';
import { blessingsSilenced } from './trials';
import { weightedPick, type Rng } from './rng';
import type { BlessingBondDef, BlessingDef, BlessingId, GameState, LogEntry, TurnResult } from './types';

export function getBlessingDef(id: BlessingId): BlessingDef {
  const d = BLESSINGS.find((x) => x.id === id);
  if (!d) throw new Error(`unknown blessing: ${id}`);
  return d;
}

/** 目ざめている加護の結び */
export function getActiveBonds(state: Pick<GameState, 'blessings'>): BlessingBondDef[] {
  return BLESSING_BONDS.filter((b) => b.pair.every((id) => state.blessings.includes(id)));
}

export interface BlessingChoice extends BlessingDef {
  /** 選ぶと、その場で目ざめる結び */
  awakens: { name: string; effect: string }[];
  /** まだ持っていない、結びの相手の名前 */
  partners: string[];
}

/** 候補を作る。まだ授かっていない加護から選ぶ。持っている加護と結びになるものは出やすい（state は呼び出し側が所有するコピー） */
export function offerBlessings(state: GameState, rng: Rng, perfect: boolean): void {
  // 試練「祖霊の沈黙」では授からない
  if (blessingsSilenced(state)) return;
  const pool = BLESSINGS.filter((b) => !state.blessings.includes(b.id));
  const count = BALANCE.blessing.options + (perfect ? BALANCE.blessing.perfectExtra : 0);
  const out: BlessingId[] = [];
  while (out.length < count && pool.length > 0) {
    const b = weightedPick(rng, pool, (x) => (bondsWith(x.id).some((o) => state.blessings.includes(o)) ? BALANCE.blessing.bondWeight : 1))!;
    pool.splice(pool.indexOf(b), 1);
    out.push(b.id);
  }
  state.blessingOffer = out;
}

/** 結びの相手 */
function bondsWith(id: BlessingId): BlessingId[] {
  return BLESSING_BONDS.filter((b) => b.pair.includes(id)).map((b) => (b.pair[0] === id ? b.pair[1] : b.pair[0]));
}

export function chooseBlessing(state: GameState, id: BlessingId): TurnResult {
  if (state.status !== 'playing' || !state.blessingOffer.includes(id)) return { state, log: [] };
  const s = structuredClone(state);
  const def = getBlessingDef(id);
  const before = getActiveBonds(s);
  s.blessings.push(id);
  const awake = getActiveBonds(s).filter((b) => !before.includes(b));
  s.blessingOffer = [];
  record(s, 'blessing', `祖霊から「${def.name}」の加護を授かった。`);
  const log: LogEntry[] = [{ tone: 'good', text: `「${def.name}」の加護を授かった！（${def.effect}）` }];
  for (const b of awake) {
    record(s, 'blessing', `加護の結び「${b.name}」が目ざめた。`);
    log.push({ tone: 'good', text: `加護の結び「${b.name}」が目ざめた！（${b.effect}）` });
  }
  return { state: s, log };
}

export function getBlessingOffer(state: GameState): BlessingChoice[] {
  return state.blessingOffer.map((id) => ({
    ...getBlessingDef(id),
    awakens: BLESSING_BONDS.filter((b) => b.pair.includes(id) && b.pair.some((o) => state.blessings.includes(o))).map(({ name, effect }) => ({ name, effect })),
    partners: bondsWith(id).filter((o) => !state.blessings.includes(o)).map((o) => getBlessingDef(o).name),
  }));
}
