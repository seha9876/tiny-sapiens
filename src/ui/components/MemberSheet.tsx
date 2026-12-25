import { getMemberDetail } from '../../core';
import { COMMANDS as commands } from '../../data/commands';
import { DreamLine } from './DreamLine';
import { MemberSprite } from './MemberSprite';
import { Sprite } from '../art/Sprite';
import { BottomSheet } from './BottomSheet';
import { NameEdit } from './NameEdit';
import { doRenameMember, game, memberSheet } from '../store';
import { BALANCE } from '../../data/balance';

/** 相手の名前。押すとその人の MemberSheet に移る */
function Relatives({ label, list }: { label: string; list: { id: number; name: string }[] }) {
  if (list.length === 0) return null;
  return (
    <li>
      <span>{label}</span>
      {list.map((r) => (
        <button type="button" class="rel-link" key={r.id} onClick={() => (memberSheet.value = r.id)}>
          {r.name}
        </button>
      ))}
    </li>
  );
}

const STAGE_LABELS = { child: '子ども', adult: '大人', elder: '老人' } as const;

/** メンバーの詳細。ネームドは仕事ごとの腕前と戦績も出す */
export function MemberSheet() {
  const s = game.value;
  const id = memberSheet.value;
  if (!s || id === null) return null;
  const d = getMemberDetail(s, id);
  const close = () => (memberSheet.value = null);
  if (!d) {
    close();
    return null;
  }
  const jobName = d.job ? (commands.find((c) => c.id === d.job)?.name ?? '') : '';

  return (
    <BottomSheet
      title={d.name}
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      {d.epithet ? (
        <p class="epithet">
          <b>「{d.epithet.name}」</b>
          <small>{d.epithet.reason}</small>
        </p>
      ) : null}
      <div class="member-head">
        <MemberSprite id={d.id} size={72} title={d.name} />
        <div class="member-facts">
          {d.named ? (
            <span class="named-tag">
              <Sprite id="icon.named" size={18} /> ネームド
            </span>
          ) : null}
          <span>
            {STAGE_LABELS[d.stage]}（{d.years}歳）
          </span>
          <span>
            体力 <b>{d.health}</b>
            {d.injured ? <b class="member-injured"> ・ケガをしている</b> : null}
          </span>
          {d.named ? <span>今の仕事: <b>{jobName}</b></span> : null}
          {d.trait ? <span>性格: <b>{d.trait.name}</b></span> : null}
          {d.talent ? <span>才能: <b>{d.talent.name}</b>（{d.talent.effect}）</span> : null}
          {d.griefWeeks > 0 ? <b class="member-injured">深い悲しみ（あと {d.griefWeeks} 週）</b> : null}
        </div>
      </div>
      {s.status === 'playing' ? <NameEdit key={id} value={d.name} max={BALANCE.names.memberMax} label="名前を変える" onSave={(n) => doRenameMember(id, n)} /> : null}
      {d.trait ? <p class="sheet-note">{d.trait.description}</p> : null}
      <DreamLine s={s} id={id} full />

      {d.partner || d.parents.length > 0 || d.children.length > 0 || d.heir ? (
        <>
          <h3 class="member-h">きずな</h3>
          <ul class="rel-list">
            {d.partner ? <Relatives label="相棒" list={[d.partner]} /> : null}
            <Relatives label="親" list={d.parents} />
            <Relatives label="子" list={d.children} />
            {d.heir ? (
              <li>
                <span>受け継ぐ腕前</span>
                <b>{d.heir.label} Lv{d.heir.level}</b>
              </li>
            ) : null}
          </ul>
        </>
      ) : null}

      {d.named ? (
        <>
          <h3 class="member-h">うでまえ</h3>
          <ul class="skill-list">
            {d.skills.map((k) => (
              <li class="skill-row" key={k.work}>
                <Sprite id={`icon.cmd.${k.work}`} size={28} />
                <div class="skill-main">
                  <div class="skill-top">
                    <span>
                      {k.label}
                      {k.specialty ? <em class="skill-special">得意</em> : null}
                    </span>
                    <b>Lv{k.level}</b>
                  </div>
                  <div class="skill-bar" role="progressbar" aria-valuenow={Math.round(k.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div class="skill-bar-fill" style={{ width: `${Math.round(k.progress * 100)}%` }} />
                  </div>
                  <small>
                    {k.nextExp === null ? 'いちばん上のレベル' : `次のレベルまで あと ${k.nextExp - k.exp}`}
                  </small>
                </div>
              </li>
            ))}
          </ul>

          <h3 class="member-h">せんせき</h3>
          <p class="member-record">はたらいた週: <b>{d.weeksWorked}</b></p>
          {d.kills.length > 0 ? (
            <ul class="kill-list">
              {d.kills.map((k) => (
                <li key={k.animal.id}>
                  <Sprite id={`animal.${k.animal.id}`} size={36} title={k.animal.name} />
                  <span>{k.animal.name}</span>
                  <b>×{k.count}</b>
                </li>
              ))}
            </ul>
          ) : (
            <p class="member-record">まだ獲物をしとめていない。</p>
          )}
        </>
      ) : (
        <p class="sheet-note">まだ名前だけの仲間。人数がふえると、頭角をあらわす者が出てくる。</p>
      )}
    </BottomSheet>
  );
}
