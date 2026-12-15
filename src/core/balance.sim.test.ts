// バランス確認用のシミュレーション。
// `npx vitest run src/core/balance.sim.test.ts` で、戦略ごとの生存週数・到達状況を表示する。
// 目標は docs/SPEC.md §12.4。何も考えない戦略は 1〜2 年で全滅し、考えて遊ぶ戦略は多くのシードで勝利（農耕・牧畜・村づくりのどれか）に到達する。
// 難易度は play の引数。ふつう × 3 戦略、きびしい・やさしい × 考えて遊ぶ を 40 シードで表示する。
import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { getCalendar } from './calendar';
import { computeConsumption, forecastFood } from './food';
import { getRegionInfo, previewHunt } from './hunting';
import { clampAssignments, headcounts } from './commands';
import { getPendingEvent, resolveEvent } from './events';
import { canResearch, getResearchCost, research } from './inventions';
import { canMigrate, migrate } from './migration';
import { setNamedJob } from './named';
import { getAssignableCount, getUnnamedAssignable } from './population';
import { computeScore } from './score';
import { newGame } from './setup';
import { raidWinChance } from './tribes';
import { advanceTurn } from './turn';
import type { Assignments, Difficulty, GameState, InventionId } from './types';

type Strategy = (s: GameState) => Assignments;

/**
 * 選択待ちのイベントがあれば、選べる最初の選択肢で解決する。
 * ただし略奪（tribe_raid）は、迎え撃って勝てる見込み（raidWinChance）が 0.5 以上なら迎え撃ち、未満なら差し出す。
 */
function resolvePending(s: GameState): GameState {
  if (!s.pendingEvent) return s;
  if (s.pendingEvent.id === 'tribe_raid' && s.pendingEvent.tribeId) {
    const a = headcounts(s, clampAssignments(s, s.lastAssignments));
    return resolveEvent(s, raidWinChance(s, s.pendingEvent.tribeId, a) >= 0.5 ? 0 : 1).state;
  }
  const index = getPendingEvent(s)?.choices.findIndex((c) => c.ok) ?? -1;
  return index >= 0 ? resolveEvent(s, index).state : s;
}

const allGather: Strategy = (s) => ({ gather: getAssignableCount(s), hunt: 0, craft: 0, scout: 0 });

/** 考えて遊ぶプレイヤー: 疲れた者を休ませ、冬に備えて備蓄し、土地が痩せたら移住する */
const thoughtful: Strategy = (s) => {
  const able = getUnnamedAssignable(s);
  const tired = able.filter((m) => m.health < 45).length;
  let n = Math.max(0, able.length - tired);
  const season = getCalendar(s.week).season;
  const need = computeConsumption(s);
  const weeksToSpring = season === 'winter' ? 0 : 48 - (s.week % 48);
  const stockGoal = need * 1.5 * 12 * (weeksToSpring <= 24 ? 1 : 0.4);
  const a = { gather: 0, hunt: 0, craft: 0, scout: 0 };
  if (n > 0 && s.food > stockGoal * 0.6) {
    a.craft = Math.min(n >= 5 ? 2 : 1, n);
    n -= a.craft;
  }
  if (n >= 4 && s.region.abundance < 0.65 && s.scoutProgress < 100) {
    a.scout = 1;
    n -= 1;
  }
  // 狩人の人数は、期待できる食料からケガ・死亡のリスクを差し引いて決める
  let best = -Infinity;
  for (let k = 0; k <= n; k++) {
    const t = { ...a, gather: n - k, hunt: k };
    const h = previewHunt(s, { hunt: k });
    const score = forecastFood(s, t).production - k * (h.injury * 8 + h.fatal * 60);
    if (score > best + 1e-9) {
      best = score;
      a.hunt = k;
      a.gather = n - k;
    }
  }
  return a;
};

/** 考えて遊ぶが、獲物を見ずに毎週 1/3 を狩りに出す（冬は 6 割）。移住先も選ばない */
const preyBlind: Strategy = (s) => {
  const a = thoughtful(s);
  const n = a.gather + a.hunt;
  a.hunt = getCalendar(s.week).season === 'winter' ? Math.ceil(n * 0.6) : Math.floor(n / 3);
  a.gather = n - a.hunt;
  return a;
};

/** 発明の選び方。今ほしい発明を 1 つ返す（なければ null。待つ） */
type Researcher = (s: GameState) => InventionId | null;

/** 研究できるもののうち、知恵のコストが一番安いもの */
const cheapest: Researcher = (s) => {
  let best: InventionId | null = null;
  let bestCost = Infinity;
  for (const inv of INVENTIONS) {
    if (!canResearch(s, inv.id).ok) continue;
    const c = getResearchCost(s, inv.id).wisdom;
    if (c < bestCost) {
      best = inv.id;
      bestCost = c;
    }
  }
  return best;
};

/** 考えて遊ぶプレイヤーの発明の優先順。今いちばん前の未発明のものだけを狙い、研究できなければ待つ */
const PRIORITY: InventionId[] = ['stone_tools', 'fire', 'spear', 'trap', 'herbalism', 'bone_needle', 'pottery', 'fur_clothes', 'agriculture'];
const priorityList: Researcher = (s) => PRIORITY.find((id) => !s.inventions.includes(id)) ?? null;

/** 移住先は「豊かで危なくない」土地を選ぶ */
function pickRegion(s: GameState): number {
  const score = (i: number) => {
    const o = s.migrationOptions[i]!;
    const info = getRegionInfo(o.id, o.abundance);
    return o.abundance - (info.danger === 'danger' ? 0.3 : info.danger === 'caution' ? 0.1 : 0);
  };
  let bi = 0;
  for (let i = 1; i < s.migrationOptions.length; i++) if (score(i) > score(bi)) bi = i;
  return bi;
}

/** ネームドの仕事: 疲れていれば休養、そうでなければ得意な仕事 */
function assignNamed(state: GameState): GameState {
  let s = state;
  for (const m of state.members) {
    if (!m.named) continue;
    s = setNamedJob(s, m.id, m.health < 45 ? 'rest' : m.named.specialty);
  }
  return s;
}

function play(seed: number, difficulty: Difficulty, strat: Strategy, turns = 480, choose = pickRegion, want: Researcher = cheapest) {
  let s = newGame(seed, difficulty);
  for (let i = 0; i < turns && s.status === 'playing'; i++) {
    for (let id = want(s); id && canResearch(s, id).ok && s.status === 'playing'; id = want(s)) s = research(s, id).state;
    if (s.status !== 'playing') break;
    if (canMigrate(s) && s.region.abundance < 0.6 && getCalendar(s.week).season !== 'winter') s = migrate(s, choose(s)).state;
    s = resolvePending(s);
    if (s.status !== 'playing') break;
    s = assignNamed(s);
    s = advanceTurn(s, strat(s)).state;
  }
  return s;
}

const SEED_COUNT = 40;

describe('balance simulation', () => {
  it('prints outcomes per difficulty and strategy', () => {
    const seeds = Array.from({ length: SEED_COUNT }, (_, i) => i + 1);
    const lines: string[] = [];
    for (const [name, difficulty, strat, choose, want] of [
      ['normal allGather', 'normal', allGather, pickRegion, cheapest],
      ['normal thoughtful', 'normal', thoughtful, pickRegion, priorityList],
      ['normal preyBlind', 'normal', preyBlind, () => 0, cheapest],
      ['hard thoughtful', 'hard', thoughtful, pickRegion, priorityList],
      ['easy thoughtful', 'easy', thoughtful, pickRegion, priorityList],
    ] as const) {
      const results = seeds.map((seed) => play(seed, difficulty, strat, 480, choose, want));
      const won = results.filter((r) => r.status === 'won');
      const lost = results.filter((r) => r.status === 'lost');
      const avg = (xs: number[]) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(0) : '-');
      lines.push(
        `${name.padEnd(18)} won ${won.length}/${seeds.length} (${((won.length / seeds.length) * 100).toFixed(0)}%, avg ${avg(won.map((r) => r.week))}w)` +
          ` [${(['agriculture', 'pastoralism', 'village'] as const).map((v) => `${v} ${won.filter((r) => r.victory === v).length}`).join(' / ')}]` +
          ` lost ${lost.length} (avg ${avg(lost.map((r) => r.week))}w)` +
          ` peakPop avg ${avg(results.map((r) => r.stats.peakPopulation))}` +
          ` score avg ${avg(results.map((r) => computeScore(r).total))}`,
      );
    }
    console.log(lines.join('\n'));
    expect(lines.length).toBe(5);
  }, 120_000);
});
