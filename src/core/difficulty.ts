// 難易度（SPEC §12.1）とシード。倍率は data/difficulty.ts。
import { DIFFICULTIES, type DifficultyDef } from '../data/difficulty';
import type { Difficulty } from './types';

export function getDifficultyDef(id: Difficulty): DifficultyDef {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[1]!;
}

/** 古いデータなどで difficulty がなければ「ふつう」として扱う */
export function difficultyOf(state: { difficulty?: Difficulty }): DifficultyDef {
  return getDifficultyDef(state.difficulty ?? 'normal');
}

/** タイトル画面のチップ用。やさしい → ふつう → きびしい の順 */
export function listDifficulties(): DifficultyDef[] {
  return DIFFICULTIES;
}

const MAX_SEED = 2147483647;

/**
 * 「シードを指定」欄の文字からシードを作る。
 * 前後の空白を除き、数字だけならその数（2147483647 以下）、それ以外は文字列の FNV-1a ハッシュ（32 bit）。
 * 同じ文字からは必ず同じシードになる。
 */
export function seedFromText(text: string): number {
  const t = text.trim();
  if (/^\d+$/.test(t)) {
    const n = Number(t);
    if (n <= MAX_SEED) return n;
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
