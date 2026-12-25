import { getEpilogueView, forecastFood, getCalendar, getMaterialDef, getNextInventionText, getRegionInfo, type MaterialId, getWeatherDef } from '../../core';
import { Sprite } from '../art/Sprite';
import { chronicleSheetOpen, draft, game, helpSheetOpen, regionSheet, settingsSheetOpen, tribesSheetOpen } from '../store';

const MATERIAL_IDS: MaterialId[] = ['hide', 'bone', 'herb'];

export function StatusBar() {
  const s = game.value;
  if (!s) return null;
  const cal = getCalendar(s.week);
  const weather = getWeatherDef(s.weather);
  const net = forecastFood(s, draft.value).net;
  const netText = `${net >= 0 ? '+' : ''}${net.toFixed(1)}/週`;
  const netClass = net > 0.05 ? 'pos' : net < -0.05 ? 'neg' : '';
  const epilogue = getEpilogueView(s);
  const next = getNextInventionText(s);
  const region = getRegionInfo(s.region.id, s.region.abundance);

  return (
    <header class="status">
      <div class="status-top">
        <div class="status-date">
          {cal.year}年目 {cal.seasonName} {cal.weekOfSeason}週
          {epilogue ? <small class="epilogue-tag">新しい時代 ・ 実り {epilogue.yieldPercent}%</small> : null}
        </div>
        <div class="status-weather">
          <Sprite id={`weather.${s.weather}`} size={28} title={weather?.name} />
          <span>{weather?.name ?? s.weather}</span>
          <button type="button" class="icon-btn" onClick={() => (helpSheetOpen.value = true)} aria-label="遊び方">
            <Sprite id="icon.help" size={24} />
          </button>
          <button type="button" class="icon-btn" onClick={() => (settingsSheetOpen.value = true)} aria-label="設定">
            <Sprite id="icon.settings" size={24} />
          </button>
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
          <span>
            知恵 {s.wisdom.toFixed(1)}
            {next ? <small class="next-invention">{next}</small> : null}
          </span>
        </div>
      </div>
      <div class="status-materials" aria-label="素材">
        {MATERIAL_IDS.map((id) => (
          <span class="material" key={id} title={getMaterialDef(id).description}>
            <Sprite id={`icon.material.${id}`} size={18} />
            <span class={s.neighbors.length > 0 ? 'material-name' : ''}>{getMaterialDef(id).name}</span> {Math.floor(s.materials[id])}
          </span>
        ))}
        <span class="status-links">
          <button type="button" class="chronicle-btn" onClick={() => (chronicleSheetOpen.value = true)} aria-label="年代記を開く">
            <Sprite id="icon.chronicle" size={18} /> 年代記
          </button>
          {s.neighbors.length > 0 ? (
            <button type="button" class="chronicle-btn" onClick={() => (tribesSheetOpen.value = true)} aria-label="近くの部族を開く">
              <Sprite id="icon.tribe" size={18} /> 部族
            </button>
          ) : null}
        </span>
      </div>
    </header>
  );
}
