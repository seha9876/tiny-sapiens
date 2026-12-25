import { useEffect } from 'preact/hooks';
import { Sprite } from '../art/Sprite';
import { dismissToast, playback, toasts } from '../store';

const SHOW_MS = { achievement: 3000, codex: 2000 } as const;

/** これだけ出ていれば、見えたとみなす */
const SEEN_MS = 600;

/** 画面の上に「実績解除」「図鑑に載った」を少しのあいだ出す。複数あれば順に出す */
export function ToastHost() {
  // 演出のあいだは待つ（狩りの結果などが先にわかってしまわないように）
  const toast = playback.value ? undefined : toasts.value[0];
  useEffect(() => {
    if (!toast) return;
    const shownAt = Date.now();
    const timer = setTimeout(dismissToast, SHOW_MS[toast.kind]);
    return () => {
      clearTimeout(timer);
      // 次の演出で隠れたとき、もう目に入っていれば終わりにする（同じ知らせを何度も出さない）
      if (toasts.value[0] === toast && Date.now() - shownAt >= SEEN_MS) dismissToast();
    };
  }, [toast]);
  if (!toast) return null;
  const isCodex = toast.kind === 'codex';
  return (
    <div class="toast-root" role="status" aria-live="polite">
      <div class={`toast${isCodex ? ' toast-codex' : ''}`} key={toast.key}>
        <Sprite id={isCodex ? 'icon.chronicle' : 'icon.trophy'} size={28} />
        <span class="toast-text">
          <small>{isCodex ? '図鑑に載った' : '実績解除'}</small>
          <b>{toast.text}</b>
        </span>
      </div>
    </div>
  );
}
