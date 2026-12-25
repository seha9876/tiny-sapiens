import { describe, expect, it } from 'vitest';
import { lookOf, memberVariant, parseVariant } from './look';

describe('仲間の見た目', () => {
  it('同じ人はいつも同じ姿で、人によってちがう', () => {
    expect(lookOf(5, 3)).toEqual(lookOf(5, 3));
    const looks = Array.from({ length: 30 }, (_, i) => JSON.stringify(lookOf(5, i)));
    expect(new Set(looks).size).toBeGreaterThan(24);
  });

  it('どの髪型も出る', () => {
    expect(new Set(Array.from({ length: 200 }, (_, i) => lookOf(1, i).style)).size).toBe(6);
  });

  it('variant の文字にして、もとに戻せる', () => {
    const v = memberVariant(9, { id: 4, injured: true });
    expect(parseVariant(v)).toEqual({ ...lookOf(9, 4), injured: true, named: false });
    expect(parseVariant(undefined)).toEqual({ injured: false, named: false, skin: 0, hair: 0, style: 0, cloth: 0 });
    expect(parseVariant('injured').injured).toBe(true);
  });
});
