import { getBlessingOffer } from '../../core';
import { Sprite } from '../art/Sprite';
import { doChooseBlessing, game, pendingLog, playback } from '../store';
import { BottomSheet } from './BottomSheet';

/** 冬を越えたあとの、祖霊の加護えらび（SPEC §15）。選ぶまで閉じられない */
export function BlessingSheet() {
  const s = game.value;
  if (!s || s.status !== 'playing' || s.blessingOffer.length === 0) return null;
  if (playback.value !== null || pendingLog.value.length > 0) return null;
  return (
    <BottomSheet title="祖霊の加護">
      <p class="event-text">冬を越えた夜、祖霊たちが夢にあらわれた。力を 1 つ、授けてくれるという。</p>
      <ul class="blessing-list">
        {getBlessingOffer(s).map((b, i) => (
          <li key={b.id} style={{ animationDelay: `${i * 0.12}s` }}>
            <button type="button" class="blessing" onClick={() => doChooseBlessing(b.id)}>
              <Sprite id={`blessing.${b.id}`} size={68} />
              <span class="blessing-text">
                <b>{b.name}</b>
                <span class="camp-effect">{b.effect}</span>
                <small>{b.description}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
