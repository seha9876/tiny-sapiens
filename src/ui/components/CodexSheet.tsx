import { useState } from 'preact/hooks';
import { getCodexView, type AnimalId, type BlessingId, type CodexCategory, type LegendId, type StructureId } from '../../core';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { codexSheetOpen, meta } from '../store';
import { BottomSheet } from './BottomSheet';

function spriteOf(category: CodexCategory, id: string): SpriteId {
  switch (category) {
    case 'animal': return `animal.${id as AnimalId}`;
    case 'legend': return `legend.${id as LegendId}`;
    case 'blessing': return `blessing.${id as BlessingId}`;
    case 'structure': return `structure.${id as StructureId}`;
    case 'region': return 'icon.migrate';
    case 'tribe': return 'icon.tribe';
    case 'winter': return 'weather.snow';
    case 'story': return 'icon.chronicle';
  }
}

/** 図鑑（タイトル画面から）。遊ぶたびに、見つけたものが増えていく */
export function CodexSheet() {
  const [tab, setTab] = useState<CodexCategory>('animal');
  if (!codexSheetOpen.value) return null;
  const close = () => (codexSheetOpen.value = false);
  const view = getCodexView(meta.value.codex);
  const current = view.categories.find((c) => c.id === tab) ?? view.categories[0]!;
  return (
    <BottomSheet
      title={`図鑑 ${view.found} / ${view.total}`}
      onClose={close}
      footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}
    >
      <div class="codex-tabs" role="tablist" aria-label="図鑑の分類">
        {view.categories.map((c) => (
          <button type="button" role="tab" key={c.id} aria-selected={c.id === current.id} class={c.id === current.id ? 'on' : ''} onClick={() => setTab(c.id)}>
            {c.name}
            <small>{c.found}/{c.total}</small>
          </button>
        ))}
      </div>
      <p class="codex-hint">{current.hint}</p>
      <ul class="codex-list">
        {current.entries.map((e) => (
          <li key={e.id} class={e.found ? '' : 'codex-unknown'}>
            {current.id === 'region' ? (
              <Sprite id="bg.land" variant={`summer:${e.id}`} width={96} height={60} class="codex-land" />
            ) : (
              <Sprite id={spriteOf(current.id, e.id)} size={48} variant={e.color} />
            )}
            <span>
              <b>{e.found ? e.name : '？？？'}</b>
              {e.found ? <small>{e.text}</small> : null}
            </span>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
