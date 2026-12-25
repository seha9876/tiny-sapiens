import { getTribeDef, type GameState } from '../../core';
import { EVENT_ART } from '../art/eventArt';
import { crowdVariant } from '../art/look';
import { Sprite } from '../art/Sprite';
import { LandBg } from './LandBg';
import { MemberSprite } from './MemberSprite';

/** 選択式のできごとの挿絵 */
export function EventScene({ s }: { s: GameState }) {
  const cast = s.pendingEvent;
  const art = cast ? EVENT_ART[cast.id] : undefined;
  if (!cast || !art) return null;
  const partnerId = s.members.find((m) => m.id === cast.heroId)?.named?.partnerId;
  return (
    <div class={`event-scene${art.scene ? ` event-${art.scene}` : ''}`} aria-hidden="true">
      {art.scene === 'cave' ? <Sprite id="bg.cave" width="100%" height="100%" class="event-land" /> : <LandBg class="event-land" />}
      {art.scene === 'night' ? <span class="event-dark" /> : null}
      <div class="event-props">
        {art.props.map((p, i) => {
          if (p === 'tribe') {
            const color = cast.tribeId ? getTribeDef(cast.tribeId).color : undefined;
            return <span key={i} class="event-tribe"><Sprite id="icon.tribe" size={54} variant={color} /><Sprite id="member.adult" size={64} variant={crowdVariant(s.week + 40)} /></span>;
          }
          const id = p === 'hero' ? cast.heroId : p === 'partner' ? partnerId : undefined;
          if (id !== undefined) return <MemberSprite key={i} id={id} size={72} />;
          if (p === 'hero' || p === 'partner') return <Sprite key={i} id="member.adult" size={72} />;
          const person = p.startsWith('member.');
          return <Sprite key={i} id={p} size={person ? 64 : p.startsWith('legend.') || p.startsWith('animal.') ? 84 : 56} variant={person ? crowdVariant(s.week + i) : undefined} />;
        })}
      </div>
    </div>
  );
}
