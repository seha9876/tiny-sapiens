import { useEffect, useRef, useState } from 'preact/hooks';
import { clampAssignments, getBerryView, scoreBerries, type BerryView } from '../../core';
import { Pupils } from './Pupils';
import type { RoundProps } from './roundProps';
import { Sprite } from '../art/Sprite';
import { playSound } from '../audio/sound';
import { berryOpen, doFinishBerries, draft, game } from '../store';

/** 木の実つみ（SPEC §32）。赤い実をタップし、毒きのこはさわらない */
export function BerryGame() {
  const s = game.value;
  if (!s || !berryOpen.value) return null;
  const view = getBerryView(s, clampAssignments(s, draft.value));
  if (!view) return null;
  return <BerryPlay key={s.week} view={view} onFinish={doFinishBerries} onQuit={() => (berryOpen.value = false)} />;
}

export function BerryPlay({ view, onFinish, onQuit, round }: RoundProps<BerryView, number[]>) {
  const { items, seconds, slots, grades } = view;
  /** null = まだはじめていない */
  const [time, setTime] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const started = useRef(0);
  const running = time !== null && time < seconds;
  const done = time !== null && !running;
  const { score, grade } = scoreBerries(items, picked);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTime((performance.now() - started.current) / 1000), 50);
    return () => clearInterval(timer);
  }, [running]);

  const begin = () => {
    started.current = performance.now();
    setTime(0);
    playSound('tap');
  };
  const pick = (i: number) => {
    if (picked.includes(i)) return;
    setPicked([...picked, i]);
    playSound(items[i]!.kind === 'ripe' ? 'good' : 'bad');
  };

  return (
    <div class="spear-root" role="dialog" aria-modal="true" aria-label="木の実つみ">
      <div class="spear-card">
        <h2>{round ? `${round} ` : ''}木の実つみ</h2>
        {time === null ? (
          <ul class="berry-rules">
            <li><Sprite id="berry.ripe" size={48} /><span><b>赤い実をタップ</b> 1 つで 1 点</span></li>
            <li><Sprite id="berry.poison" size={48} /><span><b>毒きのこはさわらない</b> 点がへる</span></li>
          </ul>
        ) : (
          <>
            <div class="berry-time" aria-hidden="true"><i style={{ width: `${Math.max(0, 100 - (time / seconds) * 100)}%` }} /></div>
            <div class="berry-field">
              {Array.from({ length: slots }, (_, slot) => {
                const i = running ? items.findIndex((x) => x.slot === slot && x.from <= time && time < x.to) : -1;
                const item = items[i];
                const got = picked.includes(i);
                return (
                  <button type="button" key={slot} class={`berry-slot${got ? (item!.kind === 'ripe' ? ' got' : ' ouch') : ''}`} disabled={!item || got} onPointerDown={() => item && pick(i)} onClick={() => item && pick(i)} aria-label={item ? (item.kind === 'ripe' ? '赤い実' : '毒きのこ') : '茂み'}>
                    <Sprite id="berry.bush" width="100%" height="100%" />
                    {item ? <span class="berry-item" key={i}><Sprite id={`berry.${item.kind}`} width="100%" height="100%" /></span> : null}
                  </button>
                );
              })}
            </div>
          </>
        )}
        <p class="berry-score" role="status">
          {time === null ? `${seconds} 秒のあいだに、たくさんつもう` : <>{score} 点 {grades.map((g, i) => (i === 0 ? null : <span key={i} class={grade >= i ? 'on' : ''}>{g.score} 点</span>))}</>}
        </p>
        {done ? (
          <>
            <p class="spear-result"><b>{['もうひといき…', 'まずまず！', 'たくさんとれた！', 'かごがいっぱい！'][grade]}</b> {round ? '' : grade > 0 ? '今週の' : '今週の採集は'}{grades[grade]!.effect}</p>
            <Pupils names={view.pupils} perfect={grade === grades.length - 1} />
            <button type="button" class="btn btn-primary btn-wide" onClick={() => onFinish(picked)}>{round ? 'つぎへ' : '採集にいかす'}</button>
          </>
        ) : time === null ? (
          <div class="berry-actions">
            <button type="button" class="btn" onClick={onQuit}>やめておく</button>
            <button type="button" class="btn btn-primary" ref={(el) => el?.focus()} onClick={begin}>はじめる</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
