/** ログ用に小数 1 桁へ丸める */
export function fmt(n: number): string {
  return String(Math.round(n * 10) / 10);
}
