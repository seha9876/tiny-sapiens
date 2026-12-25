// 遊ぶ人の設定（効果音・再生速度・遊び方を見たか）。
// キーは STORAGE_PREFIX で始まるので、「セーブデータを消す」で一緒に消える。
import { STORAGE_PREFIX } from './save';

export const SETTINGS_KEY = `${STORAGE_PREFIX}settings`;
export const SETTINGS_VERSION = 1;

export type PlaybackSpeed = 'normal' | 'fast' | 'off';

export interface Settings {
  version: 1;
  sound: boolean;
  /** 環境音（風・虫・雨） */
  ambience: boolean;
  /** 大事なところで端末をふるわせる */
  haptics: boolean;
  /** 0..1 */
  volume: number;
  speed: PlaybackSpeed;
  seenHelp: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  version: SETTINGS_VERSION,
  sound: true,
  ambience: false,
  haptics: true,
  volume: 0.6,
  speed: 'normal',
  seenHelp: false,
};

const SPEEDS: PlaybackSpeed[] = ['normal', 'fast', 'off'];

function getStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** 保存された値から使える項目だけを取り出し、残りは既定値にする */
function sanitize(raw: unknown): Settings {
  const settings: Settings = { ...DEFAULT_SETTINGS };
  if (!isRecord(raw) || raw.version !== SETTINGS_VERSION) return settings;
  if (typeof raw.sound === 'boolean') settings.sound = raw.sound;
  if (typeof raw.ambience === 'boolean') settings.ambience = raw.ambience;
  if (typeof raw.haptics === 'boolean') settings.haptics = raw.haptics;
  if (typeof raw.volume === 'number' && raw.volume >= 0 && raw.volume <= 1) settings.volume = raw.volume;
  if (SPEEDS.includes(raw.speed as PlaybackSpeed)) settings.speed = raw.speed as PlaybackSpeed;
  if (typeof raw.seenHelp === 'boolean') settings.seenHelp = raw.seenHelp;
  return settings;
}

/** 読み込む。なければ・壊れていれば既定値 */
export function loadSettings(): Settings {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const text = storage.getItem(SETTINGS_KEY);
    return text ? sanitize(JSON.parse(text)) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
