import { BottomSheet } from './BottomSheet';
import { ChronicleList } from './ChronicleList';
import { chronicleSheetOpen, game } from '../store';

/** 年代記。StatusBar のボタンから開く */
export function ChronicleSheet() {
  const s = game.value;
  if (!s || !chronicleSheetOpen.value) return null;
  const close = () => (chronicleSheetOpen.value = false);
  return (
    <BottomSheet
      title="年代記"
      onClose={close}
      footer={
        <button type="button" class="btn btn-wide" onClick={close}>
          とじる
        </button>
      }
    >
      <ChronicleList state={s} />
    </BottomSheet>
  );
}
