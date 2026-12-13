import type { SeasonDef } from '../core/types';

export const SEASONS: SeasonDef[] = [
  { id: 'spring', name: '春', gather: 1.0, hunt: 1.0, consumption: 1.0, weatherWeights: { sunny: 50, rain: 35, storm: 10, coldsnap: 5 } },
  { id: 'summer', name: '夏', gather: 1.2, hunt: 1.0, consumption: 1.0, weatherWeights: { sunny: 45, rain: 20, storm: 15, heat: 20 } },
  { id: 'autumn', name: '秋', gather: 1.4, hunt: 1.2, consumption: 1.0, weatherWeights: { sunny: 50, rain: 30, storm: 15, coldsnap: 5 } },
  { id: 'winter', name: '冬', gather: 0.4, hunt: 0.8, consumption: 1.5, weatherWeights: { sunny: 25, coldsnap: 30, snow: 40, storm: 5 } },
];
