import { getActiveBonds, getKeepsakeDef, getCaveView, getBlessingDef, getCampView, getLegendDef, getOriginDef, getRiteView, getTrialDefs } from '../../core';
import { BALANCE } from '../../data/balance';
import { Sprite } from '../art/Sprite';
import { campSheetOpen, caveOpen, doBuild, doHoldRite, doRenameTribe, game } from '../store';
import { NameEdit } from './NameEdit';
import { BottomSheet } from './BottomSheet';

/** 野営地（SPEC §14）。設備を築く。授かった加護・戦利品・起源もここで見られる */
export function CampSheet() {
  const s = game.value;
  if (!s || !campSheetOpen.value) return null;
  const close = () => (campSheetOpen.value = false);
  const camp = getCampView(s);
  const origin = getOriginDef(s.origin);
  const keepsake = getKeepsakeDef(s.keepsake);
  const cave = getCaveView(s);
  const rite = getRiteView(s);
  return (
    <BottomSheet
      title={`${s.tribeName ? `${s.tribeName}の` : ''}野営地（設備 ${camp.used} / ${camp.slots}）`}
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      <button type="button" class="choice cave-enter" onClick={() => (caveOpen.value = true)}>
        <Sprite id="icon.cave" size={48} />
        <span><span class="choice-label">洞窟たんけん</span><small class="choice-hint">{cave.ok ? 'ネームドを送り出せる。欲ばるか、引き返すか' : cave.reason}</small></span>
      </button>
      <section class="rites" aria-label="季節の行事">
        <h3 class="sheet-h">季節の行事 <small>季節に 1 回・{rite.weeks} 週つづく</small></h3>
        {rite.active ? <p class="rite-active">「{rite.active.name}」 {rite.active.effect}（あと {rite.active.weeksLeft} 週）</p> : null}
        <div class="rite-list">
          {rite.options.map((r) => (
            <button type="button" key={r.id} class={`choice${rite.ok ? '' : ' choice-off'}`} disabled={!rite.ok} onClick={() => doHoldRite(r.id)}>
              <span class="choice-label">{r.name}</span>
              <small class="choice-hint">{r.effect}</small>
            </button>
          ))}
        </div>
        <small class="rite-cost">{rite.ok ? `食料 ${rite.cost} を使う` : rite.reason}{rite.warning ? <b class="rite-warning"> {rite.warning}</b> : null}</small>
      </section>
      <h3 class="sheet-h">設備</h3>
      <p class="sheet-note">設備は今の土地でだけ使えます。移住すると、道具と素材の半分だけ持っていけます。</p>
      <ul class="camp-list">
        {camp.structures.map((x) => (
          <li key={x.id}>
            <button type="button" class={`camp-item${x.built ? ' camp-built' : x.ok ? ' camp-ready' : ''}`} disabled={!x.ok} onClick={() => doBuild(x.id)}>
              <Sprite id={`structure.${x.id}`} size={56} />
              <span class="camp-text">
                <b>{x.name}</b>
                <span class="camp-effect">{x.effect}</span>
                <small>{x.description}</small>
                {x.built ? null : (
                  <span class="camp-cost">
                    {x.costs.map((c) => (
                      <span key={c.key} class={c.enough ? '' : 'material-short'}>
                        {c.name} {c.amount}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              <span class="camp-state">{x.built ? '築いた' : x.ok ? '築く' : x.reason}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3 class="sheet-h">部族の名前</h3>
      <p class="sheet-note">{s.tribeName ?? 'まだ名前がない。つけると、歴代の部族にも残る。'}</p>
      <NameEdit value={s.tribeName ?? ''} max={BALANCE.names.tribeMax} label={s.tribeName ? '名前を変える' : '名前をつける'} onSave={doRenameTribe} />
      <h3 class="sheet-h">この部族の力</h3>
      <ul class="power-list">
        <li>
          <Sprite id="member.elder" size={40} />
          <span><b>{origin.name}</b><small>{origin.effect}</small></span>
        </li>
        {keepsake ? (
          <li>
            <Sprite id="icon.chronicle" size={40} />
            <span><b>形見「{keepsake.name}」</b><small>{keepsake.effect}</small></span>
          </li>
        ) : null}
        {getTrialDefs(s.trials).map((t) => (
          <li key={t.id}>
            <Sprite id="icon.legend" size={40} />
            <span><b>試練「{t.name}」</b><small>{t.effect}</small></span>
          </li>
        ))}
        {s.blessings.map((id) => {
          const b = getBlessingDef(id);
          return (
            <li key={id}>
              <Sprite id={`blessing.${id}`} size={40} />
              <span><b>{b.name}</b><small>{b.effect}</small></span>
            </li>
          );
        })}
        {getActiveBonds(s).map((b) => (
          <li key={b.id}>
            <Sprite id="icon.blessing" size={40} />
            <span><b>結び「{b.name}」</b><small>{b.effect}</small></span>
          </li>
        ))}
        {s.legendsSlain.map((id) => {
          const g = getLegendDef(id);
          return (
            <li key={id}>
              <Sprite id={`legend.${id}`} size={40} />
              <span><b>{g.trophy}</b><small>{g.effect}</small></span>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
