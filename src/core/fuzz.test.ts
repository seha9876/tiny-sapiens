// でたらめな操作を続けても、状態が壊れないことを確かめる（機能どうしの組み合わせの見落とし対策）
import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { ORIGINS } from '../data/origins';
import { STRUCTURES } from '../data/structures';
import { TRIALS } from '../data/trials';
import {
  advanceTurn, advanceWeeks, build, chooseBlessing, computeScore, discardMigrationOptions, getCampView, getLegendView, getMurmurs,
  getPendingEvent, getQuestView, getTradeOffers, getWinterOutlook, clampAssignments, migrate, newGame, previewWork, research, resolveEvent,
  canContinue, improveWarmth, getRiteView, holdRite, continueAfterVictory, giveGift, holdAlliance, makePact, setHuntStance, setHuntTarget, suggestAssignments, trade, type Difficulty, type GameState,
} from './index';
import { createRng, next as roll, type Rng } from './rng';

/** 状態の中の数がすべて有限で、負にならないはずの値が負でないこと */
function check(s: GameState, label: string) {
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`${label}: ${path} = ${v}`);
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  walk(s, 'state');
  const nonNeg = { food: s.food, tools: s.tools, wisdom: s.wisdom, ...s.materials, abundance: s.region.abundance };
  for (const [k, v] of Object.entries(nonNeg)) if (v < 0) throw new Error(`${label}: ${k} = ${v}`);
  if (new Set(s.members.map((m) => m.id)).size !== s.members.length) throw new Error(`${label}: メンバーの id が重なっている`);
  if (new Set(s.camp.structures).size !== s.camp.structures.length) throw new Error(`${label}: 設備が重なっている`);
  if (s.status === 'playing' && s.members.length === 0) throw new Error(`${label}: 誰もいないのに続いている`);
  if (s.legend && s.legend.hp <= 0) throw new Error(`${label}: たおした獣が残っている`);
  if (!s.legend && s.huntTarget === 'legend') throw new Error(`${label}: いない獣を追っている`);
  // セーブして読み直しても同じになる
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
}

const int = (rng: Rng, n: number) => Math.floor(roll(rng) * n);

function step(s: GameState, rng: Rng): GameState {
  const event = getPendingEvent(s);
  if (event) {
    const usable = event.choices.flatMap((c, i) => (c.ok ? [i] : []));
    // 選べる肢が 1 つもないと、ゲームが進められなくなる
    if (usable.length === 0) throw new Error(`${event.title}: 選べる肢がない`);
    return resolveEvent(s, usable[int(rng, usable.length)]!).state;
  }
  const r = roll(rng);
  if (s.blessingOffer.length > 0 && r < 0.7) return chooseBlessing(s, s.blessingOffer[int(rng, s.blessingOffer.length)]!).state;
  if (r < 0.02) return holdRite(s, getRiteView(s).options[int(rng, 2)]!.id).state;
  if (r < 0.03) return improveWarmth(s).state;
  if (r < 0.1) return build(s, STRUCTURES[int(rng, STRUCTURES.length)]!.id).state;
  if (r < 0.2) return research(s, INVENTIONS[int(rng, INVENTIONS.length)]!.id).state;
  if (r < 0.25) return migrate(s, int(rng, 3)).state;
  if (r < 0.27) return discardMigrationOptions(s).state;
  if (r < 0.29) return setHuntStance(s, (['careful', 'normal', 'bold'] as const)[int(rng, 3)]!);
  if (r < 0.32) return setHuntTarget(s, roll(rng) < 0.7 ? 'legend' : 'prey');
  if (r < 0.38 && s.neighbors.length > 0) {
    const id = s.neighbors[int(rng, s.neighbors.length)]!.id;
    const act = roll(rng);
    if (act < 0.3) return giveGift(s, id).state;
    if (act < 0.5) return makePact(s, id).state;
    if (act < 0.55) return holdAlliance(s).state;
    const offers = getTradeOffers(s, id);
    return offers.length > 0 ? trade(s, id, int(rng, offers.length)).state : s;
  }
  const wild = { gather: int(rng, 9), hunt: int(rng, 9), craft: int(rng, 4), scout: int(rng, 4) };
  const a = roll(rng) < 0.75 ? suggestAssignments(s) : wild;
  return r < 0.55 ? advanceWeeks(s, a).state : advanceTurn(s, a).state;
}

describe('でたらめな操作でも壊れない', () => {
  const difficulties: Difficulty[] = ['easy', 'normal', 'hard'];
  for (const origin of ORIGINS) {
    it(origin.name, () => {
      for (let seed = 1; seed <= 6; seed++) {
        const rng = createRng(seed * 977);
        let s = newGame(seed, difficulties[seed % 3]!, { origin: origin.id, trials: TRIALS.filter((_, i) => (seed >> (i % 3)) & 1).map((t) => t.id) });
        for (let i = 0; i < 350 && s.status === 'playing'; i++) {
          const before = JSON.stringify(s);
          const next = step(s, rng);
          // core は渡された状態を書き換えない
          if (JSON.stringify(s) !== before) throw new Error(`seed ${seed}・${i} 手目: 元の状態が書き換わった`);
          // 勝ったら、そのまま物語のつづきへ
          s = canContinue(next) ? continueAfterVictory(next).state : next;
          check(s, `${origin.id} seed ${seed}・${i} 手目`);
          getCampView(s); getQuestView(s); getMurmurs(s); getWinterOutlook(s, s.lastAssignments);
          getLegendView(s, clampAssignments(s, s.lastAssignments));
          previewWork(s, s.lastAssignments);
        }
        expect(Number.isFinite(computeScore(s).total)).toBe(true);
      }
    });
  }
});
