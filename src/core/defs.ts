import { ANIMALS } from '../data/animals';
import { MATERIALS } from '../data/materials';
import { INVENTIONS } from '../data/inventions';
import { REGIONS } from '../data/regions';
import { SEASONS } from '../data/seasons';
import { TRAITS } from '../data/traits';
import { TRIBES } from '../data/tribes';
import { WEATHERS } from '../data/weather';
import type { AnimalDef, AnimalId, InventionDef, InventionId, MaterialDef, MaterialId, RegionDef, RegionId, SeasonDef, SeasonId, TraitDef, TraitId, TribeDef, TribeId, WeatherDef, WeatherId } from './types';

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

export function getAnimalDef(id: AnimalId): AnimalDef {
  const d = ANIMALS.find((a) => a.id === id);
  if (!d) throw new Error(`unknown animal: ${id}`);
  return d;
}

export function getRegionDef(id: RegionId): RegionDef {
  const d = REGIONS.find((r) => r.id === id);
  if (!d) throw new Error(`unknown region: ${id}`);
  return d;
}

export function getMaterialDef(id: MaterialId): MaterialDef {
  const d = MATERIALS.find((m) => m.id === id);
  if (!d) throw new Error(`unknown material: ${id}`);
  return d;
}

export function getTraitDef(id: TraitId): TraitDef {
  const d = TRAITS.find((t) => t.id === id);
  if (!d) throw new Error(`unknown trait: ${id}`);
  return d;
}

export function getTribeDef(id: TribeId): TribeDef {
  const d = TRIBES.find((t) => t.id === id);
  if (!d) throw new Error(`unknown tribe: ${id}`);
  return d;
}
