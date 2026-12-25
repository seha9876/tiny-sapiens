import { useState } from 'preact/hooks';
import type { OriginId, OriginView } from '../../core';

interface Props {
  origins: OriginView[];
  value: OriginId;
  onChange: (id: OriginId) => void;
}

/** 部族の起源を選ぶ。まだ選べないものは押すと解放の条件を出す */
export function OriginPicker({ origins, value, onChange }: Props) {
  const [peek, setPeek] = useState<OriginId | null>(null);
  const shown = origins.find((o) => o.id === (peek ?? value));

  return (
    <div class="origin-picker">
      <h2 class="title-label">部族の起源</h2>
      <div class="origin-grid" role="radiogroup" aria-label="部族の起源">
        {origins.map((o) => (
          <button
            type="button"
            role="radio"
            key={o.id}
            class={`origin-chip${value === o.id ? ' origin-chip-on' : ''}${o.unlocked ? '' : ' origin-chip-locked'}${peek === o.id ? ' origin-chip-peek' : ''}`}
            aria-checked={value === o.id}
            aria-disabled={!o.unlocked}
            aria-label={o.unlocked ? o.name : `${o.name}（未解放）`}
            onClick={() => {
              if (o.unlocked) {
                setPeek(null);
                onChange(o.id);
              } else setPeek(o.id);
            }}
          >
            {o.unlocked ? null : <span class="origin-lock" aria-hidden="true" />}
            <span>{o.name}</span>
          </button>
        ))}
      </div>
      {shown ? (
        <div class={`origin-detail${shown.unlocked ? '' : ' origin-detail-locked'}`} aria-live="polite">
          <p class="origin-desc">
            <b>{shown.name}</b> {shown.description}
          </p>
          <p class="origin-effect">{shown.effect}</p>
          {shown.unlockHint ? <p class="origin-hint">{shown.unlockHint}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
