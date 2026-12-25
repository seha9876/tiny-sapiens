import { useState } from 'preact/hooks';
import { getDifficultyDef, listScenarios } from '../../core';
import { Sprite } from '../art/Sprite';
import type { SpriteId } from '../art/registry';
import { meta, newScenarioGame, scenarioSheetOpen, sideSave } from '../store';
import { BottomSheet } from './BottomSheet';
import { ConfirmDialog } from './ConfirmDialog';

const ICONS: Record<string, SpriteId> = {
  first_snow: 'weather.snow', horn_king: 'legend.great_antler', two_alone: 'icon.population', bright_minds: 'icon.wisdom', full_store: 'structure.storage_pit', giants: 'animal.mammoth', painted_depths: 'icon.cave', many_fires: 'structure.plaza', long_night: 'icon.camp',
};

export function Stars({ n }: { n: number }) {
  return <span class="stars" role="img" aria-label={`星 ${n} つ`}>{[1, 2, 3].map((i) => <i key={i} class={n >= i ? 'on' : ''}>★</i>)}</span>;
}

/** シナリオえらび（SPEC §34） */
export function ScenarioSheet() {
  const [asking, setAsking] = useState<string | null>(null);
  if (!scenarioSheetOpen.value) return null;
  const close = () => (scenarioSheetOpen.value = false);
  return (
    <>
      <BottomSheet title="シナリオ" onClose={close} footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}>
        <p class="sheet-note">短い物語に挑もう。いつも同じはじまりなので、くり返すほどうまくなる。</p>
        <ul class="scenario-list">
          {listScenarios(meta.value.scenarios).map((x) => (
            <li key={x.id}>
              <button type="button" class="scenario-item" onClick={() => (sideSave.value ? setAsking(x.id) : newScenarioGame(x.id))}>
                <Sprite id={ICONS[x.id] ?? 'icon.quest'} size={52} />
                <span class="scenario-text">
                  <span class="scenario-head"><b>{x.name}</b><Stars n={x.best} /></span>
                  <small>{x.story}</small>
                  <em>{x.weeks} 週のうちに、{x.goalText}</em>
                  <small>{getDifficultyDef(x.difficulty).name} ／ ★3: {x.starTexts[0]}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
      {asking ? (
        <ConfirmDialog
          message={`「${sideSave.value}」のつづきは消えます。はじめますか？`}
          confirmLabel="はじめる"
          onCancel={() => setAsking(null)}
          onConfirm={() => {
            const id = asking;
            setAsking(null);
            newScenarioGame(id);
          }}
        />
      ) : null}
    </>
  );
}
