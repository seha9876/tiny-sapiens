import { getWinterOutlook } from '../../core';
import { Sprite } from '../art/Sprite';
import { draft, game } from '../store';

/** 冬の見通しの帯（SPEC §2.1）。秋の終わりと冬のあいだだけ、StatusBar の下に出す */
export function WinterBanner() {
  const s = game.value;
  if (!s) return null;
  const o = getWinterOutlook(s, draft.value);
  if (!o) return null;
  const verdict = o.enough ? '足りる' : '足りない';
  const text =
    o.phase === 'approaching'
      ? `冬まであと ${o.weeksUntil} 週 ・ 冬越しの目安 食料 ${o.needFood}（${verdict}）`
      : `冬 のこり ${o.weeksLeft} 週 ・ 目安 食料 ${o.needFood}（${verdict}）`;
  return (
    <div class={`winter-banner ${o.enough ? 'is-enough' : 'is-short'}`} role="status">
      <Sprite id="weather.snow" size={20} />
      <span>{text}</span>
    </div>
  );
}
