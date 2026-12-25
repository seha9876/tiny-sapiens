// 手ざわり（端末の振動）。音と同じ合図で、大事なところだけ短くふるえる。ない端末では何もしない。
import type { SoundId } from './sound';

/** ミリ秒。[ふるえる, 休む, ふるえる, …] */
const PATTERNS: Partial<Record<SoundId, number | number[]>> = {
  hunt_win: 25, hunt_miss: 10, hurt: [30, 40, 30], death: [60, 80, 60], good: 12, bad: [20, 30, 20],
  research: [15, 40, 25], build: [20, 30, 20], blessing: [15, 50, 15, 50, 30], legend: [50, 40, 80], achievement: [15, 40, 15],
  win: [30, 60, 30, 60, 90], lose: 120,
};

let enabled = true;

export const canVibrate = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export function setHaptics(on: boolean): void {
  enabled = on;
}

export function buzz(id: SoundId): void {
  const pattern = PATTERNS[id];
  if (!enabled || pattern === undefined || !canVibrate()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // 無視する
  }
}
