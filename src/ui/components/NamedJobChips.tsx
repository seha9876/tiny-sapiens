import type { NamedRow } from '../../core';
import { COMMANDS as commands } from '../../data/commands';
import { Sprite } from '../art/Sprite';
import { setNamedJob } from '../store';

/** ネームド 1 人ぶんの仕事のチップ。各チップにその仕事の Lv と、得意な仕事には ★ を出す */
export function NamedJobChips({ r }: { r: NamedRow }) {
  return (
    <div class="job-chips" role="group" aria-label={`${r.name}の仕事`}>
      {commands.map((c) => {
        const work = c.id === 'rest' ? null : c.id;
        const level = work ? r.levels[work] : null;
        const special = work !== null && r.specialty === work;
        const label = `${c.name}${level !== null ? ` Lv${level}` : ''}${special ? '（得意）' : ''}`;
        return (
          <button
            type="button"
            key={c.id}
            class={`job-chip${r.job === c.id ? ' job-chip-on' : ''}${special ? ' job-chip-special' : ''}`}
            aria-pressed={r.job === c.id}
            aria-label={label}
            title={label}
            onClick={() => setNamedJob(r.id, c.id)}
          >
            {special ? <span class="job-chip-star" aria-hidden="true">★</span> : null}
            <Sprite id={`icon.cmd.${c.id}`} size={20} />
            <span class="job-chip-name">{c.name}</span>
            {level !== null ? <span class="job-chip-lv">Lv{level}</span> : <span class="job-chip-lv">　</span>}
          </button>
        );
      })}
    </div>
  );
}
