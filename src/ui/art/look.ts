// 仲間ひとりひとりの見た目（SPEC §8.3）。名簿の番号から決まり、年をとっても髪の色や肌の色は変わらない。
import type { Member } from '../../core';

export interface Look {
  skin: number;
  hair: number;
  style: number;
  cloth: number;
}

const COUNT: Look = { skin: 4, hair: 5, style: 6, cloth: 5 };

/** 番号をよく混ぜて、となりの番号でも似ないようにする */
function mix(n: number): number {
  let h = (n + 1) * 2654435761;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return (h ^ (h >>> 16)) >>> 0;
}

export function lookOf(seed: number, id: number): Look {
  const h = mix((seed % 100003) * 131 + id);
  return { skin: h % COUNT.skin, hair: (h >>> 4) % COUNT.hair, style: (h >>> 9) % COUNT.style, cloth: (h >>> 15) % COUNT.cloth };
}

/** Sprite の variant に渡す文字。例: 'injured named look:1-2-3-0' */
export function memberVariant(seed: number, m: Pick<Member, 'id' | 'injured' | 'named'>): string {
  const l = lookOf(seed, m.id);
  return `${m.injured ? 'injured ' : ''}${m.named ? 'named ' : ''}look:${l.skin}-${l.hair}-${l.style}-${l.cloth}`;
}

/** 名前のない大勢を描くときの姿。i 番目ごとに変わる */
export function crowdVariant(i: number): string {
  return memberVariant(7, { id: i, injured: false });
}

/** variant の文字を読む。look がなければ、いつもの姿（どれも 0） */
export function parseVariant(variant: string | undefined): Look & { injured: boolean; named: boolean } {
  const words = (variant ?? '').split(' ');
  const [skin = 0, hair = 0, style = 0, cloth = 0] = words.find((w) => w.startsWith('look:'))?.slice(5).split('-').map(Number) ?? [];
  return { injured: words.includes('injured'), named: words.includes('named'), skin, hair, style, cloth };
}
