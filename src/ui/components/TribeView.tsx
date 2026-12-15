import { ageYears, getAgeStage, getAnimalDef, getCalendar } from '../../core';
import { Sprite } from '../art/Sprite';
import { game } from '../store';

export function TribeView() {
  const s = game.value;
  if (!s) return null;
  const season = getCalendar(s.week).season;
  const n = s.members.length;
  const size = n <= 8 ? 64 : n <= 14 ? 52 : 44;

  return (
    <section class="tribe" aria-label="部族">
      <Sprite id={`bg.${season}`} width="100%" height="100%" class="tribe-bg" />
      <div class="tribe-prey">
        <Sprite id={`animal.${s.prey}`} size={64} title={`${getAnimalDef(s.prey).name}の気配`} />
      </div>
      <div class="tribe-members">
        {s.members.map((m) => {
          const stage = getAgeStage(m);
          const label = `${m.name}（${Math.floor(ageYears(m))}歳${m.injured ? '・ケガ' : ''}）`;
          return (
            <div class="member" key={m.id} title={label}>
              <Sprite
                id={`member.${stage}`}
                size={size}
                variant={m.injured ? 'injured' : undefined}
                title={label}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
