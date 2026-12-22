import { useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';
import { BottomSheet } from './BottomSheet';

interface PWAInstallButtonProps {
  variant?: 'card' | 'compact';
}

export function PWAInstallButton({ variant = 'card' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'iphone' | 'android'>(isIOS ? 'iphone' : 'android');

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setGuideTab(isIOS ? 'iphone' : 'android');
      setShowGuide(true);
    }
  };

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Instalar</span>
        </button>
        <InstallGuideSheet
          open={showGuide}
          onClose={() => setShowGuide(false)}
          tab={guideTab}
          onChangeTab={setGuideTab}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95 active:scale-[0.99]"
      >
        <Download className="h-4 w-4" />
        <span>Instalar MichiAula en iPhone o Android</span>
      </button>
      <InstallGuideSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        tab={guideTab}
        onChangeTab={setGuideTab}
      />
    </>
  );
}

function InstallGuideSheet({
  open,
  onClose,
  tab,
  onChangeTab,
}: {
  open: boolean;
  onClose: () => void;
  tab: 'iphone' | 'android';
  onChangeTab: (tab: 'iphone' | 'android') => void;
}) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Instalar MichiAula"
      subtitle="Funciona como app en pantalla completa en iPhone y Android"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => onChangeTab('iphone')}
            className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
              tab === 'iphone'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            iPhone (Safari)
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('android')}
            className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
              tab === 'android'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Android (Chrome)
          </button>
        </div>

        {tab === 'iphone' ? (
          <ol className="space-y-3 text-sm text-[var(--text-primary)]">
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <Share className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">1. Toca el botón Compartir</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  En la barra inferior de Safari (cuadrado con flecha hacia arriba).
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <PlusSquare className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">2. Elige «Agregar a inicio»</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Desliza en el menú y toca «Agregar a la pantalla de inicio».
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <Download className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">3. Confirma con «Agregar»</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Verás el ícono del gatito en tu iPhone y abrirá en pantalla completa.
                </p>
              </div>
            </li>
          </ol>
        ) : (
          <ol className="space-y-3 text-sm text-[var(--text-primary)]">
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <MoreVertical className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">1. Abre el menú de Chrome</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Toca los tres puntos (⋮) en la esquina superior derecha.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">2. Toca «Instalar aplicación»</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  En algunos Android aparece como «Agregar a la pantalla principal».
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
              <Download className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="font-semibold">3. Confirma «Instalar»</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Se instalará como app nativa en tu cajón de apps e inicio, sin conexión.
                </p>
              </div>
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
        >
          Entendido
        </button>
      </div>
    </BottomSheet>
  );
}
