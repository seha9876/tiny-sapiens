// core の公開 API。UI と persistence はここからだけ import する。
// 各関数は純粋関数で、引数の state を変更せず新しい state を返す。

export * from './types';

/** 新しいゲームを作る。seed から初期メンバーと乱数状態を決める */
export { newGame, upgradeStateV1, upgradeStateV2, upgradeStateV3, upgradeStateV4, upgradeStateV5, upgradeStateV6, upgradeStateV7, upgradeStateV8, upgradeStateV9, type NewGameOptions } from './setup';

/** 1 ターン（1 週）進める。docs/SPEC.md §9 の順序で処理する */
export { advanceTurn } from './turn';

/** 割り振りを、割り振れる人数に収まるよう補正する */
export { clampAssignments } from './commands';

/** 発明。canResearch は { ok, reason? } を返し、research は TurnResult を返す */
export {
  research,
  canResearch,
  getResearchCost,
  getInventionTree,
  getNextInventionText,
  getVictoryInfo,
  type ResearchCost,
  type InventionView,
  type InventionTier,
  type InventionStatus,
} from './inventions';

/** 長老の助言・敗因のふり返り・次の目標 */
export { getAdvice, reviewDefeat, getNextGoals, type Advice, type Goal } from './advice';

/** 勝ったあとの物語 */
export { canContinue, continueAfterVictory, getEpilogueView, getWarmthView, improveWarmth, inEpilogue, type WarmthView, type EpilogueView } from './epilogue';

/** 野営地の絵に出す、仲間ごとの仕事 */
export { getMemberJobs } from './commands';

/** 形見 */
export { getKeepsakeDef, getKeepsakeOptions, keepsakeKey } from './keepsakes';

/** 洞窟たんけん */
export { enterCave, getCaveView, goDeeper, leaveCave, type CaveView } from './caves';

/** ネームドの才能 */
export { chooseTalent, getTalentOffer } from './talents';

/** 今週の好機 */
export { getOpportunityView, type OpportunityView } from './opportunities';

/** 語りつがれる物語 */
export { getTale } from './tale';

/** シナリオ */
export { getScenarioView, judgeScenario, listScenarios, newScenario, type ScenarioItem, type ScenarioView } from './scenarios';

/** 食事の量 */
export { getMeal, nextMeal, setMeal } from './meals';

/** 木の実つみ */
/** ネームドの夢（SPEC §38） */
export { getDreamView, type DreamView } from './dreams';
/** わざくらべ（SPEC §37） */
export { CONTESTS, CONTEST_MASTER, CONTEST_MAX, CONTEST_ROUNDS, contestRound, contestShareText, contestVerdict, type ContestId } from './contest';
/** 足あとたどり（SPEC §36） */
export { finishTracking, getTrackView, trackState, type TrackView } from './tracking';
/** 石割り（SPEC §35） */
export { finishKnapping, getKnapView, knapState, type KnapBlow, type KnapView } from './knapping';
export { finishBerries, getBerryView, scoreBerries, type BerryView } from './berries';

/** 槍投げ */
export { finishSpear, getSpearView, preyPosition, spearHits, type SpearView } from './spear';

/** 名前づけ */
export { renameMember, renameTribe } from './names';

/** 今日の部族 */
export { getDailySetup, type DailySetup } from './daily';

/** 一年のふり返り */
export { getYearReview, type YearReview } from './yearReview';

/** 季節の行事 */
export { getRiteView, holdRite, type RiteView } from './rites';

/** 移住。canMigrate は移住先の候補があるか。migrate(state, index) で候補の土地へ、discardMigrationOptions で見送り */
export { migrate, canMigrate, discardMigrationOptions } from './migration';

/** 狩りの見込み（獲物・成功率・危険）と、土地の情報（豊かさ・危険度・獲物の内訳） */
export { getHuntStanceDef, listHuntStances, setHuntStance, previewHunt, getRegionInfo, type HuntPreview, type RegionInfo, type DangerLevel, type RichnessLevel } from './hunting';

/** マスタデータの引き当て */
export { getTribeDef, getAnimalDef, getRegionDef, getWeatherDef } from './defs';

/** 通算週 → { year, season, seasonName, weekOfSeason } */
export { getCalendar } from './calendar';

/** メンバーの年齢段階、年齢（歳）、割り振れる人数 */
export { getAgeStage, ageYears, getAssignableCount } from './population';

/** ネームド（名のある仲間）。腕前・仕事の配置・詳細シート用のデータ（SPEC §3.1） */
export {
  setNamedJob,
  getNamedRows,
  getNamedAssignedCounts,
  getMemberDetail,
  type NamedRow,
  type MemberDetail,
  type RelativeRef,
  type SkillDetail,
} from './named';

/** 割り振りから、今週の食料の見込み { production, consumption, net } を出す（狩猟の乱数は期待値 1.0、イベントは含めない） */
export { forecastFood } from './food';

/** ターンのログを、演出で再生する場面にまとめる */
export { toScenes, type Scene } from './scenes';

/** 選択肢つきイベント（SPEC §8.1）。resolveEvent で選び、canChoose で選べるか、getPendingEvent で UI 用の表示データを得る */
export { resolveEvent, canChoose, getPendingEvent, isAwaitingChoice, type PendingEventView } from './events';

/** 素材（SPEC §4.3）。発明などのコストを、名前・数・足りているかつきで返す */
export { getMaterialCosts, formatMaterials, type MaterialCostView } from './materials';
export { getMaterialDef } from './defs';

/** 年代記（SPEC §8.2）。年・季節ごとにまとめて新しい順に返す */
export { getChronicle, type ChronicleGroup } from './chronicle';

/** 冬の見通し（SPEC §2.1）。秋の終わりと冬のあいだ、冬越しに必要な食料の目安を出す */
export { getWinterOutlook, type WinterOutlook } from './winter';

/** 近くの部族（SPEC §4.4）。TribesSheet 用の表示データ、交易の申し出と交易、仲の言葉 */
export { giveGift, makePact, holdAlliance, getAllianceView, type AllianceView, type TribeAction, getTribesView, getTradeOffers, trade, relationLabel, type TribeInfo, type TradeOffer, type TradeItem } from './tribes';

/** 難易度（SPEC §12.1）とシード。seedFromText は「シードを指定」欄の文字をシードにする */
export { getDifficultyDef, listDifficulties, seedFromText } from './difficulty';
export type { DifficultyDef } from '../data/difficulty';

/** スコア（SPEC §12.2） */
export { computeScore, type ScoreItem, type ScoreResult } from './score';

/** 実績（SPEC §12.3）。checkAchievements は今の state で満たしているものすべて */
export { checkAchievements, listAchievements, getAchievementDef, wintersSurvived } from './achievements';
export type { AchievementDef } from '../data/achievements';

/** 野営地の設備（SPEC §14） */
export { build, getCampView, getStructureDef, type CampView, type StructureView } from './camp';

/** 祖霊の加護（SPEC §15） */
export { chooseBlessing, getActiveBonds, getBlessingDef, getBlessingOffer } from './blessings';

/** 冬の種類（SPEC §16） */
export { getWinterKindDef } from './climate';

/** 季節の願い（SPEC §17） */
export { getQuestView, type QuestView } from './quests';

/** 伝説の獣（SPEC §18） */
export { getLegendDef, getLegendView, setHuntTarget, type LegendView } from './legends';

/** 部族の起源（SPEC §19） */
export { collectCodex, mergeCodex, getCodexView, newCodexNames, toRunRecord, getRunsView, CODEX_CATEGORIES, type Codex, type CodexCategory, type CodexView, type RunRecord } from './codex';
export { getOriginDef, listOrigins, type OriginView } from './origins';
export { getTrialDefs, listTrials, trialScore, trialsUnlocked } from './trials';

/** おまかせ・まとめて進める・つぶやき（SPEC §20） */
export { advanceWeeks, previewWork, suggestAssignments, type FastForwardResult, type WorkPreview } from './advisor';
export { getMurmurs, type Murmur } from './murmurs';
export { summarizeTurn, type TurnDelta } from './summary';
