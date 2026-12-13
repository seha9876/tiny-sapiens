import { BottomSheet } from './BottomSheet';
import { closeResult, pendingLog } from '../store';

export function ResultSheet() {
  const log = pendingLog.value;
  if (log.length === 0) return null;
  return (
    <BottomSheet
      title="今週のできごと"
      footer={
        <button type="button" class="btn btn-primary btn-wide" onClick={closeResult}>
          つづける
        </button>
      }
    >
      <ul class="log-list">
        {log.map((e, i) => (
          <li key={i} class={`log log-${e.tone}`}>
            {e.text}
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
