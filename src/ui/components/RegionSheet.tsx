import { useState } from 'preact/hooks';
import { getRegionInfo } from '../../core';
import { BALANCE } from '../../data/balance';
import { BottomSheet } from './BottomSheet';
import { ConfirmDialog } from './ConfirmDialog';
import { RegionCard } from './RegionCard';
import { doDiscardMigrationOptions, doMigrate, game, regionSheet } from '../store';

/** 今いる土地の情報と、移住先の候補を選ぶシート */
export function RegionSheet() {
  const s = game.value;
  const mode = regionSheet.value;
  const [confirmIndex, setConfirmIndex] = useState<number | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  if (!s || !mode) return null;
  const close = () => (regionSheet.value = null);
  const here = getRegionInfo(s.region.id, s.region.abundance);
  const options = s.migrationOptions.map((o) => getRegionInfo(o.id, o.abundance));
  const target = confirmIndex !== null ? options[confirmIndex] : undefined;

  return (
    <>
      <BottomSheet
        title={mode === 'choose' ? '移住先をえらぶ' : 'いまいる土地'}
        onClose={close}
        footer={
          <div class="region-footer">
            {mode === 'choose' ? (
              <button type="button" class="btn" onClick={() => setConfirmDiscard(true)}>
                見送って探し直す
              </button>
            ) : null}
            <button type="button" class="btn btn-wide" onClick={close}>
              {mode === 'choose' ? '今はここに残る' : 'とじる'}
            </button>
          </div>
        }
      >
        {mode === 'choose' ? (
          <>
            <p class="sheet-note">偵察で見つけた土地です。獲物と危険度を見くらべて選ぼう。</p>
            <ul class="region-list">
              {options.map((info, i) => (
                <li key={info.id}>
                  <RegionCard info={info}>
                    <button type="button" class="btn btn-primary btn-wide" onClick={() => setConfirmIndex(i)}>
                      {info.name}へ移住する
                    </button>
                  </RegionCard>
                </li>
              ))}
            </ul>
            <h3 class="region-sub">いまいる土地</h3>
            <RegionCard info={here} />
          </>
        ) : (
          <>
            <RegionCard info={here} />
            <p class="sheet-note region-scout">
              {s.migrationOptions.length > 0
                ? '移住先の候補が見つかっています。「移住」ボタンから選べます。'
                : `偵察 ${Math.floor(s.scoutProgress)}/${BALANCE.scout.threshold}：ためると移住先の候補が ${BALANCE.scout.options} つ見つかります。`}
            </p>
          </>
        )}
      </BottomSheet>
      {target ? (
        <ConfirmDialog
          message={`${target.name}へ移住しますか？ 次の週は移動で、採集と狩猟がほとんどできません。`}
          confirmLabel="移住する"
          onCancel={() => setConfirmIndex(null)}
          onConfirm={() => {
            const i = confirmIndex ?? 0;
            setConfirmIndex(null);
            doMigrate(i);
          }}
        />
      ) : null}
      {confirmDiscard ? (
        <ConfirmDialog
          message="候補の土地をすべて見送りますか？ 偵察は 0 からやり直しになります。"
          confirmLabel="見送る"
          onCancel={() => setConfirmDiscard(false)}
          onConfirm={() => {
            setConfirmDiscard(false);
            doDiscardMigrationOptions();
          }}
        />
      ) : null}
    </>
  );
}
