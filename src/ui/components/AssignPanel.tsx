import { clampAssignments, getAssignableCount } from '../../core';
import { COMMANDS as commands } from '../../data/commands';
import { Sprite } from '../art/Sprite';
import { canMigrateNow } from './helpers';
import { draft, endTurn, game, inventionSheetOpen, setAssignment, type CommandKey } from '../store';

interface Props {
  onMigrate: () => void;
}

export function AssignPanel({ onMigrate }: Props) {
  const s = game.value;
  if (!s) return null;
  const d = draft.value;
  const assignable = getAssignableCount(s);
  const rows = commands.filter((c) => c.id !== 'rest');
  // 休養の人数は core が出す（UI では数えない）
  const remaining = clampAssignments(s, d).rest;

  return (
    <section class="assign">
      <div class="assign-summary">
        <span>割り振れる人数: <b>{assignable}</b></span>
        <span class="rest-count">
          <Sprite id="icon.cmd.rest" size={18} /> 休養: {remaining}人
        </span>
      </div>
      <ul class="assign-list">
        {rows.map((c) => {
          const id = c.id as CommandKey;
          const n = d[id] ?? 0;
          return (
            <li class="assign-row" key={c.id}>
              <Sprite id={`icon.cmd.${c.id}`} size={36} />
              <div class="assign-name">
                <span>{c.name}</span>
                <small>{c.description}</small>
              </div>
              <div class="stepper">
                <button
                  type="button"
                  class="step-btn"
                  aria-label={`${c.name}を減らす`}
                  disabled={n <= 0}
                  onClick={() => setAssignment(id, n - 1)}
                >
                  −
                </button>
                <span class="step-count">{n}</span>
                <button
                  type="button"
                  class="step-btn"
                  aria-label={`${c.name}を増やす`}
                  disabled={remaining <= 0}
                  onClick={() => setAssignment(id, n + 1)}
                >
                  ＋
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div class="assign-footer">
        <div class="sub-actions">
          <button type="button" class="btn" onClick={() => (inventionSheetOpen.value = true)}>
            <Sprite id="icon.invention" size={22} /> 発明
          </button>
          {canMigrateNow(s) ? (
            <button type="button" class="btn" onClick={onMigrate}>
              <Sprite id="icon.migrate" size={22} /> 移住する
            </button>
          ) : null}
        </div>
        <button type="button" class="btn btn-primary btn-end" onClick={endTurn}>
          ターン終了
        </button>
      </div>
    </section>
  );
}
