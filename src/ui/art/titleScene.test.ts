import { expect, it } from 'vitest';
import { titleScene } from './titleScene';

it('季節と昼夜がいまに合い、見つけた土地を日替わりで見せる', () => {
  expect(titleScene(new Date(2026, 3, 10, 12), [])).toBe('spring:riverside_forest');
  expect(titleScene(new Date(2026, 6, 10, 21), [])).toBe('night:riverside_forest');
  expect(titleScene(new Date(2026, 11, 25, 3), [])).toBe('winternight:riverside_forest');
  expect(titleScene(new Date(2026, 1, 10, 9), [])).toBe('winter:riverside_forest');
  expect(titleScene(new Date(2026, 10, 30, 9), [])).toBe('autumn:riverside_forest');
  const two = [1, 2].map((d) => titleScene(new Date(2026, 4, d, 12), ['lakeside', 'grassland']));
  expect(new Set(two).size).toBe(2);
});
