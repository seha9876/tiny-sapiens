// 仲間と部族の名前づけ（SPEC §27）。純粋関数。
import { BALANCE } from '../data/balance';
import { record } from './chronicle';
import type { GameState } from './types';

/** 入力された名前を整える。制御文字と、文の差し込みに使う波かっこを取りのぞき、長さをそろえる */
export function cleanName(text: string, max: number): string {
  const flat = text.normalize('NFC').replace(/[\p{C}{}「」『』]/gu, '').replace(/\s+/g, ' ').trim();
  return [...flat].slice(0, max).join('').trim();
}

/** 仲間の名前を変える。空・同じ名前・ほかの仲間と同じ名前なら何もしない */
export function renameMember(state: GameState, id: number, text: string): GameState {
  const name = cleanName(text, BALANCE.names.memberMax);
  const m = state.members.find((x) => x.id === id);
  if (state.status !== 'playing' || !m || name === '' || state.members.some((x) => x.name === name)) return state;
  const s = structuredClone(state);
  s.members.find((x) => x.id === id)!.name = name;
  record(s, 'named', `${m.name}は「${name}」と名のるようになった。`);
  return s;
}

/** 部族の名前をつける。空なら名前をはずす */
export function renameTribe(state: GameState, text: string): GameState {
  const name = cleanName(text, BALANCE.names.tribeMax);
  if (name === (state.tribeName ?? '')) return state;
  const s = structuredClone(state);
  if (name) s.tribeName = name;
  else delete s.tribeName;
  return s;
}
