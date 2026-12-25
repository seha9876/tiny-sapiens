// PC 向けのキーボード操作（SPEC §24）。画面にあるボタンを押したのと同じ動きにする。
import { autoAssign, berryOpen, contest, endTurn, fastForward, knapOpen, playback, screen, spearOpen, trackOpen } from './store';

const last = (selector: string): HTMLElement | null => {
  const all = document.querySelectorAll<HTMLElement>(selector);
  return all[all.length - 1] ?? null;
};

/** Enter = 進む・とじる、Esc = とじる、A = おまかせ、F = 4 週まで、1〜9 = 選択肢 */
export function handleKey(e: KeyboardEvent): void {
  if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const target = e.target as HTMLElement | null;
  // 文字入力や、フォーカスのあるボタンの Enter は、もとの動きのまま
  if (target?.closest('input, textarea, select')) return;
  if (e.key === 'Enter' && target?.closest('button, a')) return;

  // 槍投げ・木の実つみ・石割り・足あとたどりのあいだは、画面の中のボタンだけを使う
  if (spearOpen.value || berryOpen.value || knapOpen.value || trackOpen.value || contest.value) return;

  if (playback.value) {
    if (e.key === 'Enter') last('.playback-root')?.click();
    else if (e.key === 'Escape') last('.playback-skip')?.click();
    return;
  }
  // 確認の窓が出ているあいだは、Esc で「やめる」だけ（うっかり決めないように、Enter では進まない）
  const dialog = last('.dialog-root');
  if (dialog) {
    if (e.key === 'Escape') dialog.querySelector<HTMLElement>('.dialog-actions .btn')?.click();
    return;
  }
  const sheet = last('.sheet-root');
  if (sheet) {
    // 洞窟では、うっかり引き返さないように、番号だけを使う
    if (sheet.querySelector('.cave-walker') && !/^[1-9]$/.test(e.key)) return;
    if (e.key === 'Enter' || e.key === 'Escape') sheet.querySelector<HTMLElement>('.sheet-footer .btn:last-child')?.click();
    else if (/^[1-9]$/.test(e.key)) sheet.querySelectorAll<HTMLButtonElement>('.choice-list .choice')[Number(e.key) - 1]?.click();
    return;
  }
  if (screen.value !== 'game') return;
  if (e.key === 'Enter') endTurn();
  else if (e.key === 'a' || e.key === 'A') autoAssign();
  else if (e.key === 'f' || e.key === 'F') fastForward();
}
