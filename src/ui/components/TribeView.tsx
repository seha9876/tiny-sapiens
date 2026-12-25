import { ageYears, getAgeStage, getAnimalDef, getCalendar, getLegendDef, getMemberJobs, getMurmurs, getStructureDef } from '../../core';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { campSheetOpen, draft, game, memberSheet } from '../store';

/** 絵を並べる人数の上限。こえた分は「ほか n 人」と出す（ネームドは必ず並べる） */
const MAX_SHOWN = 32;

/** この健康より低いと、頭の上に小さな体力バーを出す */
const LOW_HEALTH = 50;

/** 吹き出しが画面の端からはみ出すぶんだけ、横にずらす */
function keepInside(el: HTMLElement | null) {
  const field = el?.closest('.tribe')?.getBoundingClientRect();
  if (!el || !field) return;
  el.style.setProperty('--shift', '0px');
  const r = el.getBoundingClientRect();
  const shift = Math.max(0, field.left + 4 - r.left) - Math.max(0, r.right + 4 - field.right);
  el.style.setProperty('--shift', `${Math.round(shift)}px`);
}

export function TribeView() {
  const s = game.value;
  if (!s) return null;
  const season = getCalendar(s.week).season;
  const n = s.members.length;
  const named = s.members.filter((m) => m.named).length;
  let room = MAX_SHOWN - named;
  const shown = n <= MAX_SHOWN ? s.members : s.members.filter((m) => m.named || room-- > 0);
  const size = n <= 8 ? 60 : n <= 14 ? 50 : n <= 22 ? 42 : 36;
  const jobs = getMemberJobs(s, draft.value);
  const murmurs = new Map(getMurmurs(s).map((m, i) => [m.memberId, { text: m.text, turn: i }]));

  return (
    <section class="tribe" aria-label="部族">
      <Sprite id="bg.land" variant={`${season}:${s.region.id}`} width="100%" height="100%" class="tribe-bg" />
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
        {shown.map((m, i) => {
          const label = `${m.name}（${ageYears(m)}歳${m.injured ? '・ケガ' : ''}）`;
          const murmur = murmurs.get(m.id);
          const job = jobs.get(m.id) ?? 'rest';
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
                <MemberSprite id={m.id} size={size} title={label} />
              </span>
              {job === 'rest' && getAgeStage(m) === 'child' ? null : (
                <span class={`member-job member-job-${job}`} key={job}>
                  <Sprite id={`icon.cmd.${job}`} size={Math.round(size * 0.42)} />
                </span>
              )}
              {m.named ? (
                <span class="named-badge">
                  <Sprite id="icon.named" size={Math.round(size * 0.36)} />
                </span>
              ) : null}
              {m.health < LOW_HEALTH ? <span class="member-hp"><i style={{ width: `${Math.max(0, m.health)}%` }} /></span> : null}
              {murmur ? <span class={`murmur murmur-${murmur.turn}`} key={s.week} ref={keepInside}>{murmur.text}</span> : null}
            </button>
          );
        })}
      </div>
      {shown.length < n ? <span class="tribe-more">ほか {n - shown.length} 人</span> : null}
      <div class={`weather-fx weather-fx-${s.weather}`} aria-hidden="true" />
    </section>
  );
}
