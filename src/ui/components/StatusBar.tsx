import { forecastFood, getCalendar } from '../../core';
import { WEATHERS as weathers } from '../../data/weather';
import { Sprite } from '../art/Sprite';
import { draft, game } from '../store';

export function StatusBar() {
  const s = game.value;
  if (!s) return null;
  const cal = getCalendar(s.week);
  const weather = weathers.find((w) => w.id === s.weather);
  const net = forecastFood(s, draft.value).net;
  const netText = `${net >= 0 ? '+' : ''}${net.toFixed(1)}/週`;
  const netClass = net > 0.05 ? 'pos' : net < -0.05 ? 'neg' : '';

  return (
    <header class="status">
      <div class="status-top">
        <div class="status-date">
          {cal.year}年目 {cal.seasonName} {cal.weekOfSeason}週
        </div>
        <div class="status-weather">
          <Sprite id={`weather.${s.weather}`} size={28} title={weather?.name} />
          <span>{weather?.name ?? s.weather}</span>
        </div>
      </div>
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
    </header>
  );
}
