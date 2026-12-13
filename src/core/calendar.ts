import { BALANCE } from '../data/balance';
import { SEASONS } from '../data/seasons';
import type { SeasonId } from './types';

export interface Calendar {
  year: number;
  season: SeasonId;
  seasonName: string;
  weekOfSeason: number;
}

export function getCalendar(week: number): Calendar {
  const { weeksPerSeason, seasonsPerYear } = BALANCE.calendar;
  const weeksPerYear = weeksPerSeason * seasonsPerYear;
  const w = Math.max(0, Math.floor(week));
  const season = SEASONS[Math.floor((w % weeksPerYear) / weeksPerSeason)];
  if (!season) throw new Error('season table is empty');
  return {
    year: Math.floor(w / weeksPerYear) + 1,
    season: season.id,
    seasonName: season.name,
    weekOfSeason: (w % weeksPerSeason) + 1,
  };
}
