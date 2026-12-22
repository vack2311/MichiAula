import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
  fullScreenMobile?: boolean;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'sm:max-w-lg',
  fullScreenMobile = false,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] @2xl:items-center @2xl:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-sheet-up flex w-full flex-col bg-[var(--bg-surface)] text-[var(--text-primary)] ${
          fullScreenMobile
            ? 'h-[94%] rounded-t-3xl @2xl:h-[90%] @2xl:rounded-3xl'
            : 'max-h-[88%] rounded-t-3xl @2xl:rounded-3xl'
        } ${maxWidthClass} border border-[var(--border-hairline)]`}
        style={{ boxShadow: 'var(--shadow-sheet)' }}
      >
        <div className="shrink-0 pt-2.5 @2xl:hidden" aria-hidden="true">
          <div className="mx-auto h-1 w-10 rounded-full bg-[var(--border-strong)]" />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold leading-snug text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="truncate text-xs text-[var(--text-secondary)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 pb-safe">{children}</div>
      </div>
    </div>
  );
}
