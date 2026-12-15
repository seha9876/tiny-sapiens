import { signal } from '@preact/signals';
import {
  advanceTurn,
  clampAssignments,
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

function apply(result: TurnResult) {
  commit(result.state);
  resetDraft(result.state);
  const scenes = toScenes(result.log);
  playback.value = scenes.length > 0 ? scenes : null;
  showOrFinish(result.log);
}

export function newGame() {
  const state = createGame(Date.now() % 2147483647);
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
