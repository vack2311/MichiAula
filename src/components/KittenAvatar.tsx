import { useState } from 'react';
import {
  EXTRA_OPTIONS,
  GLASSES_OPTIONS,
  HAT_OPTIONS,
  KITTEN_MAP,
} from '../lib/kittens';
import {
  KittenAccessories,
  KittenAvatarId,
  KittenExtraId,
  KittenGlassesId,
  KittenHatId,
} from '../types';

interface KittenAvatarProps {
  avatar: KittenAvatarId;
  alt: string;
  accessories?: KittenAccessories;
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

function AccessoryOverlay({ accessories }: { accessories: KittenAccessories }) {
  const { glasses = 'none', hat = 'none', extra = 'none' } = accessories;
  if (glasses === 'none' && hat === 'none' && extra === 'none') return null;

  return (
    <svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* ---- NECK / EXTRA ---- */}
      {extra === 'scarf' && (
        <g>
          <path
            d="M22 77 Q50 90 78 77 L78 88 Q50 100 22 88 Z"
            fill="#C9647A"
            stroke="#5A2835"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M27 83 Q50 93 73 83" fill="none" stroke="#F8DCE2" strokeWidth="2" strokeDasharray="4 3" />
          <path
            d="M58 83 L69 83 L73 99 L61 97 Z"
            fill="#B85369"
            stroke="#5A2835"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {extra === 'bowtie' && (
        <g transform="translate(50 85)">
          <path d="M0 0 L-16 -7 L-14 7 Z" fill="#C9647A" stroke="#4B222C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 0 L16 -7 L14 7 Z" fill="#C9647A" stroke="#4B222C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="4.5" fill="#F29CB0" stroke="#4B222C" strokeWidth="2" />
        </g>
      )}

      {extra === 'bow' && (
        <g transform="translate(72 28) rotate(18)">
          <path d="M0 0 L-12 -7 L-10 7 Z" fill="#F28FA8" stroke="#5A2A37" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 0 L12 -7 L10 7 Z" fill="#F28FA8" stroke="#5A2A37" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="4" fill="#FFD1DC" stroke="#5A2A37" strokeWidth="1.8" />
        </g>
      )}

      {extra === 'flower' && (
        <g transform="translate(26 28)">
          <circle cx="0" cy="-7" r="5" fill="#F6B2C3" stroke="#6B3A48" strokeWidth="1.5" />
          <circle cx="6.5" cy="-2" r="5" fill="#F6B2C3" stroke="#6B3A48" strokeWidth="1.5" />
          <circle cx="4" cy="5.5" r="5" fill="#F6B2C3" stroke="#6B3A48" strokeWidth="1.5" />
          <circle cx="-4" cy="5.5" r="5" fill="#F6B2C3" stroke="#6B3A48" strokeWidth="1.5" />
          <circle cx="-6.5" cy="-2" r="5" fill="#F6B2C3" stroke="#6B3A48" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4.5" fill="#F8D26A" stroke="#6B3A48" strokeWidth="1.5" />
        </g>
      )}

      {/* ---- GLASSES ---- */}
      {glasses === 'round' && (
        <g fill="rgba(255,255,255,0.22)" stroke="#3B2E2B" strokeWidth="3">
          <circle cx="37" cy="52" r="10.5" />
          <circle cx="63" cy="52" r="10.5" />
          <path d="M47.5 52 Q50 49 52.5 52" fill="none" />
          <path d="M26.5 50 L20 47" strokeLinecap="round" />
          <path d="M73.5 50 L80 47" strokeLinecap="round" />
        </g>
      )}

      {glasses === 'square' && (
        <g fill="rgba(255,255,255,0.2)" stroke="#4A323A" strokeWidth="3" strokeLinejoin="round">
          <rect x="26" y="43" width="21" height="16" rx="4" />
          <rect x="53" y="43" width="21" height="16" rx="4" />
          <path d="M47 49 L53 49" fill="none" />
          <path d="M26 48 L19 46" strokeLinecap="round" />
          <path d="M74 48 L81 46" strokeLinecap="round" />
        </g>
      )}

      {glasses === 'heart' && (
        <g stroke="#B84B68" strokeWidth="2.8" fill="rgba(255,180,200,0.42)" strokeLinejoin="round">
          <path d="M37 60 C27 52, 26 42, 33 42 C36 42, 37 45, 37 45 C37 45, 38 42, 41 42 C48 42, 47 52, 37 60 Z" />
          <path d="M63 60 C53 52, 52 42, 59 42 C62 42, 63 45, 63 45 C63 45, 64 42, 67 42 C74 42, 73 52, 63 60 Z" />
          <path d="M46 48 Q50 45 54 48" fill="none" />
        </g>
      )}

      {glasses === 'sun' && (
        <g>
          <path
            d="M24 44 L48 44 L46 57 Q36 62 27 56 Z"
            fill="#2B2427"
            stroke="#1A1517"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M52 44 L76 44 L73 56 Q64 62 54 57 Z"
            fill="#2B2427"
            stroke="#1A1517"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M47 47 L53 47" stroke="#1A1517" strokeWidth="3" />
          <path d="M29 47 L33 47 L29 52" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 47 L61 47 L57 52" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* ---- HATS ---- */}
      {hat === 'beanie' && (
        <g>
          <path
            d="M26 30 Q50 2 74 30 Z"
            fill="#D87E95"
            stroke="#592C38"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect
            x="24"
            y="24"
            width="52"
            height="10"
            rx="5"
            fill="#F3C5D1"
            stroke="#592C38"
            strokeWidth="2.2"
          />
          <circle cx="50" cy="9" r="6" fill="#FFF7F9" stroke="#592C38" strokeWidth="2.2" />
        </g>
      )}

      {hat === 'beret' && (
        <g transform="rotate(-8 50 22)">
          <ellipse cx="50" cy="21" rx="25" ry="11" fill="#8C5A68" stroke="#3E232B" strokeWidth="2.3" />
          <path d="M48 10 L51 5" stroke="#3E232B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {hat === 'straw' && (
        <g>
          <ellipse cx="50" cy="28" rx="34" ry="8" fill="#F2D492" stroke="#7A5A2B" strokeWidth="2.2" />
          <path
            d="M31 26 Q50 5 69 26 Z"
            fill="#F6DEAA"
            stroke="#7A5A2B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M32 23 Q50 27 68 23" fill="none" stroke="#C9647A" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {hat === 'cap' && (
        <g>
          <path
            d="M26 29 Q50 5 74 29 Z"
            fill="#5D82A8"
            stroke="#283C52"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M24 27 Q50 22 79 30 Q74 35 50 32 Q28 31 24 27 Z"
            fill="#486A8E"
            stroke="#283C52"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="11" r="3" fill="#F4EFE6" />
        </g>
      )}

      {hat === 'party' && (
        <g transform="rotate(6 50 20)">
          <path
            d="M35 28 L50 3 L65 28 Z"
            fill="#EC8CA4"
            stroke="#5C2A37"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="20" r="2.2" fill="#FFF3B8" />
          <circle cx="55" cy="17" r="2.2" fill="#BEE4F7" />
          <circle cx="50" cy="25" r="2" fill="#FFF3B8" />
          <circle cx="50" cy="4" r="4.5" fill="#F6CF65" stroke="#5C2A37" strokeWidth="1.8" />
        </g>
      )}

      {hat === 'crown' && (
        <g>
          <path
            d="M29 29 L31 11 L42 21 L50 7 L58 21 L69 11 L71 29 Z"
            fill="#F7CC5E"
            stroke="#7B5614"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="22" r="2.5" fill="#D95B7A" />
          <circle cx="38" cy="23" r="1.8" fill="#6BB8DF" />
          <circle cx="62" cy="23" r="1.8" fill="#6BB8DF" />
        </g>
      )}

      {hat === 'grad' && (
        <g>
          <rect x="34" y="21" width="32" height="9" rx="3" fill="#32313A" stroke="#18171C" strokeWidth="1.8" />
          <polygon
            points="50,6 82,17 50,26 18,17"
            fill="#3D3C47"
            stroke="#18171C"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M76 19 L78 33" stroke="#EAB84A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="78" cy="35" r="2.8" fill="#EAB84A" />
        </g>
      )}
    </svg>
  );
}

export function KittenAvatar({
  avatar,
  alt,
  accessories,
  size = 'md',
  className = '',
}: KittenAvatarProps) {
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
      {accessories && <AccessoryOverlay accessories={accessories} />}
    </div>
  );
}

interface KittenAccessoryCustomizerProps {
  avatar: KittenAvatarId;
  value: KittenAccessories;
  onChange: (next: KittenAccessories) => void;
}

/**
 * Interactive preview + chips to dress up any student's kitten with glasses, hats, and bows/flowers/scarves.
 */
export function KittenAccessoryCustomizer({
  avatar,
  value,
  onChange,
}: KittenAccessoryCustomizerProps) {
  const glasses: KittenGlassesId = value.glasses || 'none';
  const hat: KittenHatId = value.hat || 'none';
  const extra: KittenExtraId = value.extra || 'none';

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 p-3.5">
      <div className="flex items-center gap-3.5">
        <KittenAvatar
          avatar={avatar}
          alt="Vista previa del gatito"
          accessories={value}
          size="xl"
          className="ring-2 ring-[var(--bg-surface)] shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Personaliza su gatito
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Combina lentes, sombrerito o un accesorio tierno. Se verá así en toda la app.
          </p>
          {(glasses !== 'none' || hat !== 'none' || extra !== 'none') && (
            <button
              type="button"
              onClick={() => onChange({ glasses: 'none', hat: 'none', extra: 'none' })}
              className="mt-2 text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              Quitar accesorios
            </button>
          )}
        </div>
      </div>

      {/* Glasses */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-semibold text-[var(--text-secondary)]">
          Lentes
        </span>
        <div className="flex flex-wrap gap-1.5">
          {GLASSES_OPTIONS.map((opt) => {
            const active = glasses === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...value, glasses: opt.id })}
                className={`min-h-[32px] rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hats */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-semibold text-[var(--text-secondary)]">
          Sombrerito / Gorro
        </span>
        <div className="flex flex-wrap gap-1.5">
          {HAT_OPTIONS.map((opt) => {
            const active = hat === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...value, hat: opt.id })}
                className={`min-h-[32px] rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Extras */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-semibold text-[var(--text-secondary)]">
          Detalle extra
        </span>
        <div className="flex flex-wrap gap-1.5">
          {EXTRA_OPTIONS.map((opt) => {
            const active = extra === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...value, extra: opt.id })}
                className={`min-h-[32px] rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
