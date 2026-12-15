import { useEffect } from 'preact/hooks';
import { getAchievementDef } from '../../core';
import { Sprite } from '../art/Sprite';
import { achievementToasts, dismissAchievementToast } from '../store';

const SHOW_MS = 3000;

/** 画面の上に「実績解除：〇〇」を 3 秒出す。複数あれば順に出す */
export function AchievementToast() {
  const id = achievementToasts.value[0];
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(dismissAchievementToast, SHOW_MS);
    return () => clearTimeout(timer);
  }, [id]);
  const def = id ? getAchievementDef(id) : undefined;
  if (!id || !def) return null;
  return (
    <div class="toast-root" role="status" aria-live="polite">
      <div class="toast" key={id}>
        <Sprite id="icon.trophy" size={28} />
        <span class="toast-text">
          <small>実績解除</small>
          <b>{def.name}</b>
        </span>
      </div>
    </div>
  );
}
