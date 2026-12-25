import { BottomSheet } from './BottomSheet';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { getScenarioView } from '../../core';
import { closeResult, game, pendingLog, playback, turnDelta } from '../store';

const DELTA_ICON: Record<string, SpriteId> = { population: 'icon.population', food: 'icon.food', tools: 'icon.tools', wisdom: 'icon.wisdom' };

/** ターンの前後の増減を 1 行で見せる */
function DeltaRow() {
  const list = turnDelta.value;
  if (!list) return null;
  return (
    <div class="delta-row">
      {list.map((d) => (
        <div class="delta" key={d.key}>
          <Sprite id={DELTA_ICON[d.key]!} size={20} title={d.name} />
          <b>{d.after}</b>
          <small class={d.delta > 0 ? 'pos' : d.delta < 0 ? 'neg' : ''}>
            {d.delta > 0 ? '+' : ''}{d.delta}
          </small>
        </div>
      ))}
    </div>
  );
}

export function ResultSheet() {
  const log = pendingLog.value;
  if (log.length === 0 || playback.value !== null) return null;
  const s = game.value;
  return (
    <BottomSheet
      title={turnDelta.value ? '今週のできごと' : s?.scenario && s.scenario.from === s.week ? getScenarioView(s)!.name : 'できごと'}
      footer={
        <button type="button" class="btn btn-primary btn-wide" onClick={closeResult}>
          つづける
        </button>
      }
    >
      <DeltaRow />
      <ul class="log-list">
        {log.map((e, i) => (
          <li key={i} class={e.heading ? 'log-heading' : `log log-${e.tone}`}>
            {e.text}
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
