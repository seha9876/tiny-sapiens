import { getTalentOffer } from '../../core';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { doChooseTalent, game, pendingLog, playback } from '../store';
import { BottomSheet } from './BottomSheet';

/** ネームドの才能えらび（SPEC §3.4）。できごとと加護のあとに出す。選ぶまで閉じられない */
export function TalentSheet() {
  const s = game.value;
  if (!s || s.pendingEvent || s.blessingOffer.length > 0) return null;
  if (playback.value !== null || pendingLog.value.length > 0) return null;
  const offer = getTalentOffer(s);
  if (!offer) return null;
  return (
    <BottomSheet title="才能が花ひらく">
      <div class="event-hero">
        <MemberSprite id={offer.memberId} size={64} />
        <span><Sprite id="icon.named" size={18} /> <b>{offer.name}</b> <small>{offer.work}のうでまえが、ひとつの峠をこえた</small></span>
      </div>
      <p class="event-text">どちらの道へみちびこう？ 本人が生きているあいだ、部族みんなの力になる。</p>
      <ul class="blessing-list">
        {offer.options.map((t) => (
          <li key={t.id}>
            <button type="button" class="blessing" onClick={() => doChooseTalent(offer.memberId, t.id)}>
              <Sprite id={`icon.cmd.${t.work}`} size={48} />
              <span class="blessing-text">
                <b>{t.name}</b>
                <span class="camp-effect">{t.effect}</span>
                <small>{t.description}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
