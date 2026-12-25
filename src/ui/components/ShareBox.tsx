import { useState } from 'preact/hooks';
import type { GameState } from '../../core';
import { buildShareText } from '../../core/report';
import { Sprite } from '../art/Sprite';
import { copyText } from '../store';

/** 結果を人に伝える。コピーと、使える端末では共有 */
export function ShareBox({ state }: { state: GameState }) {
  const [message, setMessage] = useState('');
  const text = buildShareText(state);
  const url = location.origin + location.pathname;
  const canShare = typeof navigator.share === 'function';

  const copy = async () => {
    setMessage((await copyText(`${text}\n${url}`)) ? 'コピーした' : 'コピーできなかった');
    setTimeout(() => setMessage(''), 2000);
  };
  const share = async () => {
    try {
      await navigator.share({ text, url });
    } catch {
      // 失敗・キャンセルは何もしない
    }
  };

  return (
    <section class="share-box" aria-label="結果を伝える">
      <p class="share-text">{text}</p>
      <div class="share-actions">
        <button type="button" class="btn" onClick={copy} aria-live="polite">
          {message || '結果をコピー'}
        </button>
        {canShare ? (
          <button type="button" class="btn" onClick={share}>
            <Sprite id="icon.share" size={20} /> 共有
          </button>
        ) : null}
      </div>
    </section>
  );
}
