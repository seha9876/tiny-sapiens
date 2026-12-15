import { describe, expect, it } from 'vitest';
import { toScenes } from './scenes';
import type { LogEntry } from './types';

describe('toScenes', () => {
  it('ignores entries without scene', () => {
    const log: LogEntry[] = [{ tone: 'info', text: 'a' }, { tone: 'info', text: 'b' }];
    expect(toScenes(log)).toEqual([]);
  });

  it('starts a new scene when a prelude is present', () => {
    const log: LogEntry[] = [
      { tone: 'good', text: 'g', scene: 'gather', prelude: 'p1' },
      { tone: 'good', text: 'h', scene: 'gather', prelude: 'p2' },
    ];
    expect(toScenes(log)).toHaveLength(2);
  });

  it('appends same-kind entries without prelude to the previous scene', () => {
    const log: LogEntry[] = [
      { tone: 'good', text: 'kill', scene: 'hunt', prelude: 'chase', animal: 'deer', crew: 2 },
      { tone: 'bad', text: 'hurt', scene: 'hunt' },
      { tone: 'info', text: 'ate' },
      { tone: 'bad', text: 'd1', scene: 'death' },
      { tone: 'bad', text: 'd2', scene: 'death' },
    ];
    const scenes = toScenes(log);
    expect(scenes).toHaveLength(2);
    expect(scenes[0]!.entries.map((e) => e.text)).toEqual(['kill', 'hurt']);
    expect(scenes[0]!.animal).toBe('deer');
    expect(scenes[0]!.crew).toBe(2);
    expect(scenes[1]!.entries).toHaveLength(2);
  });

  it('starts a new scene when the kind changes', () => {
    const log: LogEntry[] = [
      { tone: 'good', text: 'a', scene: 'hunt', prelude: 'p' },
      { tone: 'bad', text: 'b', scene: 'death' },
    ];
    expect(toScenes(log).map((s) => s.kind)).toEqual(['hunt', 'death']);
  });
});
