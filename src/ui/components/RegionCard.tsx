import type { ComponentChildren } from 'preact';
import { getCalendar, type RegionInfo } from '../../core';
import { Sprite } from '../art/Sprite';
import { game } from '../store';
import { stars } from './helpers';

interface Props {
  info: RegionInfo;
  children?: ComponentChildren;
}

/** 土地の情報: 実り・危険度・出会う獲物 */
export function RegionCard({ info, children }: Props) {
  const season = game.value ? getCalendar(game.value.week).season : 'spring';
  return (
    <div class={`region-card region-${info.danger}`}>
      <div class="region-view"><Sprite id="bg.land" variant={`${season}:${info.id}`} width="100%" height="100%" /></div>
      <div class="region-head">
        <span class="region-name">{info.name}</span>
        <span class="region-badges">
          {info.water ? <span class="water-badge">水辺</span> : null}
          <span class={`danger-badge danger-${info.danger}`}>{info.dangerLabel}</span>
        </span>
      </div>
      <p class="region-desc">{info.description}</p>
      <p class="region-rich">
        木の実・草の実り: <b>{info.richnessLabel}</b>（豊かさ {info.abundance.toFixed(2)}）
      </p>
      <p class="region-feature">
        <b>{info.feature.name}</b> {info.feature.effect}
      </p>
      <ul class="fauna-list" aria-label="出会う獲物">
        {info.fauna.map(({ animal, percent }) => (
          <li key={animal.id} class={`fauna ${animal.fatal > 0 ? 'fauna-deadly' : ''}`} title={animal.description}>
            <Sprite id={`animal.${animal.id}`} size={40} title={animal.name} />
            <span class="fauna-name">{animal.name}</span>
            <span class="fauna-stars" aria-label={`難しさ ${animal.difficulty}`}>{stars(animal.difficulty)}</span>
            <span class="fauna-pct">{percent}%</span>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
