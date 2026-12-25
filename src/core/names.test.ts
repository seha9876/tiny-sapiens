// 名前づけ（SPEC §27）のテスト
import { describe, expect, it } from 'vitest';
import { getRunsView, toRunRecord } from './codex';
import { cleanName, renameMember, renameTribe } from './names';
import { buildShareText } from './report';
import { newGame } from './setup';

describe('名前づけ', () => {
  it('余計な文字を取りのぞき、長さをそろえる', () => {
    expect(cleanName('  ア\n{hero}「ウ」  ', 10)).toBe('アheroウ');
    expect(cleanName('あいうえおかき', 6)).toBe('あいうえおか');
    expect(cleanName('🔥🔥🔥', 2)).toBe('🔥🔥');
    expect(cleanName('\u202e\u200b ', 6)).toBe('');
  });

  it('仲間の名前を変え、年代記に残す。空・重なる名前は受けつけない', () => {
    const s = newGame(1);
    const [a, b] = s.members;
    const r = renameMember(s, a!.id, 'タロ');
    expect(r.members[0]!.name).toBe('タロ');
    expect(r.chronicle.at(-1)!.text).toContain('タロ');
    expect(s.members[0]!.name).toBe(a!.name);
    for (const bad of ['', '  ', a!.name, b!.name]) expect(renameMember(s, a!.id, bad)).toBe(s);
    expect(renameMember(s, 9999, 'タロ')).toBe(s);
  });

  it('部族の名前は歴代の部族に残るが、共有文には入らない', () => {
    const s = renameTribe({ ...newGame(1), status: 'lost' }, '朝日の民');
    expect(s.tribeName).toBe('朝日の民');
    expect(getRunsView([toRunRecord(s, 1)]).runs[0]!.title).toBe('朝日の民: 0週で絶滅');
    expect(buildShareText(s)).not.toContain('朝日');
    expect(renameTribe(s, '').tribeName).toBeUndefined();
    expect(renameTribe(s, '朝日の民')).toBe(s);
  });
});
