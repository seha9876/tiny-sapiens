import { signal } from '@preact/signals';
import {
  advanceTurn,
  clampAssignments,
  migrate,
  newGame as createGame,
  research,
  discardMigrationOptions,
  type Assignments,
  type GameState,
  type InventionId,
  type LogEntry,
  type TurnResult,
} from '../core';
import { clearAllData, clearSave, loadGame, saveGame } from '../persistence/save';

export type Screen = 'title' | 'game' | 'end';
export type CommandKey = Exclude<keyof Assignments, 'rest'>;

export const game = signal<GameState | null>(null);
export const draft = signal<Assignments>({ gather: 0, hunt: 0, craft: 0, scout: 0 });
/** 結果シートに出す未読のログ。空でなければシートを開く */
export const pendingLog = signal<LogEntry[]>([]);
export const screen = signal<Screen>('title');
export const inventionSheetOpen = signal(false);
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
  showOrFinish(result.log);
}

export function newGame() {
  const state = createGame(Date.now() % 2147483647);
  clearSave();
  pendingLog.value = [];
  inventionSheetOpen.value = false;
  regionSheet.value = null;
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
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  screen.value = state.status === 'playing' ? 'game' : 'end';
}

export function setAssignment(cmd: CommandKey, n: number) {
  const s = game.value;
  if (!s) return;
  draft.value = clampAssignments(s, { ...draft.value, [cmd]: Math.max(0, n) });
}

export function endTurn() {
  const s = game.value;
  if (!s || s.status !== 'playing') return;
  apply(advanceTurn(s, draft.value));
}

export function doResearch(id: InventionId) {
  const s = game.value;
  if (!s) return;
  inventionSheetOpen.value = false;
  regionSheet.value = null;
  apply(research(s, id));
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

/** 結果シートを閉じる。ゲーム終了なら終了画面へ */
export function closeResult() {
  pendingLog.value = [];
  const s = game.value;
  if (s && s.status !== 'playing') screen.value = 'end';
}

/** タイトル画面から: このゲームの保存データをすべて消す */
export function deleteAllData() {
  clearAllData();
  saveExists.value = false;
  game.value = null;
  pendingLog.value = [];
}

/** 終了画面から: セーブを消してタイトルへ */
export function backToTitle() {
  clearSave();
  saveExists.value = false;
  game.value = null;
  pendingLog.value = [];
  screen.value = 'title';
}
