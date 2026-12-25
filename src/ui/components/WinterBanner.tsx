import { getWinterKindDef, getWinterOutlook } from '../../core';
import { Sprite } from '../art/Sprite';
import { draft, game } from '../store';

/** 冬の見通しの帯（SPEC §2.1）。秋の終わりと冬のあいだだけ、StatusBar の下に出す */
export function WinterBanner() {
  const s = game.value;
  if (!s) return null;
  const o = getWinterOutlook(s, draft.value);
  // 秋のはじめに冬の種類がわかったら、見通しが出る前でも前ぶれを見せる
  const kind = s.winterKind ? getWinterKindDef(s.winterKind) : null;
  if (!o) {
    if (!kind) return null;
    return (
      <div class={`winter-banner winter-omen${kind.harsh ? ' is-short' : ' is-enough'}`} role="status">
        <Sprite id="weather.snow" size={20} />
        <span>
          前ぶれ: <b>{kind.name}</b> <small>{kind.effect}</small>
        </span>
      </div>
    );
  }
  const verdict = o.enough ? '足りる' : '足りない';
  const text =
    o.phase === 'approaching'
      ? `冬まであと ${o.weeksUntil} 週 ・ 冬越しの目安 食料 ${o.needFood}（${verdict}）`
      : `冬 のこり ${o.weeksLeft} 週 ・ 目安 食料 ${o.needFood}（${verdict}）`;
  return (
    <div class={`winter-banner ${o.enough ? 'is-enough' : 'is-short'}`} role="status">
      <Sprite id="weather.snow" size={20} />
      <span>
        {text}
        {kind && kind.id !== 'normal' ? <small class="winter-kind">{kind.name}: {kind.effect}</small> : null}
      </span>
    </div>
  );
}
