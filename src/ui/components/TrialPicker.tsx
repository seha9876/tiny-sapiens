import { listTrials, trialScore, type TrialId } from '../../core';

interface Props {
  unlocked: boolean;
  value: TrialId[];
  onChange: (ids: TrialId[]) => void;
}

/** 試練を選ぶ（いくつでも重ねられる）。一度勝つまでは選べない */
export function TrialPicker({ unlocked, value, onChange }: Props) {
  return (
    <details class="trial-box">
      <summary>
        試練を重ねる{value.length > 0 ? <b class="trial-mult">{value.length} つ・得点 ×{trialScore(value).toFixed(2)}</b> : null}
      </summary>
      {unlocked ? (
        <ul class="trial-list">
          {listTrials().map((t) => {
            const on = value.includes(t.id);
            return (
              <li key={t.id}>
                <label class={`trial${on ? ' trial-on' : ''}`}>
                  <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((x) => x !== t.id) : [...value, t.id])} />
                  <span><b>{t.name}</b><small>{t.effect}</small></span>
                  <span class="trial-score">+{Math.round(t.score * 100)}%</span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p class="trial-locked">一度勝つと選べます。不利な条件を重ねるほど、得点の倍率が上がります。</p>
      )}
    </details>
  );
}
