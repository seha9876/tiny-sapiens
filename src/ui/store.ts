import { effect, signal } from '@preact/signals';
import {
  advanceTurn,
  advanceWeeks,
  build,
  chooseBlessing,
  setHuntTarget as setHuntTargetCore,
  suggestAssignments,
  summarizeTurn,
  type BlessingId,
  type OriginId,
  type HuntStanceId,
  setHuntStance as setHuntStanceCore,
  type TrialId,
  type StructureId,
  type TurnDelta,
  checkAchievements,
  collectCodex,
  chooseTalent,
  enterCave,
  finishBerries,
  CONTEST_MASTER,
  type ContestId,
  finishKnapping,
  finishTracking,
  type KnapBlow,
  finishSpear,
  goDeeper,
  keepsakeKey,
  leaveCave,
  nextMeal,
  setMeal,
  getAchievementDef,
  renameMember,
  renameTribe,
  getCodexView,
  getDailySetup,
  newCodexNames,
  toRunRecord,
  clampAssignments,
  computeScore,
  seedFromText,
  type Difficulty,
  isAwaitingChoice,
  migrate,
  newGame as createGame,
  newScenario as createScenario,
  getScenarioView,
  judgeScenario,
  research,
  resolveEvent,
  setNamedJob as setNamedJobCore,
  type CommandId,
  discardMigrationOptions,
  type Assignments,
  type GameState,
  type InventionId,
  toScenes,
  trade,
  giveGift,
  holdAlliance,
  holdRite,
  continueAfterVictory,
  inEpilogue,
  improveWarmth,
  makePact,
  type TribeId,
  type LogEntry,
  type Scene,
  type TurnResult,
} from '../core';
import { loadSettings, saveSettings, type Settings } from '../persistence/settings';
import { setHaptics } from './audio/haptics';
import { playSound, setSoundOptions, type SoundId } from './audio/sound';
import { loadMeta, recordBest, recordCodex, recordDaily, recordRun, recordContest, recordScenario, setKeepsake, unlockAchievements, type Meta } from '../persistence/meta';
import { clearAllData, clearSave, loadGame, saveGame, slotOf, type SaveSlot } from '../persistence/save';

export type Screen = 'title' | 'game' | 'end';
export type CommandKey = Exclude<keyof Assignments, 'rest'>;

export const game = signal<GameState | null>(null);
export const draft = signal<Assignments>({ gather: 0, hunt: 0, craft: 0, scout: 0 });
/** 結果シートに出す未読のログ。空でなければシートを開く */
export const pendingLog = signal<LogEntry[]>([]);
/** ターン結果の演出（場面の列）。null でなければ再生中 */
export const playback = signal<Scene[] | null>(null);
export const screen = signal<Screen>('title');
export const inventionSheetOpen = signal(false);
/** 年代記シートを開いているか */
export const chronicleSheetOpen = signal(false);
/** 部族シートを開いているか */
export const tribesSheetOpen = signal(false);
/** メンバー詳細シートで開いているメンバーの id */
export const memberSheet = signal<number | null>(null);
/** ネームドの仕事を決めるシートを開いているか */
export const namedSheetOpen = signal(false);
/** 'here' = 今いる土地の情報、'choose' = 移住先を選ぶ */
export const regionSheet = signal<'here' | 'choose' | null>(null);
/** 野営地シートを開いているか */
export const campSheetOpen = signal(false);
/** 設定・遊び方のシートを開いているか */
export const settingsSheetOpen = signal(false);
export const helpSheetOpen = signal(false);
/** 結果シートに出す、ターンの前後の増減。null なら出さない */
export const turnDelta = signal<TurnDelta[] | null>(null);
/** 効果音・演出の速さなど */
export const settings = signal<Settings>(loadSettings());
setSoundOptions({ enabled: settings.value.sound, volume: settings.value.volume });
effect(() => setHaptics(settings.value.haptics));
/** タイトル画面が「つづきから」を出すかどうか */
export const saveExists = signal(loadGame() !== null);
/** シナリオ・今日の部族の途中のセーブの名前（なければ null） */
export const sideSave = signal<string | null>(readSideSave());

function readSideSave(): string | null {
  const s = loadGame('side');
  if (!s) return null;
  return getScenarioView(s)?.name ?? `今日の部族（${s.daily ?? ''}）`;
}

/** 保存されているセーブがあるかを、読みなおす */
function refreshSaves() {
  saveExists.value = loadGame() !== null;
  sideSave.value = readSideSave();
}

/** セーブとは別に残す記録（解除した実績・難易度ごとの最高点） */
export const meta = signal<Meta>(loadMeta());
export interface Toast {
  key: string;
  kind: 'achievement' | 'codex';
  text: string;
}
/** 解除した実績と、図鑑に載ったものの知らせ（先頭から順に出す） */
export const toasts = signal<Toast[]>([]);
/** 実績シート（タイトル画面）を開いているか */
export const achievementsSheetOpen = signal(false);
/** 図鑑・歴代の部族のシート（タイトル画面）を開いているか */
export const codexSheetOpen = signal(false);
export const runsSheetOpen = signal(false);
/** 今回のゲームの終了で、その難易度の最高点を更新したか */
export const newBest = signal(false);

/** 設定を変えて保存する */
export function updateSettings(patch: Partial<Settings>) {
  settings.value = { ...settings.value, ...patch };
  saveSettings(settings.value);
  setSoundOptions({ enabled: settings.value.sound, volume: settings.value.volume });
}

/** 開いているシートをすべて閉じる */
function closeSheets() {
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  memberSheet.value = null;
  namedSheetOpen.value = false;
  chronicleSheetOpen.value = false;
  tribesSheetOpen.value = false;
  campSheetOpen.value = false;
  settingsSheetOpen.value = false;
  helpSheetOpen.value = false;
  spearOpen.value = false;
  berryOpen.value = false;
  knapOpen.value = false;
  trackOpen.value = false;
  caveOpen.value = false;
}

function resetDraft(state: GameState, from: Assignments = state.lastAssignments) {
  draft.value = clampAssignments(state, from);
}

/** 状態を更新して自動セーブする */
function commit(state: GameState) {
  game.value = state;
  saveGame(state);
  if (slotOf(state) === 'main') saveExists.value = true;
  else sideSave.value ??= readSideSave();
}

function showOrFinish(log: LogEntry[]) {
  const s = game.value;
  if (log.length > 0) pendingLog.value = log;
  else if (s && s.status !== 'playing') screen.value = 'end';
}

/** 状態が変わったあと: 実績を判定して meta に足し、ゲームが終わったら最高点を更新する */
function trackProgress(prev: GameState | null, state: GameState) {
  const before = meta.value.codex;
  meta.value = recordCodex(meta.value, collectCodex(state));
  const scenario = getScenarioView(state);
  if (scenario && state.status === 'won') meta.value = recordScenario(meta.value, scenario.id, scenario.stars);
  const done = Object.keys(meta.value.scenarios).length;
  const unlocked = unlockAchievements(meta.value, checkAchievements(state, getCodexView(meta.value.codex).percent, done), Date.now());
  meta.value = unlocked.meta;
  const added: Toast[] = unlocked.added.map((id) => ({ key: id, kind: 'achievement', text: getAchievementDef(id)?.name ?? id }));
  // 始めたばかりの土地などは知らせない
  const names = prev ? newCodexNames(before, meta.value.codex) : [];
  if (names.length > 0) added.push({ key: `codex-${names.join()}`, kind: 'codex', text: names.length > 1 ? `${names[0]} ほか ${names.length - 1} 件` : names[0]! });
  if (added.length > 0) toasts.value = [...toasts.value, ...added];
  if (scenario) return;
  // 勝ったあとの物語では、得点や歴代の記録を残さない（勝ったときに残してある）
  if (state.status !== 'playing' && prev?.status === 'playing' && !inEpilogue(state)) {
    meta.value = recordRun(meta.value, toRunRecord(state, Date.now()));
    const best = recordBest(meta.value, state.difficulty, computeScore(state).total);
    meta.value = best.meta;
    newBest.value = best.isNewBest;
    if (state.daily) meta.value = recordDaily(meta.value, state.daily, computeScore(state).total);
  }
}

/** 先頭のトーストを消す */
export function dismissToast() {
  toasts.value = toasts.value.slice(1);
}

/** 文字をクリップボードへ写す。できなかったら false（何も起こさない） */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** 結果を反映する。sound は、演出を出さないとき（または演出のない操作）に鳴らす音 */
function apply(raw: TurnResult, options: { sound?: SoundId; delta?: boolean } = {}) {
  const result = judgeScenario(raw);
  const prev = game.value;
  turnDelta.value = options.delta && prev ? summarizeTurn(prev, result.state) : null;
  commit(result.state);
  trackProgress(prev, result.state);
  // 週の途中の操作（発明・交易など）で、決めかけの割り振りが消えないようにする
  resetDraft(result.state, draft.value);
  const scenes = toScenes(result.log);
  playback.value = scenes.length > 0 && settings.value.speed !== 'off' ? scenes : null;
  if (options.sound) playSound(options.sound);
  else if (scenes.length > 0 && playback.value === null) playSound(result.log.some((e) => e.scene === 'death') ? 'death' : result.log.some((e) => e.tone === 'bad') ? 'bad' : 'turn');
  showOrFinish(result.log);
}

/** 次の部族に、受けついだ形見を持たせるか */
export const useKeepsake = signal(true);

export function doChooseKeepsake(id: string) {
  const s = game.value;
  if (!s) return;
  meta.value = setKeepsake(meta.value, id, keepsakeKey(s));
  useKeepsake.value = true;
  playSound('select');
}

/** はじめから。seedText が空ならランダムなシード、あればその文字からシードを作る */
export function newGame(difficulty: Difficulty = 'normal', seedText = '', origin: OriginId = 'wanderers', trials: TrialId[] = []) {
  const seed = seedText.trim() === '' ? Date.now() % 2147483647 : seedFromText(seedText);
  start(createGame(seed, difficulty, { origin, trials, keepsake: useKeepsake.value ? meta.value.keepsake?.id : undefined }));
}

/** シナリオえらびを開いているか */
/** わざくらべの一覧と、遊んでいるわざ（SPEC §37） */
export const contestSheetOpen = signal(false);
export const contest = signal<{ id: ContestId; seed: number } | null>(null);

export function startContest(id: ContestId) {
  contestSheetOpen.value = false;
  contest.value = { id, seed: Math.floor(Math.random() * 0x7fffffff) };
}

/** 5 本おわったとき。記録をのこし、いちばんよい点かどうかを返す */
export function doFinishContest(id: ContestId, total: number): boolean {
  const next = recordContest(meta.value, id, total);
  const isBest = next !== meta.value;
  meta.value = next;
  if (total >= CONTEST_MASTER) {
    const r = unlockAchievements(meta.value, ['contest_master'], Date.now());
    meta.value = r.meta;
    toasts.value = [...toasts.value, ...r.added.map((a) => ({ key: a, kind: 'achievement' as const, text: getAchievementDef(a)?.name ?? a }))];
  }
  return isBest;
}

export const scenarioSheetOpen = signal(false);

export function newScenarioGame(id: string) {
  scenarioSheetOpen.value = false;
  const state = createScenario(id);
  start(state);
  // はじまりの物語と目標を、最初に見せる
  const v = getScenarioView(state)!;
  pendingLog.value = [
    { tone: 'event', text: v.story },
    { tone: 'good', text: `目標: ${v.weeksLeft} 週のうちに、${v.goalText}` },
    { tone: 'info', text: `★3： ${v.starTexts[0]} ／ ★2： ${v.starTexts[1]}` },
  ];
}

/** 今日の日付（端末の時刻で YYYY-MM-DD） */
export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 今日の部族: 日付から決まるシードで、誰でも同じ始まり方になる（ふつう。起源と試練は日替わり） */
export function newDailyGame() {
  const date = todayKey();
  const { seed, origin, trials } = getDailySetup(date);
  start(createGame(seed, 'normal', { origin, trials, daily: date }));
}

function start(state: GameState) {
  newBest.value = false;
  clearSave(slotOf(state));
  sideSave.value = readSideSave();
  turnDelta.value = null;
  pendingLog.value = [];
  playback.value = null;
  closeSheets();
  commit(state);
  // はじまりの土地は、知らせを出さずに図鑑へ
  meta.value = recordCodex(meta.value, collectCodex(state));
  // 最初の週は、おまかせの割り振りをお手本として入れておく
  draft.value = suggestAssignments(state);
  screen.value = 'game';
  if (!settings.value.seenHelp) helpSheetOpen.value = true;
  else playSound('season');
}

export function continueGame(slot: SaveSlot = 'main') {
  const state = loadGame(slot);
  if (!state) {
    refreshSaves();
    return;
  }
  game.value = state;
  resetDraft(state);
  pendingLog.value = [];
  playback.value = null;
  closeSheets();
  screen.value = state.status === 'playing' ? 'game' : 'end';
}

export function setAssignment(cmd: CommandKey, n: number) {
  const s = game.value;
  if (!s) return;
  draft.value = clampAssignments(s, { ...draft.value, [cmd]: Math.max(0, n) });
  playSound('tap');
}

/** ネームドの仕事を変える（ターンをまたいで残る。自動セーブする） */
export function setNamedJob(id: number, job: CommandId) {
  const s = game.value;
  if (!s || s.status !== 'playing') return;
  const next = setNamedJobCore(s, id, job);
  if (next !== s) commit(next);
}

export function endTurn() {
  const s = game.value;
  if (!s || s.status !== 'playing' || isAwaitingChoice(s)) return;
  apply(advanceTurn(s, draft.value), { delta: true });
}

/** 同じ割り振りで、何か起きるまで最大 4 週進める。演出は出さず、結果シートにまとめて出す */
export function fastForward() {
  const s = game.value;
  if (!s || s.status !== 'playing' || isAwaitingChoice(s)) return;
  const r = advanceWeeks(s, draft.value);
  const important = r.log.filter((e) => e.scene === 'event' || e.scene === 'death' || e.scene === 'season' || e.scene === 'quest' || e.scene === 'birth' || e.legend);
  apply(r, { delta: true });
  // 途中の週の採集などは飛ばし、大事な場面だけを見せる
  const scenes = toScenes(important);
  playback.value = scenes.length > 0 && settings.value.speed !== 'off' ? scenes : null;
}

/** おまかせで人数を割り振る（ネームドの仕事は変えない） */
export function autoAssign() {
  const s = game.value;
  if (!s) return;
  draft.value = suggestAssignments(s);
  playSound('select');
}

/** 槍投げの画面を開いているか */
export const spearOpen = signal(false);

/** 木の実つみの画面を開いているか */
export const berryOpen = signal(false);

/** 足あとたどりの画面を開いているか */
export const trackOpen = signal(false);

export function doFinishTracking(taps: number[]) {
  const s = game.value;
  trackOpen.value = false;
  if (!s) return;
  const next = finishTracking(s, clampAssignments(s, draft.value), taps);
  if (next === s) return;
  commit(next);
  trackProgress(s, next);
}

/** 石割りの画面を開いているか */
export const knapOpen = signal(false);

export function doFinishKnapping(blows: KnapBlow[]) {
  const s = game.value;
  knapOpen.value = false;
  if (!s) return;
  const next = finishKnapping(s, clampAssignments(s, draft.value), blows);
  if (next === s) return;
  commit(next);
  trackProgress(s, next);
}

export function doFinishBerries(picked: number[]) {
  const s = game.value;
  berryOpen.value = false;
  if (!s) return;
  const next = finishBerries(s, clampAssignments(s, draft.value), picked);
  if (next === s) return;
  commit(next);
  trackProgress(s, next);
}

export function doFinishSpear(hits: number) {
  const s = game.value;
  spearOpen.value = false;
  if (!s) return;
  const next = finishSpear(s, clampAssignments(s, draft.value), hits);
  if (next === s) return;
  commit(next);
  trackProgress(s, next);
}

export function doRenameMember(id: number, name: string) {
  const s = game.value;
  if (!s) return;
  const next = renameMember(s, id, name);
  if (next !== s) commit(next);
}

export function doRenameTribe(name: string) {
  const s = game.value;
  if (!s) return;
  const next = renameTribe(s, name);
  if (next !== s) commit(next);
}

export function doHoldRite(id: string) {
  const s = game.value;
  if (!s) return;
  campSheetOpen.value = false;
  apply(holdRite(s, id), { sound: 'quest' });
}

export function doBuild(id: StructureId) {
  const s = game.value;
  if (!s) return;
  campSheetOpen.value = false;
  apply(build(s, id), { sound: 'build' });
}

export function doChooseBlessing(id: BlessingId) {
  const s = game.value;
  if (!s) return;
  apply(chooseBlessing(s, id), { sound: 'blessing' });
}

export function doChooseTalent(memberId: number, id: string) {
  const s = game.value;
  if (!s) return;
  apply(chooseTalent(s, memberId, id), { sound: 'blessing' });
}

/** 洞窟たんけんの、送り出す人をえらぶ画面を開いているか */
export const caveOpen = signal(false);

export function doEnterCave(heroId: number) {
  const s = game.value;
  if (!s) return;
  const next = enterCave(s, heroId);
  if (next === s) return;
  caveOpen.value = false;
  campSheetOpen.value = false;
  commit(next);
  playSound('hunt_wait');
}

export function doGoDeeper(index: number) {
  const s = game.value;
  if (!s) return;
  const r = goDeeper(s, index);
  if (r.log.length > 0) return apply(r);
  commit(r.state);
  playSound('good');
}

export function doLeaveCave() {
  const s = game.value;
  if (s?.cave) apply(leaveCave(s), { sound: 'quest' });
}

/** 狩りの相手（今週の獲物・伝説の獣）を切り替える。自動セーブする */
export function doSetHuntTarget(target: 'prey' | 'legend') {
  const s = game.value;
  if (!s) return;
  const next = setHuntTargetCore(s, target);
  if (next !== s) {
    commit(next);
    playSound('select');
  }
}

/** 食事の量を、次のものに変える */
export function doCycleMeal() {
  const s = game.value;
  if (!s) return;
  commit(setMeal(s, nextMeal(s)));
  playSound('select');
}

/** 狩りの構えを変える。自動セーブする */
export function doSetHuntStance(id: HuntStanceId) {
  const s = game.value;
  if (!s) return;
  const next = setHuntStanceCore(s, id);
  if (next !== s) {
    commit(next);
    playSound('select');
  }
}

/** 選択待ちのイベントで index 番目の選択肢を選ぶ。結果は演出 → ResultSheet で見せる */
export function doResolveEvent(index: number) {
  const s = game.value;
  if (!s || !s.pendingEvent) return;
  apply(resolveEvent(s, index));
}

export function doResearch(id: InventionId) {
  const s = game.value;
  if (!s) return;
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  apply(research(s, id), { sound: 'research' });
}

export function doImproveWarmth() {
  const s = game.value;
  if (!s) return;
  inventionSheetOpen.value = false;
  apply(improveWarmth(s), { sound: 'research' });
}

/** 部族と index 番目の申し出で交易する（ログが短いので演出は出さず、結果シートだけ） */
export function doTrade(tribeId: TribeId, index: number) {
  const s = game.value;
  if (!s) return;
  apply(trade(s, tribeId, index), { sound: 'good' });
}

export function doGift(id: TribeId) {
  const s = game.value;
  if (!s) return;
  apply(giveGift(s, id), { sound: 'good' });
}

export function doPact(id: TribeId) {
  const s = game.value;
  if (!s) return;
  tribesSheetOpen.value = false;
  apply(makePact(s, id), { sound: 'blessing' });
}

export function doAlliance() {
  const s = game.value;
  if (!s) return;
  tribesSheetOpen.value = false;
  apply(holdAlliance(s), { sound: 'legend' });
}

export function doMigrate(index: number) {
  const s = game.value;
  if (!s) return;
  regionSheet.value = null;
  apply(migrate(s, index), { sound: 'season' });
}

export function doDiscardMigrationOptions() {
  const s = game.value;
  if (!s) return;
  regionSheet.value = null;
  apply(discardMigrationOptions(s));
}

/** 演出を終えて一覧シートを出す */
export function finishPlayback() {
  playback.value = null;
}

/** 結果シートを閉じる。ゲーム終了なら終了画面へ */
export function closeResult() {
  pendingLog.value = [];
  playback.value = null;
  turnDelta.value = null;
  const s = game.value;
  if (s && s.status !== 'playing') {
    screen.value = 'end';
    playSound(s.status === 'won' ? 'win' : 'lose');
  }
}

/** 保存データを読み直して、タイトルに戻る（バックアップを読み込んだあと） */
export function reloadAll() {
  closeSheets();
  meta.value = loadMeta();
  settings.value = loadSettings();
  setSoundOptions({ enabled: settings.value.sound, volume: settings.value.volume });
  toasts.value = [];
  refreshSaves();
  game.value = null;
  pendingLog.value = [];
  playback.value = null;
  screen.value = 'title';
}

/** タイトル画面から: このゲームの保存データをすべて消す */
export function deleteAllData() {
  clearAllData();
  // 実績・最高点も一緒に消える（キーが同じ接頭辞のため）
  meta.value = loadMeta();
  settings.value = loadSettings();
  setSoundOptions({ enabled: settings.value.sound, volume: settings.value.volume });
  toasts.value = [];
  refreshSaves();
  game.value = null;
  pendingLog.value = [];
  playback.value = null;
}

/** 終了画面から: 勝った部族のつづきを始める */
export function doContinueAfterVictory() {
  const s = game.value;
  if (!s) return;
  screen.value = 'game';
  apply(continueAfterVictory(s), { sound: 'season' });
}

/** 終了画面から: セーブを消してタイトルへ */
export function backToTitle() {
  if (game.value) clearSave(slotOf(game.value));
  leaveToTitle();
}

/** 遊んでいる途中で、セーブを残したままタイトルへ */
export function leaveToTitle() {
  closeSheets();
  settingsSheetOpen.value = false;
  refreshSaves();
  game.value = null;
  pendingLog.value = [];
  playback.value = null;
  screen.value = 'title';
}
