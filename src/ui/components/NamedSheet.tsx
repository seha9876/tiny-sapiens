import { getNamedRows } from '../../core';
import { DreamLine } from './DreamLine';
import { MemberSprite } from './MemberSprite';
import { BottomSheet } from './BottomSheet';
import { NamedJobChips } from './NamedJobChips';
import { game, memberSheet, namedSheetOpen } from '../store';

/** ネームドの仕事をまとめて決めるシート。AssignPanel の画面を長くしないために分けている */
export function NamedSheet() {
  const s = game.value;
  if (!s || !namedSheetOpen.value) return null;
  const rows = getNamedRows(s);
  const close = () => (namedSheetOpen.value = false);

  return (
    <BottomSheet
      title="ネームドの仕事"
      onClose={close}
      footer={
        <button type="button" class="btn btn-primary btn-wide" onClick={close}>
          きめた
        </button>
      }
    >
      <p class="sheet-note">
        仕事は毎週そのまま続く。<span class="job-chip-star-inline">★</span>は得意な仕事。
      </p>
      {rows.length === 0 ? (
        <p class="sheet-note">まだネームドはいない。</p>
      ) : (
        <ul class="named-list">
          {rows.map((r) => (
            <li class="named-row" key={r.id}>
              <button type="button" class="named-who" onClick={() => (memberSheet.value = r.id)} aria-label={`${r.name}の詳細`}>
                <MemberSprite id={r.id} size={32} />
                <span class="named-name">{r.name}</span>
                {r.traitName ? <small class="named-trait">{r.traitName}</small> : null}
                {r.forcedRest ? <small class="named-forced">{r.injured ? 'ケガで今週は休み' : '子どもなので休み'}</small> : null}
                <small class="named-more">くわしく ›</small>
              </button>
              <NamedJobChips r={r} />
              <DreamLine s={s} id={r.id} />
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
