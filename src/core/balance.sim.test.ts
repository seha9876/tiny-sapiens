// バランス確認用のシミュレーション。
// `npx vitest run src/core/balance.sim.test.ts` で、戦略ごとの生存週数・到達状況を表示する。
// 目標は docs/SPEC.md §12.4。何も考えない戦略は 1〜2 年で全滅し、考えて遊ぶ戦略は多くのシードで勝利（農耕・牧畜・村づくりのどれか）に到達する。
// 難易度は play の引数。ふつう × 3 戦略、きびしい・やさしい × 考えて遊ぶ を 40 シードで表示する。
import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../data/inventions';
import { getCalendar } from './calendar';
import { computeConsumption, forecastFood } from './food';
import { suggestAssignments } from './advisor';
import { chooseBlessing } from './blessings';
import { build, canBuild } from './camp';
import { isHuntingLegend, readsLegend, setHuntTarget } from './legends';
import { getRegionInfo, previewHunt, setHuntStance } from './hunting';
import { clampAssignments, headcounts } from './commands';
import { getPendingEvent, resolveEvent } from './events';
import { canResearch, getResearchCost, research } from './inventions';
import { canMigrate, discardMigrationOptions, migrate } from './migration';
import { setNamedJob } from './named';
import { getAssignableCount, getUnnamedAssignable } from './population';
import { computeScore } from './score';
import { enterCave, getCaveView, goDeeper, leaveCave } from './caves';
import { BALANCE } from '../data/balance';
import { finishTracking, trackPath } from './tracking';
import { finishKnapping, getKnapView, knapState, type KnapBlow } from './knapping';
import { finishBerries, getBerryView } from './berries';
import { setMeal } from './meals';
import { chooseTalent, getTalentOffer } from './talents';
import { getOpportunityView } from './opportunities';
import { finishSpear } from './spear';
import { newGame } from './setup';
import { getRiteView, holdRite } from './rites';
import { RAID_APPROACHES } from '../data/raids';
import { raidTacticMult, giveGift, holdAlliance, makePact, raidWinChance, unmetTribes } from './tribes';
import { advanceTurn } from './turn';
import type { Assignments, Difficulty, HuntStanceId, OriginId, TrialId, GameState, BlessingId, InventionId, StructureId } from './types';

type Strategy = (s: GameState) => Assignments;

/**
 * 選択待ちのイベントがあれば、選べる最初の選択肢で解決する。
 * ただし略奪（tribe_raid）は、迎え撃って勝てる見込み（raidWinChance）が 0.5 以上なら迎え撃ち、未満なら差し出す。
 */
function resolvePending(s: GameState): GameState {
  if (!s.pendingEvent) return s;
  if (s.pendingEvent.id === 'tribe_raid' && s.pendingEvent.tribeId) {
    const a = headcounts(s, clampAssignments(s, s.lastAssignments));
    // SIM_READ を付けると、相手の近づき方を読んで、合う迎え撃ち方を選ぶ。付けなければ、いつも左右から囲む
    const best = RAID_APPROACHES.find((x) => x.id === s.pendingEvent!.raid?.approach)?.best ?? 'surround';
    const index = env.SIM_READ ? (['surround', 'fire', 'strike'] as const).indexOf(best) : 0;
    const mult = env.SIM_READ ? raidTacticMult(s.pendingEvent.raid?.approach, best) : 1;
    return resolveEvent(s, raidWinChance(s, s.pendingEvent.tribeId, a, mult) >= 0.5 ? index : 3).state;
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

const diplomatList: Researcher = (s) => PRIORITY.find((id) => id !== 'agriculture' && !s.inventions.includes(id)) ?? null;

/** 設備の優先順。発明に使う素材を残せるときだけ築く */
const CAMP: StructureId[] = ['drying_rack', 'plaza', 'windbreak', 'storage_pit', 'workshop', 'herb_garden'];
function buildCamp(state: GameState): GameState {
  if (state.week < 16 || state.tools < 5 || (!state.inventions.includes('bone_needle') && state.materials.bone < 5)) return state;
  const id = CAMP.find((x) => canBuild(state, x).ok && (x !== 'plaza' || state.food > 60));
  return id ? build(state, id).state : state;
}

/** 加護: 好みの順で選ぶ */
const BLESSING_ORDER: BlessingId[] = ['ant', 'tree', 'mammoth', 'raven', 'flint', 'owl', 'bear', 'wolf', 'sun', 'river', 'squirrel', 'rabbit', 'turtle', 'sabre', 'deer'];
function takeBlessing(state: GameState): GameState {
  const id = BLESSING_ORDER.find((b) => state.blessingOffer.includes(b));
  return id ? chooseBlessing(state, id).state : state;
}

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

/** 大集会をめざす: まだ出会っていない部族がいれば偵察を続け、贈り物と盟約を欠かさない */
const diplomat: Strategy = (s) => {
  const a = { ...thoughtful(s) };
  if (unmetTribes(s).length > 1 && s.members.length >= 6 && getCalendar(s.week).season !== 'winter' && !a.scout && a.gather > 1) {
    a.scout = 1;
    a.gather -= 1;
  }
  return a;
};
function doDiplomacy(state: GameState): GameState {
  let s = state;
  for (const { id } of state.neighbors) {
    if (id === 'wolf_fang') continue;
    s = makePact(giveGift(s, id).state, id).state;
  }
  s = holdAlliance(s).state;
  if (s.status === 'playing' && s.migrationOptions.length > 0 && s.region.abundance >= 0.6) s = discardMigrationOptions(s).state;
  return s;
}

/** 環境変数 SIM_SEEDS で数を、SIM_ONLY で行（名前の一部）を変えられる。行ごとに別プロセスで並べて走らせると速い */
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
function play(seed: number, difficulty: Difficulty, strat: Strategy, turns = 480, choose = pickRegion, want: Researcher = cheapest, features = true) {
  // SIM_TRIALS に試練の id をカンマ区切りで渡すと、重ねた結果を見られる
  let s = newGame(seed, difficulty, { origin: (env.SIM_ORIGIN || undefined) as OriginId | undefined, trials: (env.SIM_TRIALS ?? '').split(',') as TrialId[] });
  // SIM_STANCE で狩りの構えを固定できる
  if (env.SIM_STANCE) s = setHuntStance(s, env.SIM_STANCE as HuntStanceId);
  for (let i = 0; i < turns && s.status === 'playing'; i++) {
    for (let id = want(s); id && canResearch(s, id).ok && s.status === 'playing'; id = want(s)) s = research(s, id).state;
    if (s.status !== 'playing') break;
    if (canMigrate(s) && s.region.abundance < 0.6 && getCalendar(s.week).season !== 'winter') s = migrate(s, choose(s)).state;
    s = resolvePending(s);
    if (s.status !== 'playing') break;
    for (let t = getTalentOffer(s); t; t = getTalentOffer(s)) s = chooseTalent(s, t.memberId, t.options[0]!.id).state;
    s = assignNamed(s);
    if (strat === diplomat) s = doDiplomacy(s);
    if (s.status !== 'playing') break;
    if (features) {
      s = buildCamp(takeBlessing(s));
      // 食料に余裕があれば、その季節の行事を開く
      const rite = getRiteView(s);
      if (rite.ok && s.food > rite.cost * 4) s = holdRite(s, rite.options[1]!.id).state;
      // 洞窟は、あぶなくないほうの道で 3 の間まで（SIM_CAVE の数で変えられる）
      const cv = getCaveView(s);
      if (env.SIM_CAVE && cv.ok && s.food > cv.cost * 5) {
        s = enterCave(s, [...cv.heroes].sort((x, y) => y.scoutLevel - x.scoutLevel)[0]!.id);
        const order = ['calm', 'odd', 'beast'];
        for (let a = getCaveView(s).active; a; a = getCaveView(s).active) {
          s = (a.depth >= Number(env.SIM_CAVE) ? leaveCave(s) : goDeeper(s, order.indexOf(a.paths[0]!.risk) <= order.indexOf(a.paths[1]!.risk) ? 0 : 1)).state;
        }
      }
      // 食料に余裕があれば伝説の獣に挑む
      if (s.legend) s = setHuntTarget(s, strat === thoughtful && s.food > computeConsumption(s) * 4 && s.members.length >= 9 ? 'legend' : 'prey');
    }
    // 伝説の獣に挑む週は、ようすに合う構えを選ぶ
    if (env.SIM_READ && isHuntingLegend(s)) s = (['careful', 'normal', 'bold'] as const).map((id) => setHuntStance(s, id)).find(readsLegend) ?? s;
    else if (env.SIM_READ) s = setHuntStance(s, 'normal');
    // SIM_MEAL を付けると、たくわえと体力を見て食事の量を変える
    if (env.SIM_MEAL) {
      const hp = s.members.reduce((t, m) => t + m.health, 0) / s.members.length;
      const weeks = s.food / computeConsumption(setMeal(s, 'normal'));
      const winter = getCalendar(s.week).season === 'winter';
      s = setMeal(s, hp > 55 && (weeks < 3 || (winter && weeks < 8)) ? 'less' : weeks > (winter ? 14 : 9) && hp < 85 ? 'plenty' : 'normal');
    }
    let plan = strat(s);
    // SIM_CHANCE を付けると、食料に余裕があるとき、足りない人数を採集・狩猟から回して好機をつかむ
    const view = env.SIM_CHANCE ? getOpportunityView(s, plan) : null;
    if (view && !view.met && s.food > computeConsumption(s) * 3) {
      const p = { ...clampAssignments(s, plan) };
      let lack = view.need - view.have;
      for (const from of ['gather', 'hunt', 'craft', 'scout'] as const) {
        if (from === view.work) continue;
        const n = Math.min(p[from], lack);
        p[from] -= n;
        if (view.work !== 'rest') p[view.work] += n;
        lack -= n;
      }
      if (lack <= 0) plan = p;
    }
    // SIM_SPEAR で、槍投げで毎回当てる数を決められる（省略すると投げない）
    if (env.SIM_KNAP) {
      const path = trackPath(s);
      s = finishTracking(s, clampAssignments(s, plan), [999, ...path]);
      const k = clampAssignments(s, plan);
      const v = getKnapView(s, k);
      if (v && v.weeksLeft === 0) {
        const blows: KnapBlow[] = [];
        for (let n = 0; n < 5; n++) {
          const now = knapState(s, blows);
          if (now.over || now.grade >= 3 || (now.grade >= 1 && now.danger >= 2 && (now.danger === 3 || now.sharp + now.blowsLeft < BALANCE.knapping.grades[now.grade]!))) break;
          blows.push(now.danger >= 2 ? 'soft' : 'hard');
        }
        s = finishKnapping(s, k, blows);
      }
    }
    if (env.SIM_BERRY) {
      const v = getBerryView(s, clampAssignments(s, plan));
      if (v) s = finishBerries(s, clampAssignments(s, plan), v.items.flatMap((x, i) => (x.kind === 'ripe' ? [i] : [])).slice(0, v.grades[Number(env.SIM_BERRY)]!.score));
    }
    if (env.SIM_SPEAR) s = finishSpear(s, clampAssignments(s, plan), Number(env.SIM_SPEAR));
    s = advanceTurn(s, plan).state;
  }
  return s;
}

const SEED_COUNT = Number(env.SIM_SEEDS) || 40;

describe('balance simulation', () => {
  it('prints outcomes per difficulty and strategy', () => {
    const seeds = Array.from({ length: SEED_COUNT }, (_, i) => i + 1);
    const lines: string[] = [];
    for (const [name, difficulty, strat, choose, want, features] of [
      ['normal allGather', 'normal', allGather, pickRegion, cheapest, false],
      ['normal thoughtful', 'normal', thoughtful, pickRegion, priorityList, true],
      ['normal auto', 'normal', suggestAssignments, pickRegion, cheapest, true],
      ['normal no camp', 'normal', thoughtful, pickRegion, priorityList, false],
      ['normal preyBlind', 'normal', preyBlind, () => 0, cheapest, true],
      ['normal diplomat', 'normal', diplomat, pickRegion, diplomatList, true],
      ['hard thoughtful', 'hard', thoughtful, pickRegion, priorityList, true],
      ['easy thoughtful', 'easy', thoughtful, pickRegion, priorityList, true],
    ] as const) {
      if (env.SIM_ONLY && !name.includes(env.SIM_ONLY)) continue;
      const results = seeds.map((seed) => play(seed, difficulty, strat, 480, choose, want, features));
      const won = results.filter((r) => r.status === 'won');
      const lost = results.filter((r) => r.status === 'lost');
      const avg = (xs: number[]) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(0) : '-');
      lines.push(
        `${name.padEnd(18)} won ${won.length}/${seeds.length} (${((won.length / seeds.length) * 100).toFixed(0)}%, avg ${avg(won.map((r) => r.week))}w)` +
          ` [${(['agriculture', 'pastoralism', 'village', 'alliance'] as const).map((v) => `${v} ${won.filter((r) => r.victory === v).length}`).join(' / ')}]` +
          ` lost ${lost.length} (avg ${avg(lost.map((r) => r.week))}w)` +
          ` peakPop avg ${avg(results.map((r) => r.stats.peakPopulation))}` +
          ` legends ${results.reduce((n, r) => n + r.legendsSlain.length, 0)} quests avg ${avg(results.map((r) => r.stats.questsDone * 10))}/10` +
          ` score avg ${avg(results.map((r) => computeScore(r).total))}`,
      );
    }
    console.log(lines.join('\n'));
    expect(lines.length).toBeGreaterThan(0);
  }, 120_000);
});
