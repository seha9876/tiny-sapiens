import { getMeal, getBerryView, getKnapView, getTrackView, getCaveView, getOpportunityView, getSpearView, type SpearView, getAdvice, getHuntStanceDef, listHuntStances, getCampView, getInventionTree, getLegendView, previewWork, type LegendView, clampAssignments, formatMaterials, getAssignableCount, getNamedAssignedCounts, getNamedRows, isAwaitingChoice, previewHunt, type GameState, type HuntPreview } from '../../core';
import { BALANCE } from '../../data/balance';
import { COMMANDS as commands } from '../../data/commands';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { OpportunityStrip } from './OpportunityStrip';
import { StepButton } from './StepButton';
import { canMigrateNow, stars } from './helpers';
import { autoAssign, doCycleMeal, berryOpen, knapOpen, trackOpen, campSheetOpen, doSetHuntStance, doSetHuntTarget, fastForward, draft, endTurn, game, inventionSheetOpen, namedSheetOpen, regionSheet, setAssignment, spearOpen, type CommandKey } from '../store';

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
          {h.hunters > 0 ? ` ・ケガ ${h.injuryPercent}%` : ''}
          {h.animal.fatal > 0 ? <b class="hunt-deadly"> ・{h.hunters > 0 ? `命の危険 ${h.fatalPercent}%` : '命の危険あり'}</b> : null}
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

/** 伝説の獣があらわれているあいだの、狩りの相手えらび（SPEC §18） */
function LegendInfo({ g }: { g: LegendView }) {
  return (
    <div class={`legend-card${g.targeted ? ' legend-on' : ''}`}>
      <div class="legend-head">
        <Sprite id={`legend.${g.id}`} size={64} />
        <div class="legend-text">
          <b>{g.name}</b>
          <div class="legend-hp"><i style={{ width: `${g.hpPercent}%` }} /><span>{g.hp} / {g.maxHp}</span></div>
          <small>あと {g.weeksLeft} 週で去る ・ ケガ {g.injuryPercent}% 命 {g.fatalPercent}%</small>
          <small>
            {g.weeksToSlay === null ? '狩りに人を出すと挑める' : `今の人数なら、たおすまで約 ${g.weeksToSlay} 週`}
          </small>
          <small class="legend-trophy">戦利品「{g.trophy}」{g.effect}</small>
        </div>
      </div>
      {g.targeted ? (
        <p class="legend-mood">
          {g.sign}
          <b>怒っていれば慎重に、弱っていれば大胆に。どう構える？</b>
        </p>
      ) : null}
      <div class="seg legend-seg" role="radiogroup" aria-label="狩りの相手">
        <button type="button" role="radio" aria-checked={!g.targeted} class={g.targeted ? '' : 'on'} onClick={() => doSetHuntTarget('prey')}>今週の獲物</button>
        <button type="button" role="radio" aria-checked={g.targeted} class={g.targeted ? 'on' : ''} onClick={() => doSetHuntTarget('legend')}>伝説に挑む</button>
      </div>
    </div>
  );
}

/** 狩りの構え（慎重・ふつう・大胆）。狩人がいる週だけ出す */
function StancePicker({ s }: { s: GameState }) {
  const now = getHuntStanceDef(s.huntStance);
  return (
    <div class="stance">
      <div class="seg stance-seg" role="radiogroup" aria-label="狩りの構え">
        {listHuntStances().map((d) => (
          <button type="button" role="radio" key={d.id} aria-checked={d.id === now.id} class={d.id === now.id ? 'on' : ''} onClick={() => doSetHuntStance(d.id)}>
            {d.name}
          </button>
        ))}
      </div>
      {now.effect ? <small>{now.effect}</small> : null}
    </div>
  );
}

/** 槍投げのボタン（SPEC §28）。投げたあとは、当てた数を出す */
function SpearButton({ v, disabled }: { v: SpearView; disabled: boolean }) {
  if (v.hitsThisWeek !== null) return <p class="spear-note">槍投げ {v.hitsThisWeek} 本命中 ・ {v.rewards[v.hitsThisWeek]}</p>;
  if (v.weeksLeft > 0) return null;
  return (
    <button type="button" class="btn spear-open" disabled={disabled} onClick={() => (spearOpen.value = true)}>
      <Sprite id="icon.cmd.hunt" size={24} />
      <span>槍を投げる<small>当てるほど、今週の狩りが有利に</small></span>
    </button>
  );
}

function scoutNote(s: GameState): string {
  if (s.migrationOptions.length > 0) return '移住先の候補が見つかった！';
  return `${Math.floor(s.scoutProgress)}/${BALANCE.scout.threshold}`;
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
              <MemberSprite id={r.id} size={22} />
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
  const preview = previewWork(s, clamped);
  const legend = getLegendView(s, clamped);
  const spear = getSpearView(s, clamped);
  const opportunity = getOpportunityView(s, clamped);
  const waiting = isAwaitingChoice(s);
  const berries = getBerryView(s, clamped);
  const canPick = !waiting && berries !== null && berries.weeksLeft === 0;
  const knap = getKnapView(s, clamped);
  const canKnap = !waiting && knap !== null && knap.weeksLeft === 0;
  const track = getTrackView(s, clamped);
  const canTrack = !waiting && track !== null && track.weeksLeft === 0;
  const meal = getMeal(s);
  const canThrow = !waiting && spear !== null && spear.weeksLeft === 0;
  const canInvent = getInventionTree(s).some((t) => t.inventions.some((i) => i.status === 'ready'));
  const canBuild = getCampView(s).canBuildAny || getCaveView(s).ok;
  const advice = waiting ? null : getAdvice(s, d);

  return (
    <section class="assign">
      <div class="assign-summary">
        <span class="crew-count">仲間 <b>{assignable}</b>人</span>
        <span class="rest-count">
          <Sprite id="icon.cmd.rest" size={18} /> 休養 {remaining}人
        </span>
        <button type="button" class={`btn btn-small btn-meal meal-${meal.id}`} onClick={doCycleMeal} aria-label={`食事の量: ${meal.name}。押すと変わる`}>
          <Sprite id="icon.food" size={18} /> {meal.id === 'normal' ? '食事ふつう' : meal.name}
        </button>
        <button type="button" class="btn btn-small btn-auto" onClick={autoAssign}>
          <Sprite id="icon.auto" size={18} class="auto-icon" /> おまかせ
        </button>
      </div>
      {meal.effect ? <p class={`meal-note meal-${meal.id}`}>{meal.effect}</p> : null}
      {advice ? (
        <p class={`advice advice-${advice.tone}`} role="status">
          <Sprite id="member.elder" size={30} title="長老の助言" />
          <span>{advice.text}</span>
        </p>
      ) : null}
      {opportunity ? <OpportunityStrip v={opportunity} /> : null}
      <NamedSummary s={s} />
      <ul class="assign-list">
        {rows.map((c) => {
          const id = c.id as CommandKey;
          const n = d[id] ?? 0;
          return (
            <li class="assign-row" key={c.id}>
              {c.id === 'hunt' && canThrow ? (
                <button type="button" class="spear-quick" onClick={() => (spearOpen.value = true)} aria-label="槍を投げる">
                  <Sprite id="icon.cmd.hunt" size={26} />
                  <small>投げる</small>
                </button>
              ) : c.id === 'gather' && canPick ? (
                <button type="button" class="spear-quick" onClick={() => (berryOpen.value = true)} aria-label="木の実つみ">
                  <Sprite id="icon.cmd.gather" size={26} />
                  <small>つむ</small>
                </button>
              ) : c.id === 'craft' && canKnap ? (
                <button type="button" class="spear-quick" onClick={() => (knapOpen.value = true)} aria-label="石割り">
                  <Sprite id="icon.cmd.craft" size={26} />
                  <small>割る</small>
                </button>
              ) : c.id === 'scout' && canTrack ? (
                <button type="button" class="spear-quick" onClick={() => (trackOpen.value = true)} aria-label="足あとたどり">
                  <Sprite id="icon.cmd.scout" size={26} />
                  <small>たどる</small>
                </button>
              ) : <Sprite id={`icon.cmd.${c.id}`} size={36} />}
              <div class="assign-name">
                <span>
                  {c.name}
                  {namedCounts[id] > 0 ? <em class="named-plus">＋ネームド {namedCounts[id]}人</em> : null}
                  {c.id === 'scout' ? <em class="scout-note">{scoutNote(s)}</em> : null}
                </span>
                {preview[id] ? <small class="work-preview">{preview[id]}</small> : c.id === 'hunt' ? null : <small>{c.description}</small>}
                {c.id === 'hunt' ? <small>{legend?.targeted ? `「${legend.name}」に挑む` : `${hunt.animal.name}${hunt.hunters > 0 ? ` 成功率 ${hunt.successPercent}%` : `（${hunt.needed}人以上で）`}`}</small> : null}
              </div>
              <div class="stepper">
                <StepButton label={`${c.name}を減らす`} text="−" disabled={n <= 0} onStep={() => setAssignment(id, n - 1)} />
                <span class="step-count">{n}</span>
                <StepButton label={`${c.name}を増やす`} text="＋" disabled={remaining <= 0} onStep={() => setAssignment(id, n + 1)} />
              </div>
            </li>
          );
        })}
      </ul>
      <section class="hunt-card" aria-label="今週の狩り">
        {legend?.targeted ? null : <HuntInfo h={hunt} />}
        {hunt.hunters > 0 ? <StancePicker s={s} /> : null}
        {spear ? <SpearButton v={spear} disabled={waiting} /> : null}
        {legend ? <LegendInfo g={legend} /> : null}
      </section>
      <div class="assign-footer">
        <div class="sub-actions">
          <button type="button" class="btn btn-tool" onClick={() => (inventionSheetOpen.value = true)}>
            <Sprite id="icon.invention" size={24} />
            <small>発明</small>
            {canInvent ? <i class="dot" aria-label="発明できるものがある" /> : null}
          </button>
          <button type="button" class="btn btn-tool" onClick={() => (campSheetOpen.value = true)}>
            <Sprite id="icon.camp" size={24} />
            <small>野営地</small>
            {canBuild ? <i class="dot" aria-label="できることがある" /> : null}
          </button>
          {canMigrateNow(s) ? (
            <button type="button" class="btn btn-tool btn-migrate" onClick={() => (regionSheet.value = 'choose')}>
              <Sprite id="icon.migrate" size={24} />
              <small>移住</small>
            </button>
          ) : null}
          <button type="button" class="btn btn-tool" disabled={waiting} onClick={fastForward} aria-label="同じ割り振りで、何か起きるまで最大4週進める">
            <Sprite id="icon.fast" size={24} />
            <small>4週まで</small>
          </button>
        </div>
        <button type="button" class="btn btn-primary btn-end" disabled={waiting} onClick={endTurn}>
          {waiting ? 'できごとに答える' : 'ターン終了'}
        </button>
      </div>
    </section>
  );
}
