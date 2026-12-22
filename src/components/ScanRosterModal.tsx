import { useRef, useState } from 'react';
import { Camera, Check, ImagePlus, Loader2, Trash2, AlertCircle } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { KittenAvatar } from './KittenAvatar';
import { pickKittenAvatar } from '../lib/kittens';

interface ParsedStudentItem {
  id: string;
  name: string;
  note: string;
  selected: boolean;
}

interface ScanRosterModalProps {
  open: boolean;
  onClose: () => void;
  defaultGroup: string;
  onImport: (
    items: Array<{ name: string; note: string }>,
    mode: 'append' | 'replace',
    groupName: string
  ) => void;
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la foto seleccionada.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => {
        // Fallback: send raw base64 if browser cannot decode format (e.g., HEIC in some desktops)
        resolve({
          base64: dataUrl,
          mimeType: file.type || 'image/jpeg',
        });
      };
      img.onload = () => {
        const maxDim = 1800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ base64: dataUrl, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        resolve({ base64: compressed, mimeType: 'image/jpeg' });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ScanRosterModal({
  open,
  onClose,
  defaultGroup,
  onImport,
}: ScanRosterModalProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedTitle, setDetectedTitle] = useState('');
  const [groupName, setGroupName] = useState(defaultGroup);
  const [items, setItems] = useState<ParsedStudentItem[]>([]);
  const [mode, setMode] = useState<'append' | 'replace'>('append');

  const resetState = () => {
    setPreviewUrl(null);
    setLoading(false);
    setError(null);
    setDetectedTitle('');
    setItems([]);
    setGroupName(defaultGroup);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setItems([]);
    setDetectedTitle('');
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setLoading(true);

    try {
      const { base64, mimeType } = await compressImageToBase64(file);
      const response = await fetch('/api/transcribe-roster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });

      const data = (await response.json()) as {
        error?: string;
        detectedTitle?: string;
        students?: Array<{ name: string; note?: string }>;
      };

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo transcribir la imagen.');
      }

      const list = Array.isArray(data.students) ? data.students : [];
      if (list.length === 0) {
        setError('No se detectaron nombres claros en la foto. Intenta tomarla con mejor luz y de frente.');
        return;
      }

      if (data.detectedTitle) {
        setDetectedTitle(data.detectedTitle);
        setGroupName(data.detectedTitle);
      }

      setItems(
        list.map((s, idx) => ({
          id: `scan_${idx}_${Date.now()}`,
          name: s.name,
          note: s.note || '',
          selected: true,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al leer la foto.');
    } finally {
      setLoading(false);
    }
  };

  const selectedCount = items.filter((i) => i.selected && i.name.trim().length > 0).length;

  const handleConfirm = () => {
    const valid = items
      .filter((i) => i.selected && i.name.trim().length > 0)
      .map((i) => ({ name: i.name.trim(), note: i.note.trim() }));
    if (valid.length === 0) return;
    onImport(valid, mode, groupName.trim() || defaultGroup);
    handleClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title="Escanear lista desde foto"
      subtitle="Toma una foto a tu hoja y los nombres pasarán a la lista"
      fullScreenMobile={items.length > 0}
    >
      <div className="space-y-4">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            void processFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void processFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => cameraInputRef.current?.click()}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <Camera className="h-4 w-4 shrink-0" />
            <span>Tomar foto</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => galleryInputRef.current?.click()}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-60"
          >
            <ImagePlus className="h-4 w-4 shrink-0" />
            <span>Subir imagen</span>
          </button>
        </div>

        {previewUrl && (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            <img
              src={previewUrl}
              alt="Vista previa de la lista fotografiada"
              referrerPolicy="no-referrer"
              className="max-h-48 w-full object-contain"
            />
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-6 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Transcribiendo nombres de la lista…
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Esto tarda solo unos segundos.
            </p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--absent-solid)]/30 bg-[var(--absent-bg)] p-3.5 text-sm text-[var(--absent-fg)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {items.length > 0 && (
          <div className="space-y-4 animate-fade-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>
                <strong className="tabular-nums text-[var(--text-primary)]">{selectedCount}</strong> de{' '}
                <span className="tabular-nums">{items.length}</span> nombres listos para guardar
              </span>
              {detectedTitle && <span>Detectado: {detectedTitle}</span>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Grupo / Sala</span>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                />
              </label>

              <div className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Cómo guardar</span>
                <div className="flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => setMode('append')}
                    className={`min-h-[34px] flex-1 rounded-lg px-2 text-xs font-medium transition-colors ${
                      mode === 'append'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Agregar a lista
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('replace')}
                    className={`min-h-[34px] flex-1 rounded-lg px-2 text-xs font-medium transition-colors ${
                      mode === 'replace'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Reemplazar lista
                  </button>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {items.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2.5 p-2.5">
                  <button
                    type="button"
                    aria-label={item.selected ? 'Deseleccionar estudiante' : 'Seleccionar estudiante'}
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((row) =>
                          row.id === item.id ? { ...row, selected: !row.selected } : row
                        )
                      )
                    }
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      item.selected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-strong)] bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </button>

                  <KittenAvatar avatar={pickKittenAvatar(idx)} alt="" size="xs" />

                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((row) =>
                            row.id === item.id ? { ...row, name: e.target.value } : row
                          )
                        )
                      }
                      aria-label="Nombre del estudiante"
                      className="w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--border-hairline)] focus:bg-[var(--bg-canvas)]"
                    />
                    <input
                      type="text"
                      value={item.note}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((row) =>
                            row.id === item.id ? { ...row, note: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Comentario opcional (alergia, observación…)"
                      aria-label="Comentario del estudiante"
                      className="w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-xs text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-hairline)] focus:bg-[var(--bg-canvas)]"
                    />
                  </div>

                  <button
                    type="button"
                    aria-label="Quitar de esta importación"
                    onClick={() => setItems((prev) => prev.filter((row) => row.id !== item.id))}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--absent-fg)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={handleConfirm}
              className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              Guardar {selectedCount} {selectedCount === 1 ? 'estudiante' : 'estudiantes'}
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
