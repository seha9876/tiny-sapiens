import { getTribesView } from '../../core';
import { Sprite } from '../art/Sprite';
import { BottomSheet } from './BottomSheet';
import { doTrade, game, tribesSheetOpen } from '../store';

/** 近くの部族と交易。StatusBar の「部族」ボタンから開く。数値と文は core の getTribesView から受け取る */
export function TribesSheet() {
  const s = game.value;
  if (!s || !tribesSheetOpen.value) return null;
  const close = () => (tribesSheetOpen.value = false);
  const tribes = getTribesView(s);
  return (
    <BottomSheet
      title="近くの部族"
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      {tribes.length === 0 ? <p class="sheet-note">まだ、ほかの部族とは出会っていない。偵察で土地を探すと、出会えるかもしれない。</p> : null}
      <ul class="tribe-list">
        {tribes.map((t) => (
          <li class="tribe-card" key={t.id}>
            <div class="tribe-head">
              <Sprite id="icon.tribe" size={40} variant={t.color} title={`${t.name}の旗`} />
              <div class="tribe-title">
                <b class="tribe-name">{t.name}</b>
                <span class="tribe-meta">
                  {t.temperamentLabel} ・ 強さ {t.strength} ・ 好む素材{' '}
                  <span class="tribe-likes">
                    <Sprite id={`icon.material.${t.likes.id}`} size={14} /> {t.likes.name}
                  </span>
                </span>
              </div>
            </div>
            <div class="tribe-relation">
              <span class="tribe-relation-label">仲 {t.relationLabel}</span>
              <div
                class="relation-bar"
                role="meter"
                aria-label={`${t.name}との仲 ${t.relationLabel}`}
                aria-valuemin={-100}
                aria-valuemax={100}
                aria-valuenow={t.relation}
              >
                <div
                  class={`relation-fill ${t.relation < 0 ? 'relation-neg' : 'relation-pos'}`}
                  style={{ left: `${t.bar.left}%`, width: `${t.bar.width}%` }}
                />
                <div class="relation-center" />
              </div>
            </div>
            <ul class="trade-list">
              {t.offers.map((o, i) => (
                <li key={i}>
                  <button
                    type="button"
                    class={`choice trade-offer${o.ok ? '' : ' choice-off'}`}
                    disabled={!o.ok}
                    onClick={() => doTrade(t.id, i)}
                  >
                    <span class="choice-label">{o.label}</span>
                    {o.ok ? null : <small class="choice-hint choice-reason">{o.reason}</small>}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
