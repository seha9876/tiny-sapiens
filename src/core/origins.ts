// 部族の起源（SPEC §19）。
import { ACHIEVEMENTS } from '../data/achievements';
import { ORIGINS } from '../data/origins';
import type { AchievementId, OriginDef, OriginId } from './types';

export function getOriginDef(id: OriginId | undefined): OriginDef {
  return ORIGINS.find((o) => o.id === id) ?? ORIGINS[0]!;
}

export interface OriginView extends OriginDef {
  unlocked: boolean;
  /** まだ選べないとき、何をすればよいか */
  unlockHint: string | null;
}

/** タイトル画面用。解除した実績から、選べる起源を出す */
export function listOrigins(achievements: Partial<Record<AchievementId, unknown>>): OriginView[] {
  return ORIGINS.map((o) => {
    const unlocked = !o.unlock || achievements[o.unlock] !== undefined;
    const a = ACHIEVEMENTS.find((x) => x.id === o.unlock);
    return { ...o, unlocked, unlockHint: unlocked || !a ? null : `実績「${a.name}」で解放（${a.description}）` };
  });
}
