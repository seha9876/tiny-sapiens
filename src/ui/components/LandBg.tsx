import { getCalendar } from '../../core';
import { Sprite } from '../art/Sprite';
import { game } from '../store';

/** いまいる土地の景色（季節つき）。親いっぱいに敷く */
export function LandBg({ class: className, night = false }: { class?: string; night?: boolean }) {
  const s = game.value;
  const season = s ? getCalendar(s.week).season : 'spring';
  const variant = s ? `${night ? (season === 'winter' ? 'winternight' : 'night') : season}:${s.region.id}` : 'spring:riverside_forest';
  return <Sprite id="bg.land" variant={variant} width="100%" height="100%" class={className} />;
}
