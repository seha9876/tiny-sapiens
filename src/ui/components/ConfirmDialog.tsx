interface Props {
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ message, confirmLabel, cancelLabel = 'やめる', onConfirm, onCancel }: Props) {
  return (
    <div class="dialog-root">
      <div class="sheet-backdrop" onClick={onCancel} />
      <div class="dialog" role="alertdialog" aria-modal="true">
        <p class="dialog-message">{message}</p>
        <div class="dialog-actions">
          <button type="button" class="btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" class="btn btn-primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
