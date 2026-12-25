import { getQuestView, getScenarioView } from '../../core';
import { Sprite } from '../art/Sprite';
import { game } from '../store';

/** 今の季節の願い（SPEC §17）。進み具合とほうびを 1 行で見せる */
export function QuestStrip() {
  const s = game.value;
  if (!s) return null;
  const sc = getScenarioView(s);
  if (sc) {
    return (
      <div class="quest-strip scenario-strip" aria-label="シナリオの目標">
        <Sprite id="icon.quest" size={22} />
        <div class="quest-body">
          <div class="quest-line">
            <b>{sc.goalText}</b>
            <span>{sc.progress ? `${sc.progress}・` : ''}残{sc.weeksLeft}週 <i class="scenario-now">{'★'.repeat(sc.stars)}</i></span>
          </div>
        </div>
      </div>
    );
  }
  const q = getQuestView(s);
  if (!q) return null;
  return (
    <div class={`quest-strip${q.done ? ' quest-done' : q.failed ? ' quest-failed' : ''}`} aria-label="季節の願い">
      <Sprite id="icon.quest" size={22} />
      <div class="quest-body">
        <div class="quest-line">
          <b>{q.text}{q.done || q.failed ? null : <small>{q.reward}</small>}</b>
          <span>{q.done ? 'かなった！' : q.failed ? 'かなわず…' : q.countable ? `${q.progress}/${q.target}・残${q.weeksLeft}週` : `あと${q.weeksLeft}週`}</span>
        </div>
        {q.countable ? <div class="quest-bar"><i style={{ width: `${q.percent}%` }} /></div> : null}
      </div>
    </div>
  );
}
