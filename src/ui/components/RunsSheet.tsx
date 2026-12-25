import { getRunsView } from '../../core';
import { Sprite } from '../art/Sprite';
import { meta, runsSheetOpen } from '../store';
import { BottomSheet } from './BottomSheet';

/** 歴代の部族（タイトル画面から）。終わったゲームを新しい順に並べる */
export function RunsSheet() {
  if (!runsSheetOpen.value) return null;
  const close = () => (runsSheetOpen.value = false);
  const v = getRunsView(meta.value.runs);
  return (
    <BottomSheet title="歴代の部族" onClose={close} footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}>
      {v.runs.length === 0 ? (
        <p class="codex-hint">まだ記録がありません。ゲームが終わると、ここに残ります。</p>
      ) : (
        <>
          <p class="codex-hint">最近の {v.runs.length} 回のうち、勝利 {v.wins} 回 ／ 最高 {v.best} 点</p>
          <ul class="runs-list">
            {v.runs.map((r) => (
              <li key={r.at} class={r.victory ? 'run-won' : ''}>
                <Sprite id={r.victory ? 'icon.trophy' : 'animal.wolf'} size={36} />
                <span class="run-text">
                  <b>{r.title}</b>
                  <small>{r.detail}</small>
                  <small>{new Date(r.at).toLocaleDateString('ja-JP')}</small>
                </span>
                <b class="run-score">{r.score}<small>点</small></b>
              </li>
            ))}
          </ul>
        </>
      )}
    </BottomSheet>
  );
}
