// mulberry32。状態は 32bit 整数 1 つ。ロジックは Rng を作り、最後に state を GameState へ書き戻す。
export interface Rng {
  state: number;
}

export function createRng(state: number): Rng {
  return { state: state >>> 0 };
}

/** 0 以上 1 未満 */
export function next(rng: Rng): number {
  rng.state = (rng.state + 0x6d2b79f5) >>> 0;
  let t = rng.state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function float(rng: Rng, min: number, max: number): number {
  return min + next(rng) * (max - min);
}

/** min 以上 max 以下の整数 */
export function int(rng: Rng, min: number, max: number): number {
  return min + Math.floor(next(rng) * (max - min + 1));
}

export function chance(rng: Rng, p: number): boolean {
  return next(rng) < p;
}

export function pick<T>(rng: Rng, items: readonly T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[int(rng, 0, items.length - 1)];
}

export function weightedPick<T>(rng: Rng, items: readonly T[], weightOf: (item: T) => number): T | undefined {
  let total = 0;
  for (const it of items) total += Math.max(0, weightOf(it));
  if (total <= 0) return undefined;
  let r = next(rng) * total;
  for (const it of items) {
    r -= Math.max(0, weightOf(it));
    if (r < 0) return it;
  }
  return items[items.length - 1];
}
