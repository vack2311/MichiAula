import { ThemeMode } from '../types';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  onChange: (theme: ThemeMode) => void;
  compact?: boolean;
}

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  swatch: string;
  ring: string;
}> = [
  { id: 'white', label: 'Blanco', swatch: '#FAF8F5', ring: '#C9C0B5' },
  { id: 'pink', label: 'Rosado', swatch: '#F2DCE3', ring: '#C792A3' },
  { id: 'dark', label: 'Negro', swatch: '#1C1C20', ring: '#4D4D58' },
];

export function ThemeSwitcher({ theme, onChange, compact = false }: ThemeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Tema visual"
      className={`inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 ${
        compact ? '' : 'w-full'
      }`}
    >
      {THEME_OPTIONS.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium transition-all ${
              compact ? 'min-h-[34px] px-2.5' : 'min-h-[44px] flex-1 px-3'
            } ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full border"
              style={{ backgroundColor: opt.swatch, borderColor: opt.ring }}
              aria-hidden="true"
            />
            {!compact ? <span>{opt.label}</span> : <span className="hidden sm:inline">{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
