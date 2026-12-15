import { canResearch, getMaterialCosts } from '../../core';
import { Sprite } from '../art/Sprite';
import { INVENTIONS as inventions } from '../../data/inventions';
import { BottomSheet } from './BottomSheet';
import { doResearch, game, inventionSheetOpen } from '../store';

export function InventionSheet() {
  const s = game.value;
  if (!s || !inventionSheetOpen.value) return null;
  const close = () => (inventionSheetOpen.value = false);
  const nameOf = (id: string) => inventions.find((i) => i.id === id)?.name ?? id;

  return (
    <BottomSheet
      title="発明"
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      <p class="sheet-note">知恵: {s.wisdom.toFixed(1)}</p>
      <ul class="invention-list">
        {inventions.map((inv) => {
          const unlocked = s.inventions.includes(inv.id);
          const check = canResearch(s, inv.id);
          const state = unlocked ? 'done' : check.ok ? 'ready' : 'locked';
          return (
            <li key={inv.id}>
              <button
                type="button"
                class={`invention invention-${state}`}
                disabled={state !== 'ready'}
                onClick={() => doResearch(inv.id)}
              >
                <div class="invention-head">
                  <span class="invention-name">{inv.name}</span>
                  <span class="invention-cost">知恵 {inv.cost}</span>
                </div>
                <p class="invention-desc">{inv.description}</p>
                {getMaterialCosts(s, inv.materials).length > 0 ? (
                  <p class="invention-materials">
                    素材:{' '}
                    {getMaterialCosts(s, inv.materials).map((c) => (
                      <span key={c.id} class={`material-cost${c.enough ? '' : ' material-short'}`}>
                        <Sprite id={`icon.material.${c.id}`} size={16} />
                        {c.name} {c.amount}
                        {c.enough ? '' : `（持ち ${Math.floor(s.materials[c.id])}）`}
                      </span>
                    ))}
                  </p>
                ) : null}
                {inv.requires.length > 0 ? (
                  <p class="invention-req">前提: {inv.requires.map(nameOf).join('、')}</p>
                ) : null}
                <p class="invention-state">
                  {unlocked ? '解放済み' : check.ok ? '研究できる' : (check.reason ?? '研究できない')}
                </p>
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
