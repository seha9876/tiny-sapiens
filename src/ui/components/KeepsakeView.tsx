import { getKeepsakeDef, getKeepsakeOptions, keepsakeKey, type GameState, type KeepsakeDef } from '../../core';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { doChooseKeepsake, meta, useKeepsake } from '../store';

const ICONS: Record<KeepsakeDef['icon'], SpriteId> = {
  birth: 'member.child', food: 'icon.food', craft: 'icon.tools', hunt: 'icon.cmd.hunt', gather: 'icon.cmd.gather', wisdom: 'icon.wisdom',
  bone: 'icon.material.bone', hide: 'icon.material.hide', scout: 'icon.cmd.scout', legend: 'icon.legend', cave: 'icon.cave', tribe: 'icon.tribe',
};

/** 終了画面: 次の部族へ渡す形見を 1 つ選ぶ（SPEC §31）。この画面のあいだは選びなおせる */
export function KeepsakePicker({ state }: { state: GameState }) {
  const options = getKeepsakeOptions(state);
  if (options.length === 0) return null;
  const chosen = meta.value.keepsake?.run === keepsakeKey(state) ? meta.value.keepsake.id : null;
  return (
    <section class="keepsake" aria-label="次の部族への形見">
      <h2 class="end-section-title">形見をのこす</h2>
      <p class="sheet-note">1 つだけ、次の部族に渡せる。</p>
      <div class="keepsake-list" role="radiogroup" aria-label="形見">
        {options.map((k) => (
          <button type="button" role="radio" key={k.id} aria-checked={chosen === k.id} class={`keepsake-item${chosen === k.id ? ' on' : ''}`} onClick={() => doChooseKeepsake(k.id)}>
            <Sprite id={ICONS[k.icon]} size={40} />
            <span><b>{k.name}</b><small>{k.story}</small><em>{k.effect}</em></span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** タイトル画面: 受けついだ形見。持っていくかどうかを選べる */
export function KeepsakeToggle() {
  const def = getKeepsakeDef(meta.value.keepsake?.id);
  if (!def) return null;
  return (
    <label class={`keepsake-item keepsake-toggle${useKeepsake.value ? ' on' : ''}`}>
      <input type="checkbox" checked={useKeepsake.value} onChange={() => (useKeepsake.value = !useKeepsake.value)} />
      <Sprite id={ICONS[def.icon]} size={36} />
      <span><b>前の部族の形見「{def.name}」</b><em>{def.effect}</em></span>
    </label>
  );
}
