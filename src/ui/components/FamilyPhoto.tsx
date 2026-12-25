import { getCalendar, type GameState } from '../../core';
import { Sprite } from '../art/Sprite';
import { MemberSprite } from './MemberSprite';

/** 物語の終わりに、生きている仲間がみんなでならぶ絵（SPEC §8.3）。名のある者には名前がつく */
export function FamilyPhoto({ s }: { s: GameState }) {
  if (s.members.length === 0) return null;
  const size = s.members.length <= 10 ? 56 : s.members.length <= 20 ? 46 : 38;
  // 名のある者を前（下の段）に
  const list = [...s.members].sort((a, b) => Number(!!a.named) - Number(!!b.named));
  return (
    <figure class="family">
      <Sprite id="bg.land" variant={`${getCalendar(s.week).season}:${s.region.id}`} width="100%" height="100%" class="family-bg" />
      <div class="family-people">
        {list.map((m) => (
          <span key={m.id} class="family-member">
            <MemberSprite id={m.id} size={size} title={m.name} />
            {m.named ? <small>{m.name}</small> : null}
          </span>
        ))}
      </div>
      <figcaption>{s.tribeName ?? 'ちいさな部族'}、{s.members.length} 人</figcaption>
    </figure>
  );
}
