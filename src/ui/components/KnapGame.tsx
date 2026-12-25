import { useState } from 'preact/hooks';
import { clampAssignments, getKnapView, knapState, type GameState, type KnapBlow, type KnapView } from '../../core';
import { Pupils } from './Pupils';
import type { RoundProps } from './roundProps';
import { Sprite } from '../art/Sprite';
import { playSound } from '../audio/sound';
import { doFinishKnapping, draft, game, knapOpen } from '../store';

/** 石割り（SPEC §35）。音をたよりに、割れる前にやめる */
export function KnapGame() {
  const s = game.value;
  if (!s || !knapOpen.value) return null;
  const view = getKnapView(s, clampAssignments(s, draft.value));
  if (!view) return null;
  return <KnapPlay key={s.week} stone={s} view={view} onFinish={doFinishKnapping} onQuit={() => (knapOpen.value = false)} />;
}

const RESULTS = ['石にもどった…', 'つかえそうな刃だ', 'よく切れる刃だ！', '名人の刃だ！'];

export function KnapPlay({ stone, view, onFinish, onQuit, round }: RoundProps<KnapView, KnapBlow[]> & { stone: Pick<GameState, 'seed' | 'week' | 'difficulty'> }) {
  const [blows, setBlows] = useState<KnapBlow[]>([]);
  const [stopped, setStopped] = useState(false);
  const now = knapState(stone, blows);
  const best = view.grades.length - 1;
  const done = stopped || now.over || now.grade === best;
  const shape = view.grades.filter((g, i) => i > 0 && now.sharp >= g.sharp).length;

  const strike = (b: KnapBlow) => {
    const next = [...blows, b];
    setBlows(next);
    playSound(knapState(stone, next).broken ? 'bad' : 'tap');
  };

  return (
    <div class="spear-root" role="dialog" aria-modal="true" aria-label="石割り">
      <div class="spear-card">
        <h2>{round ? `${round} ` : ''}石割り</h2>
        <div class="knap-stage">
          <span key={blows.length} class={blows.length > 0 ? `knap-stone knap-${now.broken ? 'broken' : blows[blows.length - 1]}` : 'knap-stone'}>
            <Sprite id="stone.core" size={150} variant={now.broken ? 'broken' : `${shape}:${blows.length > 0 ? now.danger : 0}`} title={now.broken ? '割れた石' : '打っている石'} />
          </span>
        </div>
        <p class={`knap-sound${blows.length > 0 ? ` knap-danger-${now.danger}` : ''}`} role="status">
          {blows.length > 0 ? now.sound : '打つほど鋭くなる。でも、石がもたないと割れる。音をよく聞こう'}
        </p>
        <p class="berry-score knap-score">
          <b>鋭さ {now.sharp}</b>
          {view.grades.map((g, i) => (i === 0 ? null : <span key={i} class={!now.broken && now.grade >= i ? 'on' : ''}>{g.sharp}: {g.effect}</span>))}
        </p>
        {done ? (
          <>
            <p class="spear-result"><b>{now.broken ? '割れてしまった…' : RESULTS[now.grade]}</b> {view.grades[now.grade]!.effect}</p>
            <Pupils names={view.pupils} perfect={now.grade === best} />
            <button type="button" class="btn btn-primary btn-wide" onClick={() => onFinish(blows)}>{round ? 'つぎへ' : now.grade > 0 ? '道具にくわえる' : 'また今度'}</button>
          </>
        ) : (
          <>
            <div class="berry-actions">
              <button type="button" class="btn knap-btn" onClick={() => strike('soft')}><b>そっと</b><small>鋭さ +{view.blows.soft}</small></button>
              <button type="button" class="btn btn-primary knap-btn" onClick={() => strike('hard')}><b>強く</b><small>鋭さ +{view.blows.hard}・割れやすい</small></button>
            </div>
            <button type="button" class="btn btn-wide knap-stop" onClick={() => (blows.length > 0 ? setStopped(true) : onQuit())}>
              {blows.length > 0 ? `ここでやめる（あと ${now.blowsLeft} 回打てる）` : 'やめておく'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
