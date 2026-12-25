import { getQuestView } from '../../core';
import { Sprite } from '../art/Sprite';
import { game } from '../store';

/** 今の季節の願い（SPEC §17）。進み具合とほうびを 1 行で見せる */
export function QuestStrip() {
  const s = game.value;
  if (!s) return null;
  const q = getQuestView(s);
  if (!q) return null;
  return (
    <div class={`quest-strip${q.done ? ' quest-done' : q.failed ? ' quest-failed' : ''}`} aria-label="季節の願い">
      <Sprite id="icon.quest" size={26} />
      <div class="quest-body">
        <div class="quest-line">
          <b>{q.text}</b>
          <span>{q.done ? 'かなった！' : q.failed ? 'かなわず…' : q.countable ? `${q.progress}/${q.target}` : `あと${q.weeksLeft}週`}</span>
        </div>
        {q.countable ? <div class="quest-bar"><i style={{ width: `${q.percent}%` }} /></div> : null}
        {q.done || q.failed ? null : (
          <small>
            ほうび {q.reward}
            {q.countable ? `・あと${q.weeksLeft}週` : ''}
          </small>
        )}
      </div>
    </div>
  );
}
