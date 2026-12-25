import type { RegionId } from '../../core';

/** タイトルの景色。いまの季節と時刻に合わせ、これまでに見つけた土地を日替わりで見せる（Sprite `bg.land` の variant） */
export function titleScene(now: Date, found: readonly string[]): string {
  const season = (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor(((now.getMonth() + 1) % 12) / 3)]!;
  const hour = now.getHours();
  const night = hour < 5 || hour >= 19;
  const lands = found.length > 0 ? found : (['riverside_forest'] satisfies RegionId[]);
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
  return `${night ? (season === 'winter' ? 'winternight' : 'night') : season}:${lands[day % lands.length]}`;
}
