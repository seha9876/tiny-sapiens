import { INVENTIONS } from '../data/inventions';
import { SEASONS } from '../data/seasons';
import { WEATHERS } from '../data/weather';
import type { InventionDef, InventionId, SeasonDef, SeasonId, WeatherDef, WeatherId } from './types';

export function getSeasonDef(id: SeasonId): SeasonDef {
  const d = SEASONS.find((s) => s.id === id);
  if (!d) throw new Error(`unknown season: ${id}`);
  return d;
}

export function getWeatherDef(id: WeatherId): WeatherDef {
  const d = WEATHERS.find((w) => w.id === id);
  if (!d) throw new Error(`unknown weather: ${id}`);
  return d;
}

export function getInventionDef(id: InventionId): InventionDef {
  const d = INVENTIONS.find((i) => i.id === id);
  if (!d) throw new Error(`unknown invention: ${id}`);
  return d;
}
