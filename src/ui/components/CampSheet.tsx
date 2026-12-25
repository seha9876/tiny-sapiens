import { getBlessingDef, getCampView, getLegendDef, getOriginDef, getTrialDefs } from '../../core';
import { Sprite } from '../art/Sprite';
import { campSheetOpen, doBuild, game } from '../store';
import { BottomSheet } from './BottomSheet';

/** 野営地（SPEC §14）。設備を築く。授かった加護・戦利品・起源もここで見られる */
export function CampSheet() {
  const s = game.value;
  if (!s || !campSheetOpen.value) return null;
  const close = () => (campSheetOpen.value = false);
  const camp = getCampView(s);
  const origin = getOriginDef(s.origin);
  return (
    <BottomSheet
      title={`野営地（設備 ${camp.used} / ${camp.slots}）`}
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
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
      <h3 class="sheet-h">この部族の力</h3>
      <ul class="power-list">
        <li>
          <Sprite id="member.elder" size={40} />
          <span><b>{origin.name}</b><small>{origin.effect}</small></span>
        </li>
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
