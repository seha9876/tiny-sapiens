import type { WeatherDef } from '../core/types';

export const WEATHERS: WeatherDef[] = [
  { id: 'sunny', name: '晴れ', gather: 1.0, hunt: 1.0, consumptionAdd: 0, healthDamage: 0 },
  { id: 'rain', name: '雨', gather: 0.8, hunt: 0.9, consumptionAdd: 0, healthDamage: 0 },
  { id: 'storm', name: '嵐', gather: 0.4, hunt: 0.5, consumptionAdd: 0, healthDamage: 2 },
  { id: 'heat', name: '猛暑', gather: 0.8, hunt: 0.8, consumptionAdd: 0.1, healthDamage: 2 },
  { id: 'coldsnap', name: '寒波', gather: 0.7, hunt: 0.9, consumptionAdd: 0.3, healthDamage: 4 },
  { id: 'snow', name: '雪', gather: 0.5, hunt: 0.7, consumptionAdd: 0.2, healthDamage: 3 },
];
