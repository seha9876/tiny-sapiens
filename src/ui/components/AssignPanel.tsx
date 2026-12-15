import { clampAssignments, formatMaterials, getAssignableCount, getNamedAssignedCounts, getNamedRows, isAwaitingChoice, previewHunt, type GameState, type HuntPreview } from '../../core';
import { BALANCE } from '../../data/balance';
import { COMMANDS as commands } from '../../data/commands';
import { Sprite } from '../art/Sprite';
import { canMigrateNow, stars } from './helpers';
import { draft, endTurn, game, inventionSheetOpen, namedSheetOpen, regionSheet, setAssignment, type CommandKey } from '../store';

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
        <small class="hunt-drops" title={`しとめると ${formatMaterials(h.drops)}`}>
          しとめると
          {(['hide', 'bone'] as const).map((id) =>
            h.drops[id] ? <span key={id}><Sprite id={`icon.material.${id}`} size={14} />{h.drops[id]}</span> : null,
          )}
        </small>
      </div>
    </div>
  );
}

function scoutNote(s: GameState): string {
  if (s.migrationOptions.length > 0) return '移住先の候補が見つかった！';
  return `偵察 ${Math.floor(s.scoutProgress)}/${BALANCE.scout.threshold}`;
}

/** ネームドの今の仕事をまとめた 1 行。押すと NamedSheet で仕事を変える */
function NamedSummary({ s }: { s: GameState }) {
  const rows = getNamedRows(s);
  if (rows.length === 0) return null;
  return (
    <button type="button" class="named-summary" onClick={() => (namedSheetOpen.value = true)} aria-label="ネームドの仕事を決める">
      <span class="named-summary-title">
        <Sprite id="icon.named" size={18} /> ネームド
      </span>
      <span class="named-summary-list">
        {rows.map((r) => {
          const special = r.job !== 'rest' && r.job === r.specialty;
          return (
            <span class={`named-pill${r.forcedRest ? ' named-pill-off' : ''}`} key={r.id} title={r.traitName ? `${r.name}（${r.traitName}）` : r.name}>
              <Sprite id={`member.${r.stage}`} size={22} variant={r.injured ? 'injured' : undefined} />
              <Sprite id={`icon.cmd.${r.forcedRest ? 'rest' : r.job}`} size={18} />
              {!r.forcedRest && r.level !== null ? <b>Lv{r.level}</b> : null}
              {special && !r.forcedRest ? <span class="job-chip-star-inline">★</span> : null}
              {r.traitName ? <small class="named-pill-trait">{r.traitName}</small> : null}
            </span>
          );
        })}
      </span>
      <span class="named-summary-go">変える ›</span>
    </button>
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
      <NamedSummary s={s} />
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
        <button type="button" class="btn btn-primary btn-end" disabled={isAwaitingChoice(s)} onClick={endTurn}>
          {isAwaitingChoice(s) ? 'できごとに答えてください' : 'ターン終了'}
        </button>
      </div>
    </section>
  );
}
