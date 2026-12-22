import { KittenAvatarId } from '../types';
import { KittenAvatar } from './KittenAvatar';

export function PawPrint({
  className = 'h-4 w-4',
  color = 'currentColor',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill={color}
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="16" cy="21" rx="6.5" ry="5.5" />
      <circle cx="8" cy="13.5" r="3" />
      <circle cx="13.2" cy="8.5" r="2.8" />
      <circle cx="19.2" cy="8.5" r="2.8" />
      <circle cx="24.2" cy="13.5" r="3" />
    </svg>
  );
}

export function PawDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-1 text-[var(--accent)]/60" aria-hidden="true">
      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
      <PawPrint className="h-3.5 w-3.5 -rotate-12" />
      {label ? (
        <span className="text-[11px] font-medium text-[var(--text-muted)]">{label}</span>
      ) : (
        <PawPrint className="h-3 w-3 rotate-12 opacity-75" />
      )}
      <PawPrint className="h-3.5 w-3.5 rotate-12" />
      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
    </div>
  );
}

/**
 * Cute peeking kitten medallion perched neatly beside a section header.
 */
export function PeekingKittenRow({
  avatars = ['white', 'calico', 'ginger'],
  caption,
}: {
  avatars?: KittenAvatarId[];
  caption?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <div className="flex items-center -space-x-2">
        {avatars.map((id, idx) => (
          <KittenAvatar
            key={`${id}-${idx}`}
            avatar={id}
            alt=""
            size="xs"
            className="ring-2 ring-[var(--bg-canvas)]"
          />
        ))}
        {caption && (
          <span className="pl-3.5 text-xs font-medium text-[var(--text-secondary)]">
            {caption}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 text-[var(--accent)]/65" aria-hidden="true">
        <PawPrint className="h-3.5 w-3.5 -rotate-12" />
        <PawPrint className="h-3 w-3 rotate-12" />
      </div>
    </div>
  );
}

/**
 * Decorative cat-ear header ornament for cards and the calendar banner.
 */
export function KittenEarCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 34"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M8 34 L16 6 L34 26 Z"
        fill="var(--accent-soft)"
        stroke="var(--border-strong)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M15 27 L18 14 L27 24 Z" fill="var(--accent)" opacity="0.35" />
      <path
        d="M46 26 L64 6 L72 34 Z"
        fill="var(--accent-soft)"
        stroke="var(--border-strong)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M53 24 L62 14 L65 27 Z" fill="var(--accent)" opacity="0.35" />
    </svg>
  );
}
