import { getPendingEvent } from '../../core';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { BottomSheet } from './BottomSheet';
import { doResolveEvent, game, pendingLog, playback } from '../store';

/** 選択肢つきイベント。閉じられない。演出と結果シートが終わってから出す */
export function EventChoiceSheet() {
  const s = game.value;
  if (!s || s.status !== 'playing' || !s.pendingEvent) return null;
  if (playback.value !== null || pendingLog.value.length > 0) return null;
  const ev = getPendingEvent(s);
  if (!ev) return null;
  return (
    <BottomSheet title={ev.title}>
      {ev.hero ? (
        <div class="event-hero">
          <MemberSprite id={ev.hero.id} size={64} />
          <span><Sprite id="icon.named" size={18} /> <b>{ev.hero.name}</b> <small>{ev.hero.traitName}</small></span>
        </div>
      ) : null}
      <p class="event-text">{ev.text}</p>
      <ul class="choice-list">
        {ev.choices.map((c, i) => (
          <li key={i}>
            <button
              type="button"
              class={`choice${c.ok ? '' : ' choice-off'}`}
              disabled={!c.ok}
              onClick={() => doResolveEvent(i)}
            >
              <span class="choice-label">{c.label}</span>
              {c.ok ? (c.hint ? <small class="choice-hint">{c.hint}</small> : null) : <small class="choice-hint choice-reason">{c.reason}</small>}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
