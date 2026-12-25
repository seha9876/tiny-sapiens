import { ageYears, getAgeStage, getAnimalDef, getCalendar, getLegendDef, getMurmurs, getStructureDef } from '../../core';
import { Sprite } from '../art/Sprite';
import { campSheetOpen, game, memberSheet } from '../store';

/** この健康より低いと、頭の上に小さな体力バーを出す */
const LOW_HEALTH = 50;

export function TribeView() {
  const s = game.value;
  if (!s) return null;
  const season = getCalendar(s.week).season;
  const n = s.members.length;
  const size = n <= 8 ? 60 : n <= 14 ? 50 : n <= 22 ? 42 : 36;
  const murmurs = new Map(getMurmurs(s).map((m, i) => [m.memberId, { text: m.text, turn: i }]));

  return (
    <section class="tribe" aria-label="部族">
      <Sprite id={`bg.${season}`} width="100%" height="100%" class="tribe-bg" />
      <div class="tribe-prey">
        {s.legend ? (
          <span class="tribe-legend"><Sprite id={`legend.${s.legend.id}`} size={100} title={`伝説の獣「${getLegendDef(s.legend.id).name}」`} /></span>
        ) : null}
        <Sprite id={`animal.${s.prey}`} size={s.legend ? 48 : 64} title={`${getAnimalDef(s.prey).name}の気配`} />
      </div>
      {s.camp.structures.length > 0 ? (
        <button type="button" class="tribe-camp" onClick={() => (campSheetOpen.value = true)} aria-label="野営地を開く">
          {s.camp.structures.map((id) => (
            <Sprite key={id} id={`structure.${id}`} size={54} title={getStructureDef(id).name} />
          ))}
        </button>
      ) : null}
      <div class="tribe-members">
        {s.members.map((m, i) => {
          const label = `${m.name}（${ageYears(m)}歳${m.injured ? '・ケガ' : ''}）`;
          const murmur = murmurs.get(m.id);
          return (
            <button
              type="button"
              class={`member${m.named ? ' member-named' : ''}`}
              key={m.id}
              title={label}
              aria-label={`${label} 詳しく見る`}
              onClick={() => (memberSheet.value = m.id)}
            >
              <span class={`member-body${m.injured || m.health < LOW_HEALTH ? ' member-slow' : ''}`} style={{ animationDelay: `${-(i * 0.37) % 2.4}s` }}>
                <Sprite id={`member.${getAgeStage(m)}`} size={size} variant={m.injured ? 'injured' : undefined} title={label} />
              </span>
              {m.named ? (
                <span class="named-badge">
                  <Sprite id="icon.named" size={Math.round(size * 0.36)} />
                </span>
              ) : null}
              {m.health < LOW_HEALTH ? <span class="member-hp"><i style={{ width: `${Math.max(0, m.health)}%` }} /></span> : null}
              {murmur ? <span class={`murmur murmur-${murmur.turn}`} key={s.week}>{murmur.text}</span> : null}
            </button>
          );
        })}
      </div>
      <div class={`weather-fx weather-fx-${s.weather}`} aria-hidden="true" />
    </section>
  );
}
