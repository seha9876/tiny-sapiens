import { useEffect, useRef, useState } from 'preact/hooks';
import { clampAssignments, getSpearView, preyPosition, spearHits, type SpearView } from '../../core';
import { BALANCE } from '../../data/balance';
import { Pupils } from './Pupils';
import type { RoundProps } from './roundProps';
import { LandBg } from './LandBg';
import { Sprite } from '../art/Sprite';
import { playSound } from '../audio/sound';
import { doFinishSpear, draft, game, spearOpen } from '../store';

const FLIGHT_MS = BALANCE.spear.flightSeconds * 1000;

/** 槍投げ（SPEC §28）。獲物がまんなかに来るのを見こして、画面をタップする */
export function SpearGame() {
  const s = game.value;
  if (!s || !spearOpen.value) return null;
  const view = getSpearView(s, clampAssignments(s, draft.value));
  if (!view) return null;
  return <SpearPlay key={s.week} view={view} onFinish={doFinishSpear} onQuit={() => (spearOpen.value = false)} />;
}

export function SpearPlay({ view, onFinish, onQuit, round }: RoundProps<SpearView, number>) {
  const { target, throws, rewards } = view;
  const [results, setResults] = useState<boolean[]>([]);
  const [flying, setFlying] = useState(false);
  const prey = useRef<HTMLSpanElement>(null);
  const started = useRef(performance.now());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const seconds = () => (performance.now() - started.current) / 1000;
  const done = results.length >= throws;
  const hits = results.filter(Boolean).length;

  useEffect(() => {
    if (done) return;
    let frame = 0;
    let before = 0.5;
    const move = () => {
      const x = preyPosition(seconds(), target.difficulty, target.pace);
      if (prey.current) {
        prey.current.style.left = `${x * 100}%`;
        // 絵は左向き。右へ走るときは裏返す
        prey.current.style.setProperty('--face', x > before ? '-1' : '1');
      }
      before = x;
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [done]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const throwSpear = () => {
    if (flying || done) return;
    const hit = spearHits(seconds(), target.difficulty, target.pace);
    setFlying(true);
    playSound('tap');
    timer.current = setTimeout(() => {
      setFlying(false);
      setResults((r) => [...r, hit]);
      playSound(hit ? 'hunt_win' : 'hunt_miss');
    }, FLIGHT_MS);
  };

  const lastHit = results[results.length - 1];
  return (
    <div class="spear-root" role="dialog" aria-modal="true" aria-label="槍投げ">
      <div class="spear-card">
        <h2>{round ? `${round} ` : ''}{target.name}をねらえ！</h2>
        <button type="button" class="spear-field" onClick={throwSpear} disabled={done} ref={(el) => el?.focus()} aria-label="槍を投げる">
          <LandBg class="spear-bg" />
          <i class="spear-line" aria-hidden="true" />
          <span class={`spear-prey${lastHit && !flying ? ' spear-struck' : ''}`} ref={prey}>
            <Sprite id={target.legend ? `legend.${target.legend}` : `animal.${target.animal}`} size={target.legend ? 120 : 70 + target.difficulty * 8} />
          </span>
          {!done ? <span class={`spear-shaft${flying ? ' spear-fly' : ''}`} style={{ animationDuration: `${FLIGHT_MS}ms` }} aria-hidden="true" /> : null}
          {results.length > 0 && !flying ? <b class="spear-call" key={results.length}>{lastHit ? '命中！' : 'はずれ…'}</b> : null}
        </button>
        <p class="spear-marks" role="status">
          {Array.from({ length: throws }, (_, i) => (
            <span key={i} class={results[i] === undefined ? '' : results[i] ? 'spear-hit' : 'spear-miss'}>
              {results[i] === undefined ? '－' : results[i] ? '◎' : '×'}
            </span>
          ))}
        </p>
        {done ? (
          <>
            <p class="spear-result"><b>{hits} 本命中！</b> {round ? '' : '今週の狩り: '}{rewards[hits]}</p>
            <Pupils names={view.pupils} perfect={hits === throws} />
            <button type="button" class="btn btn-primary btn-wide" ref={(el) => el?.focus()} onClick={() => onFinish(hits)}>{round ? 'つぎへ' : '狩りにいかす'}</button>
          </>
        ) : (
          <>
            <p class="spear-hint">まんなかの線に来るのを見こして、タップ。槍がとどくまで、すこし間がある。</p>
            <button type="button" class="btn btn-wide" disabled={results.length > 0 || flying} onClick={onQuit}>やめておく</button>
          </>
        )}
      </div>
    </div>
  );
}
