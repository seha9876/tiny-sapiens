import { forecastFood, getCalendar, getMaterialDef, getRegionInfo, type MaterialId } from '../../core';
import { WEATHERS as weathers } from '../../data/weather';
import { Sprite } from '../art/Sprite';
import { chronicleSheetOpen, draft, game, regionSheet, tribesSheetOpen } from '../store';

const MATERIAL_IDS: MaterialId[] = ['hide', 'bone', 'herb'];

export function StatusBar() {
  const s = game.value;
  if (!s) return null;
  const cal = getCalendar(s.week);
  const weather = weathers.find((w) => w.id === s.weather);
  const net = forecastFood(s, draft.value).net;
  const netText = `${net >= 0 ? '+' : ''}${net.toFixed(1)}/週`;
  const netClass = net > 0.05 ? 'pos' : net < -0.05 ? 'neg' : '';
  const region = getRegionInfo(s.region.id, s.region.abundance);

  return (
    <header class="status">
      <div class="status-top">
        <div class="status-date">
          {cal.year}年目 {cal.seasonName} {cal.weekOfSeason}週
          <button type="button" class="chronicle-btn" onClick={() => (chronicleSheetOpen.value = true)} aria-label="年代記を開く">
            <Sprite id="icon.chronicle" size={18} /> 年代記
          </button>
          {s.neighbors.length > 0 ? (
            <button type="button" class="chronicle-btn" onClick={() => (tribesSheetOpen.value = true)} aria-label="近くの部族を開く">
              <Sprite id="icon.tribe" size={18} /> 部族
            </button>
          ) : null}
        </div>
        <div class="status-weather">
          <Sprite id={`weather.${s.weather}`} size={28} title={weather?.name} />
          <span>{weather?.name ?? s.weather}</span>
        </div>
      </div>
      <button type="button" class="status-region" onClick={() => (regionSheet.value = 'here')}>
        <Sprite id="icon.migrate" size={18} />
        <span class="region-name">{region.name}</span>
        <span class={`danger-badge danger-${region.danger}`}>{region.dangerLabel}</span>
        <span class="region-rich-short">実り {region.richnessLabel}</span>
        <span class="region-more">くわしく ›</span>
      </button>
      <div class="status-stats">
        <div class="stat">
          <Sprite id="icon.population" size={20} />
          <span>人口 {s.members.length}</span>
        </div>
        <div class="stat stat-food">
          <Sprite id="icon.food" size={20} />
          <span>
            食料 {Math.floor(s.food)} <b class={`net ${netClass}`}>({netText})</b>
          </span>
        </div>
        <div class="stat">
          <Sprite id="icon.tools" size={20} />
          <span>道具 {s.tools.toFixed(1)}</span>
        </div>
        <div class="stat">
          <Sprite id="icon.wisdom" size={20} />
          <span>知恵 {s.wisdom.toFixed(1)}</span>
        </div>
      </div>
      <div class="status-materials" aria-label="素材">
        {MATERIAL_IDS.map((id) => (
          <span class="material" key={id} title={getMaterialDef(id).description}>
            <Sprite id={`icon.material.${id}`} size={18} />
            {getMaterialDef(id).name} {Math.floor(s.materials[id])}
          </span>
        ))}
      </div>
    </header>
  );
}
