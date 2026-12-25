/** わざで最高の出来を出したとき、いっしょに育つネームド（SPEC §37） */
export function Pupils({ names, perfect }: { names: string[]; perfect: boolean }) {
  return perfect && names.length > 0 ? <p class="skill-pupils">{names.join('・')}も腕をみがいた！（経験値アップ）</p> : null;
}
