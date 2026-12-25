import type { PlaybackSpeed } from '../../persistence/settings';
import { canVibrate } from '../audio/haptics';
import { playSound } from '../audio/sound';
import { leaveToTitle, screen, settings, settingsSheetOpen, updateSettings } from '../store';
import { BackupBox } from './BackupBox';
import { BottomSheet } from './BottomSheet';

const SPEEDS: { id: PlaybackSpeed; name: string }[] = [
  { id: 'normal', name: 'ふつう' },
  { id: 'fast', name: 'はやい' },
  { id: 'off', name: 'なし' },
];

export function SettingsSheet() {
  if (!settingsSheetOpen.value) return null;
  const close = () => (settingsSheetOpen.value = false);
  const v = settings.value;
  return (
    <BottomSheet title="設定" onClose={close} footer={<button type="button" class="btn btn-wide" onClick={close}>とじる</button>}>
      <div class="setting-row">
        <span id="set-sound">音</span>
        <button
          type="button"
          class={`toggle${v.sound ? ' toggle-on' : ''}`}
          role="switch"
          aria-checked={v.sound}
          aria-labelledby="set-sound"
          onClick={() => {
            updateSettings({ sound: !v.sound });
            playSound('select');
          }}
        >
          <i />
        </button>
      </div>
      <div class="setting-row">
        <span id="set-ambience">環境音（風・虫・雨）</span>
        <button
          type="button"
          class={`toggle${v.ambience ? ' toggle-on' : ''}`}
          role="switch"
          aria-checked={v.ambience}
          aria-labelledby="set-ambience"
          disabled={!v.sound}
          onClick={() => updateSettings({ ambience: !v.ambience })}
        >
          <i />
        </button>
      </div>
      <label class="setting-row">
        <span>音の大きさ</span>
        <input
          type="range" min="0" max="1" step="0.1" value={v.volume} disabled={!v.sound}
          onChange={(e) => {
            updateSettings({ volume: Number(e.currentTarget.value) });
            playSound('good');
          }}
        />
      </label>
      {canVibrate() ? (
        <div class="setting-row">
          <span id="set-haptics">振動</span>
          <button
            type="button"
            class={`toggle${v.haptics ? ' toggle-on' : ''}`}
            role="switch"
            aria-checked={v.haptics}
            aria-labelledby="set-haptics"
            onClick={() => {
              updateSettings({ haptics: !v.haptics });
              playSound('good');
            }}
          >
            <i />
          </button>
        </div>
      ) : null}
      <div class="setting-row">
        <span>結果の演出</span>
        <div class="seg" role="radiogroup" aria-label="結果の演出">
          {SPEEDS.map((x) => (
            <button type="button" role="radio" key={x.id} aria-checked={v.speed === x.id} class={v.speed === x.id ? 'on' : ''} onClick={() => updateSettings({ speed: x.id })}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      {screen.value === 'game' ? (
        <div class="setting-row">
          <span class="setting-quit">
            タイトルへもどる
            <small>いまの部族は、つづきから遊べます</small>
          </span>
          <button type="button" class="btn" onClick={leaveToTitle}>もどる</button>
        </div>
      ) : null}
      <BackupBox />
    </BottomSheet>
  );
}
