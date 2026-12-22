import { useMemo, useRef, useState } from 'react';
import { FileText, Plus, Trash2, Upload } from 'lucide-react';
import { PlanDocument } from '../types';
import { getPlanPdfBuffer } from '../lib/db';
import { formatShortTimestamp } from '../lib/dates';
import { BottomSheet } from './BottomSheet';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { KittenAvatar } from './KittenAvatar';
import { PeekingKittenRow } from './KittenDecorations';

interface PlansViewProps {
  plans: PlanDocument[];
  defaultYear: string;
  onUploadPlan: (meta: {
    title: string;
    yearLabel: string;
    period: string;
    notes: string;
    file: File;
  }) => Promise<void>;
  onDeletePlan: (planId: string) => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PlansView({
  plans,
  defaultYear,
  onUploadPlan,
  onDeletePlan,
}: PlansViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [yearFilter, setYearFilter] = useState('todos');

  const [title, setTitle] = useState('');
  const [yearLabel, setYearLabel] = useState(defaultYear || '2027');
  const [period, setPeriod] = useState('Anual');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [openPlan, setOpenPlan] = useState<PlanDocument | null>(null);
  const [openBuffer, setOpenBuffer] = useState<ArrayBuffer | null>(null);
  const [viewerError, setViewerError] = useState<string | null>(null);

  const years = useMemo(() => {
    const s = new Set<string>();
    plans.forEach((p) => {
      if (p.yearLabel) s.add(p.yearLabel);
    });
    return Array.from(s).sort((a, b) => b.localeCompare(a));
  }, [plans]);

  const filtered = useMemo(
    () => plans.filter((p) => yearFilter === 'todos' || p.yearLabel === yearFilter),
    [plans, yearFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Selecciona un archivo PDF para subir.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onUploadPlan({
        title: title.trim() || selectedFile.name.replace(/\.pdf$/i, ''),
        yearLabel: yearLabel.trim() || defaultYear,
        period: period.trim() || 'Anual',
        notes: notes.trim(),
        file: selectedFile,
      });
      setTitle('');
      setPeriod('Anual');
      setNotes('');
      setSelectedFile(null);
      setShowUpload(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el archivo PDF.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPlan = async (plan: PlanDocument) => {
    setOpenPlan(plan);
    setOpenBuffer(null);
    setViewerError(null);
    try {
      const buf = await getPlanPdfBuffer(plan.id);
      if (!buf) {
        setViewerError('Este PDF no se encontró en el dispositivo. Vuelve a subirlo.');
        return;
      }
      setOpenBuffer(buf);
    } catch {
      setViewerError('Error al leer el archivo PDF guardado.');
    }
  };

  return (
    <div className="space-y-5 animate-fade-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Guardados en tu dispositivo para consultar sin internet
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)] lg:text-3xl">
            Planificaciones PDF
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setYearLabel(defaultYear || '2027');
            setError(null);
            setShowUpload(true);
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-95"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Subir PDF</span>
        </button>
      </div>

      <PeekingKittenRow
        avatars={['grey', 'white']}
        caption="Tus PDFs guardados en el iPhone"
      />

      {years.length > 1 && (
        <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setYearFilter('todos')}
            className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
              yearFilter === 'todos'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Todos
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYearFilter(y)}
              className={`tabular-nums min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
                yearFilter === y
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center">
          <div className="mx-auto flex justify-center">
            <KittenAvatar avatar="grey" alt="Gatito con cuaderno de planificación" size="xl" />
          </div>
          <p className="font-display mt-3 text-lg font-semibold text-[var(--text-primary)]">
            Sube tu Planificación {defaultYear || '2027'}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Agrega tus archivos PDF de planificación anual, mensual o semanal. Al abrirlos verás el documento completo en pantalla.
          </p>
          <button
            type="button"
            onClick={() => {
              setYearLabel(defaultYear || '2027');
              setShowUpload(true);
            }}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)]"
          >
            <Upload className="h-4 w-4" />
            <span>Elegir archivo PDF</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          {filtered.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <button
                type="button"
                onClick={() => void handleOpenPlan(plan)}
                className="flex w-full items-start gap-3.5 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                    {plan.yearLabel}
                    <span aria-hidden="true"> · </span>
                    {plan.period}
                    <span aria-hidden="true"> · </span>
                    {formatBytes(plan.fileSize)}
                  </p>
                  <h3 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                    {plan.title}
                  </h3>
                  <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                    {plan.fileName}
                  </p>
                </div>
              </button>

              {plan.notes && (
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{plan.notes}</p>
              )}

              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                <span className="tabular-nums text-[11px] text-[var(--text-muted)]">
                  Subido el {formatShortTimestamp(plan.uploadedAt)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onDeletePlan(plan.id)}
                    aria-label={`Eliminar ${plan.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--absent-bg)] hover:text-[var(--absent-fg)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleOpenPlan(plan)}
                    className="min-h-[38px] whitespace-nowrap rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)]"
                  >
                    Abrir PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload PDF Sheet */}
      <BottomSheet
        open={showUpload}
        onClose={() => setShowUpload(false)}
        title="Subir planificación PDF"
        subtitle="Ej. Planificación 2027, guía semanal o unidades"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              setSelectedFile(file);
              if (file && !title.trim()) {
                setTitle(file.name.replace(/\.pdf$/i, ''));
              }
              setError(null);
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[84px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-4 text-center transition-colors hover:bg-[var(--bg-hover)]"
          >
            <Upload className="h-5 w-5 text-[var(--accent)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {selectedFile ? selectedFile.name : 'Seleccionar archivo PDF'}
            </span>
            <span className="tabular-nums text-xs text-[var(--text-secondary)]">
              {selectedFile ? formatBytes(selectedFile.size) : 'Se guarda en tu dispositivo para abrir sin conexión'}
            </span>
          </button>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Nombre de la planificación</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Planificación 2027"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Año</span>
              <input
                type="text"
                value={yearLabel}
                onChange={(e) => setYearLabel(e.target.value)}
                placeholder="2027"
                className="tabular-nums min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Período</span>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="Anual / Marzo / Semana 1"
                className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Notas breves (opcional)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Incluye objetivos de motricidad y canciones de bienvenida."
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </label>

          {error && <p className="text-xs font-medium text-[var(--absent-fg)]">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-60"
          >
            {saving ? 'Guardando PDF…' : 'Guardar planificación'}
          </button>
        </form>
      </BottomSheet>

      {/* Clean PDF Viewer Sheet */}
      <BottomSheet
        open={Boolean(openPlan)}
        onClose={() => {
          setOpenPlan(null);
          setOpenBuffer(null);
          setViewerError(null);
        }}
        title={openPlan?.title || 'Planificación'}
        subtitle={openPlan ? `${openPlan.yearLabel} · ${openPlan.period}` : ''}
        maxWidthClass="sm:max-w-4xl"
        fullScreenMobile
      >
        <div className="h-full min-h-[60vh]">
          {viewerError ? (
            <div className="rounded-2xl bg-[var(--absent-bg)] p-4 text-sm text-[var(--absent-fg)]">
              {viewerError}
            </div>
          ) : openBuffer && openPlan ? (
            <PdfCanvasViewer buffer={openBuffer} fileName={openPlan.fileName} />
          ) : (
            <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
              Abriendo documento…
            </p>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
