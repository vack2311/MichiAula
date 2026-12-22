import { MICHIAULA_LOGO } from '../lib/kittens';
import { PawPrint } from './KittenDecorations';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Crafted MichiAula brand lockup combining the hand-illustrated backpack-kitten
 * emblem with the two-tone rounded display wordmark and delicate swoosh accent.
 */
export function BrandLogo({ variant = 'horizontal', size = 'md' }: BrandLogoProps) {
  if (variant === 'stacked') {
    return (
      <div className="flex flex-col items-center text-center">
        <div
          className="animate-kitten-bob mb-2.5 h-36 w-36 overflow-hidden rounded-[2.25rem] border border-[var(--border-hairline)] shadow-sm"
          style={{ backgroundColor: '#FAF6F0' }}
        >
          <img
            src={MICHIAULA_LOGO}
            alt="Logo de MichiAula: gatito ilustrado con mochilita escolar"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="relative inline-flex flex-col items-center">
          <div className="font-logo flex items-baseline text-[2.15rem] font-bold leading-none tracking-[-0.02em]">
            <span className="text-[var(--text-primary)]">Michi</span>
            <span className="text-[var(--accent)]">Aula</span>
          </div>

          {/* Subtle playful underline swoosh with tiny paw */}
          <div className="mt-1 flex items-center gap-1.5" aria-hidden="true">
            <svg viewBox="0 0 110 10" className="h-2.5 w-24 text-[var(--accent)]/60">
              <path
                d="M2 7 Q55 1 108 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
            <PawPrint className="h-3.5 w-3.5 -rotate-12 text-[var(--accent)]" />
          </div>
        </div>
      </div>
    );
  }

  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-xl' : 'h-9 w-9 rounded-xl';
  const textSize = size === 'sm' ? 'text-[1.22rem]' : 'text-[1.35rem]';

  return (
    <div className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
      <div
        className={`${iconBox} overflow-hidden border border-[var(--border-hairline)] shadow-xs`}
        style={{ backgroundColor: '#FAF6F0' }}
      >
        <img
          src={MICHIAULA_LOGO}
          alt="MichiAula"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col items-start leading-none">
        <span className={`font-logo flex items-baseline font-bold tracking-[-0.02em] ${textSize}`}>
          <span className="text-[var(--text-primary)]">Michi</span>
          <span className="text-[var(--accent)]">Aula</span>
        </span>
        <span className="mt-[1px] h-[2px] w-full rounded-full bg-[var(--accent)]/35" aria-hidden="true" />
      </div>
    </div>
  );
}
