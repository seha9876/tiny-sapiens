import type { ComponentChildren } from 'preact';

interface Props {
  title: string;
  onClose?: () => void;
  children: ComponentChildren;
  footer?: ComponentChildren;
}

/** 下から出るシート。背景タップで onClose（あれば）を呼ぶ */
export function BottomSheet({ title, onClose, children, footer }: Props) {
  return (
    <div class="sheet-root">
      <div class="sheet-backdrop" onClick={onClose} />
      <section class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <h2 class="sheet-title">{title}</h2>
        <div class="sheet-body">{children}</div>
        {footer ? <div class="sheet-footer">{footer}</div> : null}
      </section>
    </div>
  );
}
