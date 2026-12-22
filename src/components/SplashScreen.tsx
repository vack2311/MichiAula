import { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { KittenAvatar } from './KittenAvatar';
import { PawPrint } from './KittenDecorations';

interface SplashScreenProps {
  classroomName: string;
  teacherLabel?: string;
  motto?: string;
  onFinish: () => void;
}

const LOADING_MESSAGES = [
  'Preparando la mochila de MichiAula…',
  'Ordenando la lista del día…',
  'Acomodando crayones y cuentos…',
  'Listo para empezar la clase…',
];

export function SplashScreen({
  classroomName,
  teacherLabel,
  motto,
  onFinish,
}: SplashScreenProps) {
  const [progress, setProgress] = useState(10);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2400;

    const tick = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(10 + (elapsed / duration) * 90));
      setProgress(pct);
      setMsgIndex(
        Math.min(
          LOADING_MESSAGES.length - 1,
          Math.floor((elapsed / duration) * LOADING_MESSAGES.length)
        )
      );
      if (elapsed >= duration) {
        window.clearInterval(tick);
        onFinish();
      }
    }, 60);

    return () => window.clearInterval(tick);
  }, [onFinish]);

  return (
    <div
      className="paw-canvas-bg absolute inset-0 z-[70] flex flex-col items-center justify-between overflow-hidden px-6 py-9 text-center"
      role="status"
      aria-label="Cargando MichiAula"
    >
      {/* Ambient floating paw prints */}
      <PawPrint className="animate-paw-float pointer-events-none absolute left-7 top-16 h-6 w-6 -rotate-12 text-[var(--accent)]/25" />
      <PawPrint className="animate-paw-float pointer-events-none absolute right-8 top-24 h-5 w-5 rotate-12 text-[var(--accent)]/25" />
      <PawPrint className="animate-paw-float pointer-events-none absolute bottom-28 left-9 h-7 w-7 rotate-[18deg] text-[var(--accent)]/20" />
      <PawPrint className="animate-paw-float pointer-events-none absolute bottom-36 right-7 h-6 w-6 -rotate-[15deg] text-[var(--accent)]/20" />

      {/* Top tiny kitten companions */}
      <div className="relative z-10 flex items-center justify-center gap-4 pt-2">
        <div className="animate-kitten-bob" style={{ animationDelay: '0ms' }}>
          <KittenAvatar avatar="white" alt="Gatito blanco" size="sm" className="shadow-sm" />
        </div>
        <div className="animate-kitten-bob" style={{ animationDelay: '260ms' }}>
          <KittenAvatar avatar="calico" alt="Gatito calicó" size="sm" className="shadow-sm" />
        </div>
        <div className="animate-kitten-bob" style={{ animationDelay: '480ms' }}>
          <KittenAvatar avatar="black" alt="Gatito negro" size="sm" className="shadow-sm" />
        </div>
      </div>

      {/* Center crafted MichiAula logo card */}
      <div className="relative z-10 flex w-full max-w-[310px] flex-col items-center">
        <div
          className="w-full overflow-hidden rounded-[2rem] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 pb-5 pt-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <BrandLogo variant="stacked" />

          <p className="mt-2.5 text-xs font-medium text-[var(--text-secondary)]">
            {teacherLabel ? `${teacherLabel} · ${classroomName}` : `${classroomName} · Cuaderno de preescolar`}
          </p>
          {motto && (
            <p className="mt-1 text-[11px] italic text-[var(--text-muted)]">“{motto}”</p>
          )}

          {/* Animated walking paw dots */}
          <div className="mt-4 flex items-center justify-center gap-2.5 text-[var(--accent)]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="animate-paw-walk inline-flex"
                style={{ animationDelay: `${i * 180}ms` }}
              >
                <PawPrint className="h-4 w-4" />
              </span>
            ))}
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${progress}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
            {LOADING_MESSAGES[msgIndex]}
          </p>
        </div>
      </div>

      {/* Bottom enter action */}
      <div className="relative z-10 w-full max-w-[260px]">
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:bg-[var(--bg-subtle)]"
        >
          <PawPrint className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Entrar ahora</span>
        </button>
      </div>
    </div>
  );
}
