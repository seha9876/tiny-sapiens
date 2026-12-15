import type { AnimalId, LogEntry, SceneKind } from './types';

/** 演出で 1 回に再生するひとまとまり */
export interface Scene {
  kind: SceneKind;
  prelude?: string;
  animal?: AnimalId;
  crew?: number;
  entries: LogEntry[];
}

/**
 * ログを場面にまとめる。scene 付きの行が新しい場面を始める。
 * ただし直前の場面と同じ kind で prelude を持たない行は、その場面に追記する。
 * scene のない行は無視する。
 */
export function toScenes(log: LogEntry[]): Scene[] {
  const scenes: Scene[] = [];
  for (const e of log) {
    if (!e.scene) continue;
    const last = scenes[scenes.length - 1];
    if (last && last.kind === e.scene && !e.prelude) {
      last.entries.push(e);
      continue;
    }
    scenes.push({ kind: e.scene, prelude: e.prelude, animal: e.animal, crew: e.crew, entries: [e] });
  }
  return scenes;
}
