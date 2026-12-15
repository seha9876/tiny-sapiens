import { listAchievements } from '../../core';
import { Sprite } from '../art/Sprite';
import { BottomSheet } from './BottomSheet';
import { achievementsSheetOpen, meta } from '../store';

/** 実績の一覧（タイトル画面の「実績」から）。解除したものは名前と説明、まだのものは名前を灰色で、説明も出す */
export function AchievementsSheet() {
  if (!achievementsSheetOpen.value) return null;
  const close = () => (achievementsSheetOpen.value = false);
  const list = listAchievements();
  const unlocked = meta.value.achievements;
  const count = list.filter((a) => unlocked[a.id] !== undefined).length;
  return (
    <BottomSheet
      title={`実績 ${count} / ${list.length}`}
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      <ul class="achievement-list">
        {list.map((a) => {
          const done = unlocked[a.id] !== undefined;
          return (
            <li class={`achievement ${done ? 'achievement-done' : 'achievement-locked'}`} key={a.id}>
              <Sprite id="icon.trophy" size={32} />
              <span class="achievement-text">
                <b class="achievement-name">{a.name}</b>
                <small class="achievement-desc">{a.description}</small>
              </span>
              <span class="achievement-state">{done ? '解除' : '未解除'}</span>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
