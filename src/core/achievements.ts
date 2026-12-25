// 実績（SPEC §12.3）。判定は純粋関数で、解除の記録（meta）は persistence が持つ。
import { ACHIEVEMENTS, type AchievementDef } from '../data/achievements';
import { BALANCE } from '../data/balance';
import { SCENARIOS } from '../data/scenarios';
import { TRIALS } from '../data/trials';
import { getActiveBonds } from './blessings';
import { getScenarioView } from './scenarios';
import type { AchievementId, GameState } from './types';

export function listAchievements(): AchievementDef[] {
  return ACHIEVEMENTS;
}

export function getAchievementDef(id: AchievementId): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/** 越えた冬の数。冬は 1 年の最後の季節で、年が明けた（週が 1 年ぶん進んだ）ときに越えたことになる。全滅した週は数えない */
export function wintersSurvived(state: Pick<GameState, 'week' | 'status' | 'members'>): number {
  const year = BALANCE.calendar.weeksPerSeason * BALANCE.calendar.seasonsPerYear;
  const n = Math.floor(state.week / year);
  return state.status === 'lost' && state.members.length === 0 && state.week % year === 0 ? Math.max(0, n - 1) : n;
}

/** いまの state で満たしている実績すべて（解除済みかどうかは見ない）。codexPercent は図鑑の埋まり具合、scenariosDone は達成したシナリオの数（どちらも遊びをまたぐ） */
export function checkAchievements(state: GameState, codexPercent = 0, scenariosDone = 0): AchievementId[] {
  const k = state.stats.kills;
  const st = state.stats;
  // シナリオは、はじまりが違うので、勝ち方と越えた冬の数の実績には数えない
  const scenario = getScenarioView(state);
  const won = state.status === 'won' && !scenario;
  const winters = scenario ? 0 : wintersSurvived(state);
  const rules: Record<AchievementId, boolean> = {
    first_winter: winters >= 1,
    three_winters: winters >= 3,
    perfect_winter: st.perfectWinters >= 1,
    mammoth: (k.mammoth ?? 0) >= 1,
    mammoth10: (k.mammoth ?? 0) >= 10,
    tiger: (k.tiger ?? 0) >= 1,
    big_family: !scenario && st.peakPopulation >= 20,
    master: st.maxSkillLevel >= BALANCE.named.levelExp.length,
    partners: st.partnerships >= 1,
    heir: st.inheritances >= 1,
    win_agriculture: won && state.victory === 'agriculture',
    win_pastoralism: won && state.victory === 'pastoralism',
    win_village: won && state.victory === 'village',
    win_alliance: won && state.victory === 'alliance',
    fast: won && state.week < 120,
    hard_win: won && state.difficulty === 'hard',
    merge: st.merges >= 1,
    defender: st.raidsRepelled >= 1,
    legend: state.legendsSlain.length >= 1,
    legend_all: state.legendsSlain.length >= BALANCE.legend.masterCount,
    builder: state.camp.structures.length >= 3,
    wishes: st.questsDone >= 6,
    blessed: state.blessings.length >= 3,
    harsh_winter: st.harshWinters >= 1,
    lightning: won && state.week < 90,
    last_two_win: won && state.origin === 'last_two',
    epilogue_ten: state.epilogueFrom !== undefined && winters >= 10,
    festival: (state.rite?.count ?? 0) >= 8,
    warmth_five: (state.warmth ?? 0) >= 5,
    codex_half: codexPercent >= 50,
    codex_all: codexPercent >= 100,
    scenario_one: !!scenario && state.status === 'won',
    scenario_star: !!scenario && state.status === 'won' && scenario.stars === 3,
    scenario_all: scenariosDone >= SCENARIOS.length,
    cave_deep: (st.deepestCave ?? 0) >= BALANCE.cave.maxDepth,
    bonded: getActiveBonds(state).length >= 2,
    opportunist: (st.opportunities ?? 0) >= 12,
    berry_perfect: (state.berries?.perfects ?? 0) >= 1,
    dream_five: (st.dreams ?? 0) >= 5,
    // わざくらべの終わりに、画面から直接わたす（部族の状態では決まらない）
    contest_master: false,
    track_perfect: (state.tracking?.perfects ?? 0) >= 1,
    knap_perfect: (state.knapping?.perfects ?? 0) >= 1,
    spear_perfect: (state.spear?.perfects ?? 0) >= 1,
    trial_one: won && state.trials.length >= 1,
    trial_all: won && state.trials.length >= TRIALS.length,
  };
  return ACHIEVEMENTS.filter((a) => rules[a.id]).map((a) => a.id);
}
