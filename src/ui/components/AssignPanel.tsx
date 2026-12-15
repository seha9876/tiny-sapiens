import { clampAssignments, getAssignableCount, getNamedAssignedCounts, getNamedRows, previewHunt, type GameState, type HuntPreview } from '../../core';
import { BALANCE } from '../../data/balance';
import { COMMANDS as commands } from '../../data/commands';
import { Sprite } from '../art/Sprite';
import { canMigrateNow, stars } from './helpers';
import { draft, endTurn, game, inventionSheetOpen, memberSheet, regionSheet, setAssignment, setNamedJob, type CommandKey } from '../store';

function HuntInfo({ h }: { h: HuntPreview }) {
  return (
    <div class="hunt-info">
      <Sprite id={`animal.${h.animal.id}`} size={44} title={h.animal.name} />
      <div class="hunt-text">
        <span>
          今週の獲物: <b>{h.animal.name}</b> <span class="fauna-stars">{stars(h.animal.difficulty)}</span>
        </span>
        <small>
          {h.hunters > 0 ? `成功率 ${h.successPercent}%` : `${h.needed}人以上で挑みたい`}
          {h.shortHanded ? `（人手不足：${h.needed}人ほしい）` : ''}
          {h.animal.fatal > 0 ? <b class="hunt-deadly"> ・命の危険あり</b> : null}
        </small>
      </div>
    </div>
  );
}

function scoutNote(s: GameState): string {
  if (s.migrationOptions.length > 0) return '移住先の候補が見つかった！';
  return `偵察 ${Math.floor(s.scoutProgress)}/${BALANCE.scout.threshold}`;
}

const JOB_CHIPS = commands;

function NamedSection({ s }: { s: GameState }) {
  const rows = getNamedRows(s);
  if (rows.length === 0) return null;
  return (
    <div class="named-section">
      <div class="named-title">
        <Sprite id="icon.named" size={18} /> ネームド（仕事は毎週そのまま）
      </div>
      <ul class="named-list">
        {rows.map((r) => (
          <li class="named-row" key={r.id}>
            <button type="button" class="named-who" onClick={() => (memberSheet.value = r.id)} aria-label={`${r.name}の詳細`}>
              <Sprite id={`member.${r.stage}`} size={32} variant={r.injured ? 'injured' : undefined} />
              <span class="named-name">{r.name}</span>
              <small>
                {r.forcedRest ? (r.injured ? 'ケガで休み' : '休み') : r.level !== null ? `Lv${r.level}` : '休養'}
              </small>
            </button>
            <div class="job-chips" role="group" aria-label={`${r.name}の仕事`}>
              {JOB_CHIPS.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  class={`job-chip${r.job === c.id ? ' job-chip-on' : ''}`}
                  aria-pressed={r.job === c.id}
                  onClick={() => setNamedJob(r.id, c.id)}
                >
                  <Sprite id={`icon.cmd.${c.id}`} size={18} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AssignPanel() {
  const s = game.value;
  if (!s) return null;
  const d = draft.value;
  const assignable = getAssignableCount(s);
  const rows = commands.filter((c) => c.id !== 'rest');
  // 休養の人数は core が出す（UI では数えない）
  const clamped = clampAssignments(s, d);
  const remaining = clamped.rest;
  const hunt = previewHunt(s, clamped);
  const namedCounts = getNamedAssignedCounts(s);

  return (
    <section class="assign">
      <div class="assign-summary">
        <span>ふつうの仲間の人数: <b>{assignable}</b></span>
        <span class="rest-count">
          <Sprite id="icon.cmd.rest" size={18} /> 休養: {remaining}人
        </span>
      </div>
      <NamedSection s={s} />
      <ul class="assign-list">
        {rows.map((c) => {
          const id = c.id as CommandKey;
          const n = d[id] ?? 0;
          return (
            <li class="assign-row" key={c.id}>
              <Sprite id={`icon.cmd.${c.id}`} size={36} />
              <div class="assign-name">
                <span>
                  {c.name}
                  {namedCounts[id] > 0 ? <em class="named-plus">＋ネームド {namedCounts[id]}人</em> : null}
                  {c.id === 'scout' ? <em class="scout-note">{scoutNote(s)}</em> : null}
                </span>
                <small>{c.description}</small>
                {c.id === 'hunt' ? <HuntInfo h={hunt} /> : null}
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
            <button type="button" class="btn btn-migrate" onClick={() => (regionSheet.value = 'choose')}>
              <Sprite id="icon.migrate" size={22} /> 移住先をえらぶ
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
