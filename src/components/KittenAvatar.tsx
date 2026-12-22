import { useState } from 'react';
import { KITTEN_MAP } from '../lib/kittens';
import { KittenAvatarId } from '../types';

interface KittenAvatarProps {
  avatar: KittenAvatarId;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<KittenAvatarProps['size']>, string> = {
  xs: 'h-8 w-8 rounded-lg',
  sm: 'h-10 w-10 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-16 w-16 rounded-2xl',
  xl: 'h-24 w-24 rounded-3xl',
};

export function KittenAvatar({ avatar, alt, size = 'md', className = '' }: KittenAvatarProps) {
  const [failed, setFailed] = useState(false);
  const meta = KITTEN_MAP[avatar] || KITTEN_MAP.calico;

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-[var(--border-hairline)] ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: meta.bgTint }}
    >
      {failed ? (
        <svg viewBox="0 0 64 64" className="h-full w-full p-1.5" aria-hidden="true">
          <path d="M16 26 L14 10 L27 20 Z" fill="#E8C2CC" stroke="#5A454D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M48 26 L50 10 L37 20 Z" fill="#E8C2CC" stroke="#5A454D" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="18" fill="#FFFDFB" stroke="#5A454D" strokeWidth="2.5" />
          <circle cx="25" cy="34" r="2.5" fill="#332329" />
          <circle cx="39" cy="34" r="2.5" fill="#332329" />
          <path d="M29 40 L35 40 L32 43 Z" fill="#C97E92" />
        </svg>
      ) : (
        <img
          src={meta.src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
