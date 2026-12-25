import { useEffect, useState } from 'preact/hooks';
import { clampAssignments, getTrackView, trackState, type TrackView } from '../../core';
import { Pupils } from './Pupils';
import type { RoundProps } from './roundProps';
import { Sprite } from '../art/Sprite';
import { playSound } from '../audio/sound';
import { doFinishTracking, draft, game, trackOpen } from '../store';

/** ぜんぶの足あとが見えてから、消えるまで */
const HOLD_MS = 500;

/** 足あとたどり（SPEC §36）。見えて消えた足あとを、おぼえて順に押す */
export function TrackGame() {
  const s = game.value;
  if (!s || !trackOpen.value) return null;
  const view = getTrackView(s, clampAssignments(s, draft.value));
  if (!view) return null;
  return <TrackPlay key={s.week} view={view} onFinish={doFinishTracking} onQuit={() => (trackOpen.value = false)} />;
}

const RESULTS = ['見失ってしまった…', 'なんとか追いついた', '見事にたどった！', '一歩もまよわなかった！'];

export function TrackPlay({ view, onFinish, onQuit, round }: RoundProps<TrackView, number[]>) {
  const { path, cols, rows, stepSeconds, effects } = view;
  /** 見えている歩数。null = まだはじめていない、path.length をこえたら消えて、たどる番 */
  const [shown, setShown] = useState<number | null>(null);
  const [taps, setTaps] = useState<number[]>([]);
  const showing = shown !== null && shown <= path.length;
  const now = trackState(path, taps);
  const playing = shown !== null && !showing && !now.over;
  const last = taps[taps.length - 1];
  const missed = last !== undefined && last !== path[now.steps - 1] ? last : undefined;

  useEffect(() => {
    if (!showing) return;
    if (shown > 0 && shown <= path.length) playSound('tap');
    const timer = setTimeout(() => setShown(shown + 1), shown === path.length ? HOLD_MS : stepSeconds * 1000);
    return () => clearTimeout(timer);
  }, [shown]);

  const tap = (cell: number) => {
    const next = [...taps, cell];
    playSound(trackState(path, next).steps > now.steps ? 'good' : 'bad');
    setTaps(next);
  };

  return (
    <div class="spear-root" role="dialog" aria-modal="true" aria-label="足あとたどり">
      <div class="spear-card">
        <h2>{round ? `${round} ` : ''}足あとたどり</h2>
        <div class="track-field" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols * rows }, (_, cell) => {
            const step = path.indexOf(cell);
            // 見せているあいだは出た分、たどる番はたどれた分、終わったら全部
            const visible = step >= 0 && (showing ? step < shown : shown !== null && (now.over || step < now.steps));
            const found = visible && !showing && step < now.steps;
            return (
              <button type="button" key={cell} disabled={!playing || visible} onClick={() => tap(cell)}
                class={`track-cell${found ? ' found' : ''}${cell === missed ? ' missed' : ''}`}
                aria-label={`上から ${Math.floor(cell / cols) + 1}・左から ${(cell % cols) + 1}${visible ? `（足あと ${step + 1} 歩目）` : ''}`}>
                {visible ? <Sprite id="icon.cmd.scout" size={34} /> : null}
              </button>
            );
          })}
        </div>
        <p class="berry-score track-score" role="status">
          {shown === null ? `足あとが ${path.length} 歩、下から上へつづく。おぼえて順に押そう` : showing ? 'よく見て、おぼえよう…' : now.over ? `${now.steps} / ${path.length} 歩` : `${now.steps} / ${path.length} 歩・まちがえてよいのは あと ${now.missesLeft} 回`}
        </p>
        {now.over ? (
          <>
            <p class="spear-result"><b>{RESULTS[now.grade]}</b> {effects[now.grade]}</p>
            <Pupils names={view.pupils} perfect={now.grade === effects.length - 1} />
            <button type="button" class="btn btn-primary btn-wide" onClick={() => onFinish(taps)}>{round ? 'つぎへ' : now.grade > 0 ? '偵察にいかす' : 'また今度'}</button>
          </>
        ) : (
          // たどるあいだも場所をあけておき、マスの位置がずれないようにする
          <div class="berry-actions" style={{ visibility: shown === null ? 'visible' : 'hidden' }}>
            <button type="button" class="btn" onClick={onQuit}>やめておく</button>
            <button type="button" class="btn btn-primary" onClick={() => setShown(0)}>はじめる</button>
          </div>
        )}
      </div>
    </div>
  );
}
