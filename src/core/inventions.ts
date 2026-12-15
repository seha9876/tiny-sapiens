import { INVENTIONS } from '../data/inventions';
import { record } from './chronicle';
import { getInventionDef } from './defs';
import { findShortMaterial, spendMaterials } from './materials';
import type { GameState, InventionId, LogEntry, TurnResult } from './types';

export function canResearch(state: GameState, id: InventionId): { ok: boolean; reason?: string } {
  const def = INVENTIONS.find((i) => i.id === id);
  if (!def) return { ok: false, reason: '不明な発明' };
  if (state.inventions.includes(id)) return { ok: false, reason: '発明済み' };
  if (def.requires.some((r) => !state.inventions.includes(r))) return { ok: false, reason: '前提の発明が必要' };
  if (state.wisdom < def.cost) return { ok: false, reason: '知恵が足りない' };
  const short = findShortMaterial(state, def.materials);
  if (short) return { ok: false, reason: `${short.name}が足りない` };
  if (state.status !== 'playing') return { ok: false, reason: 'ゲームは終わっている' };
  return { ok: true };
}

export function research(state: GameState, id: InventionId): TurnResult {
  const check = canResearch(state, id);
  if (!check.ok) return { state, log: [{ tone: 'info', text: check.reason ?? '発明できない' }] };
  const def = getInventionDef(id);
  const s = structuredClone(state);
  s.wisdom -= def.cost;
  if (def.materials) spendMaterials(s, def.materials);
  s.inventions.push(id);
  record(s, 'invention', `『${def.name}』を発明した。`);
  const log: LogEntry[] = [{ tone: 'good', text: `「${def.name}」を発明した！` }];
  if (def.victory) {
    s.status = 'won';
    log.push({ tone: 'good', text: '部族は新しい時代へ踏み出した。おめでとう！' });
  }
  return { state: s, log };
}
