import { signal } from '@preact/signals';
import {
  advanceTurn,
  checkAchievements,
  clampAssignments,
  computeScore,
  seedFromText,
  type AchievementId,
  type Difficulty,
  isAwaitingChoice,
  migrate,
  newGame as createGame,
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
  type TribeId,
  type LogEntry,
  type Scene,
  type TurnResult,
} from '../core';
import { loadMeta, recordBest, unlockAchievements, type Meta } from '../persistence/meta';
import { clearAllData, clearSave, loadGame, saveGame } from '../persistence/save';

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
/** タイトル画面が「つづきから」を出すかどうか */
export const saveExists = signal(loadGame() !== null);
/** セーブとは別に残す記録（解除した実績・難易度ごとの最高点） */
export const meta = signal<Meta>(loadMeta());
/** 解除したばかりで、まだトーストに出していない実績（先頭から順に出す） */
export const achievementToasts = signal<AchievementId[]>([]);
/** 実績シート（タイトル画面）を開いているか */
export const achievementsSheetOpen = signal(false);
/** 今回のゲームの終了で、その難易度の最高点を更新したか */
export const newBest = signal(false);

function resetDraft(state: GameState) {
  draft.value = clampAssignments(state, state.lastAssignments);
}

/** 状態を更新して自動セーブする */
function commit(state: GameState) {
  game.value = state;
  saveGame(state);
  saveExists.value = true;
}

function showOrFinish(log: LogEntry[]) {
  const s = game.value;
  if (log.length > 0) pendingLog.value = log;
  else if (s && s.status !== 'playing') screen.value = 'end';
}

/** 状態が変わったあと: 実績を判定して meta に足し、ゲームが終わったら最高点を更新する */
function trackProgress(prev: GameState | null, state: GameState) {
  const unlocked = unlockAchievements(meta.value, checkAchievements(state), Date.now());
  meta.value = unlocked.meta;
  if (unlocked.added.length > 0) achievementToasts.value = [...achievementToasts.value, ...unlocked.added];
  if (state.status !== 'playing' && prev?.status === 'playing') {
    const best = recordBest(meta.value, state.difficulty, computeScore(state).total);
    meta.value = best.meta;
    newBest.value = best.isNewBest;
  }
}

/** 先頭のトーストを消す */
export function dismissAchievementToast() {
  achievementToasts.value = achievementToasts.value.slice(1);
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

function apply(result: TurnResult) {
  const prev = game.value;
  commit(result.state);
  trackProgress(prev, result.state);
  resetDraft(result.state);
  const scenes = toScenes(result.log);
  playback.value = scenes.length > 0 ? scenes : null;
  showOrFinish(result.log);
}

/** はじめから。seedText が空ならランダムなシード、あればその文字からシードを作る */
export function newGame(difficulty: Difficulty = 'normal', seedText = '') {
  const seed = seedText.trim() === '' ? Date.now() % 2147483647 : seedFromText(seedText);
  const state = createGame(seed, difficulty);
  newBest.value = false;
  clearSave();
  pendingLog.value = [];
  playback.value = null;
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  memberSheet.value = null;
  namedSheetOpen.value = false;
  chronicleSheetOpen.value = false;
  tribesSheetOpen.value = false;
  commit(state);
  resetDraft(state);
  screen.value = 'game';
}

export function continueGame() {
  const state = loadGame();
  if (!state) {
    saveExists.value = false;
    return;
  }
  game.value = state;
  resetDraft(state);
  pendingLog.value = [];
  playback.value = null;
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  memberSheet.value = null;
  namedSheetOpen.value = false;
  chronicleSheetOpen.value = false;
  tribesSheetOpen.value = false;
  screen.value = state.status === 'playing' ? 'game' : 'end';
}

export function setAssignment(cmd: CommandKey, n: number) {
  const s = game.value;
  if (!s) return;
  draft.value = clampAssignments(s, { ...draft.value, [cmd]: Math.max(0, n) });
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
  apply(advanceTurn(s, draft.value));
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
  apply(research(s, id));
}

/** 部族と index 番目の申し出で交易する（ログが短いので演出は出さず、結果シートだけ） */
export function doTrade(tribeId: TribeId, index: number) {
  const s = game.value;
  if (!s) return;
  apply(trade(s, tribeId, index));
}

export function doMigrate(index: number) {
  const s = game.value;
  if (!s) return;
  regionSheet.value = null;
  apply(migrate(s, index));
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
  const s = game.value;
  if (s && s.status !== 'playing') screen.value = 'end';
}

/** タイトル画面から: このゲームの保存データをすべて消す */
export function deleteAllData() {
  clearAllData();
  // 実績・最高点も一緒に消える（キーが同じ接頭辞のため）
  meta.value = loadMeta();
  achievementToasts.value = [];
  saveExists.value = false;
  game.value = null;
  pendingLog.value = [];
  playback.value = null;
}

/** 終了画面から: セーブを消してタイトルへ */
export function backToTitle() {
  chronicleSheetOpen.value = false;
  tribesSheetOpen.value = false;
  clearSave();
  saveExists.value = false;
  game.value = null;
  pendingLog.value = [];
  playback.value = null;
  screen.value = 'title';
}
