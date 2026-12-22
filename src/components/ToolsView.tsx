import { useRef, useState } from 'react';
import {
  Archive,
  Clock,
  Download,
  Plus,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ClassroomData,
  MultiYearStore,
  ScheduleBlock,
  Student,
  TeacherNote,
  ThemeMode,
} from '../types';
import { downloadTextFile, formatTeacherDisplayName, getSortedYears } from '../lib/storage';
import { formatShortTimestamp } from '../lib/dates';
import { KittenAvatar } from './KittenAvatar';
import { ThemeSwitcher } from './ThemeSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface ToolsViewProps {
  store: MultiYearStore;
  data: ClassroomData;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  previewMode?: 'iphone' | 'android' | 'full';
  onChangePreviewMode?: (mode: 'iphone' | 'android' | 'full') => void;
  onSwitchYear: (year: string) => void;
  onAddYear: (year: string) => void;
  onUpdateClassroomMeta: (patch: {
    classroomName?: string;
    teacherName?: string;
    schoolYear?: string;
  }) => void;
  onAddSchedule: (block: Omit<ScheduleBlock, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
  onAddNote: (note: Omit<TeacherNote, 'id' | 'updatedAt'>) => void;
  onDeleteNote: (id: string) => void;
  onImportFullStore: (store: MultiYearStore) => void;
  onImportBackup: (data: ClassroomData) => void;
  onReplaySplash?: () => void;
  onOpenProfile?: () => void;
}

export function ToolsView({
  store,
  data,
  theme,
  onChangeTheme,
  previewMode = 'full',
  onChangePreviewMode,
  onSwitchYear,
  onAddYear,
  onUpdateClassroomMeta,
  onAddSchedule,
  onDeleteSchedule,
  onAddNote,
  onDeleteNote,
  onImportFullStore,
  onImportBackup,
  onReplaySplash,
  onOpenProfile,
}: ToolsViewProps) {
  const backupInputRef = useRef<HTMLInputElement>(null);

  const [newYearInput, setNewYearInput] = useState('');

  // Random kitten student picker
  const [picked, setPicked] = useState<Student | null>(null);
  const [picking, setPicking] = useState(false);

  // Schedule form
  const [schTime, setSchTime] = useState('11:30');
  const [schTitle, setSchTitle] = useState('');
  const [schDetail, setSchDetail] = useState('');

  // Quick note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  const sortedYears = getSortedYears(store);

  const handlePickRandom = () => {
    if (data.students.length === 0 || picking) return;
    setPicking(true);
    let ticks = 0;
    const interval = window.setInterval(() => {
      const idx = Math.floor(Math.random() * data.students.length);
      setPicked(data.students[idx]);
      ticks++;
      if (ticks >= 10) {
        window.clearInterval(interval);
        setPicking(false);
      }
    }, 65);
  };

  const handleExportBackup = () => {
    const json = JSON.stringify(store, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`michiau-respaldo-todos-los-anos-${stamp}.json`, json, 'application/json');
    setBackupMessage('Respaldo completo descargado con todos tus años (los PDF se guardan en el dispositivo).');
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<MultiYearStore & ClassroomData>;
      if (parsed && parsed.years && typeof parsed.years === 'object') {
        const keys = Object.keys(parsed.years);
        if (keys.length === 0) throw new Error('Archivo vacío');
        onImportFullStore({
          version: 1,
          activeYear: parsed.activeYear && parsed.years[parsed.activeYear] ? parsed.activeYear : keys.sort()[0],
          years: parsed.years,
          profile: parsed.profile,
          teacherName: parsed.teacherName || 'Maestra',
          teachersDayDate: parsed.teachersDayDate || '05-15',
        });
        setBackupMessage(`Respaldo restaurado (${keys.length} años escolares).`);
        return;
      }
      if (!parsed || !Array.isArray(parsed.students)) {
        throw new Error('Archivo no válido');
      }
      onImportBackup(parsed as ClassroomData);
      setBackupMessage('Datos del año restaurados correctamente.');
    } catch {
      setBackupMessage('No se pudo importar el archivo. Verifica que sea un respaldo JSON de MichiAula.');
    }
  };

  const handleCreateYear = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newYearInput.trim();
    if (!/^\d{4}$/.test(cleaned)) return;
    onAddYear(cleaned);
    setNewYearInput('');
  };

  return (
    <div className="space-y-6 animate-fade-soft">
      <div>
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Utilidades del día a día y ajustes del aula
        </p>
        <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)] lg:text-3xl">
          Herramientas y temas
        </h1>
      </div>

      {/* Teacher Profile Banner */}
      {onOpenProfile && (
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex w-full items-center gap-3.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] p-4 text-left transition-colors hover:opacity-95"
        >
          <KittenAvatar
            avatar={data.profile?.avatar || 'calico'}
            alt="Tu perfil"
            size="md"
            className="ring-2 ring-[var(--bg-surface)]"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-[var(--accent)]">
              {data.profile?.created ? 'Mi perfil de maestra' : 'Personaliza tu cuaderno'}
            </p>
            <p className="font-display truncate text-lg font-semibold text-[var(--text-primary)]">
              {data.profile?.created ? formatTeacherDisplayName(data) : 'Crear tu perfil'}
            </p>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {data.profile?.created
                ? `${data.classroomName}${data.profile.schoolName ? ` · ${data.profile.schoolName}` : ''}`
                : 'Agrega tu título (ej. Lic.), nombre, escuela y gatito'}
            </p>
          </div>
        </button>
      )}

      {/* Lifetime Multi-Year Archive Section */}
      <section
        className="space-y-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Archive className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Años escolares (archivo de por vida)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Cada año guarda por separado sus alumnos, asistencia, tareas, notas, eventos y planes PDF.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {sortedYears.map((yr) => {
            const arc = store.years[yr];
            const active = store.activeYear === yr;
            const daysSaved = Object.keys(arc.savedLists || {}).length;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => onSwitchYear(yr)}
                className={`rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display tabular-nums text-lg font-bold text-[var(--text-primary)]">
                    {yr}
                  </span>
                  {active && (
                    <span className="text-[10px] font-bold text-[var(--accent)]">Activo</span>
                  )}
                </div>
                <p className="mt-1 tabular-nums text-[11px] text-[var(--text-secondary)]">
                  {arc.students.length} alum. · {arc.tasks.length} tareas
                </p>
                <p className="tabular-nums text-[10px] text-[var(--text-muted)]">
                  {daysSaved} listas · {arc.plans.length} PDF
                </p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreateYear} className="flex items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
          <input
            type="number"
            min="2020"
            max="2100"
            value={newYearInput}
            onChange={(e) => setNewYearInput(e.target.value)}
            placeholder="Agregar otro año (ej. 2031)"
            className="min-h-[42px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-primary)]"
          />
          <button
            type="submit"
            disabled={!/^\d{4}$/.test(newYearInput.trim())}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            <span>Crear año</span>
          </button>
        </form>
      </section>

      {/* Themes + iPhone/Android install */}
      <section
        className="space-y-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Apariencia
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Elige entre blanco cálido, rosado pastel (con orejitas y patitas) o negro suave.
          </p>
        </div>

        <ThemeSwitcher theme={theme} onChange={onChangeTheme} />

        <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-4 @2xl:grid-cols-2">
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Nombre del grupo ({store.activeYear})</span>
            <input
              type="text"
              value={data.classroomName}
              onChange={(e) => onUpdateClassroomMeta({ classroomName: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Maestra</span>
            <input
              type="text"
              value={data.teacherName}
              onChange={(e) => onUpdateClassroomMeta({ teacherName: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>

        <PWAInstallButton />

        {onChangePreviewMode && (
          <div className="hidden space-y-1.5 border-t border-[var(--border-hairline)] pt-3 sm:block">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              Modo de visualización
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              {([
                { id: 'full', label: 'Web / PC' },
                { id: 'android', label: 'Android' },
                { id: 'iphone', label: 'iPhone' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangePreviewMode(opt.id)}
                  className={`min-h-[36px] rounded-xl text-xs font-semibold transition-colors ${
                    previewMode === opt.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {onReplaySplash && (
          <button
            type="button"
            onClick={onReplaySplash}
            className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Ver pantalla de carga de MichiAula
          </button>
        )}
      </section>

      {/* Random Student Picker & Quick Notes */}
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <section className="flex flex-col justify-between space-y-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              ¿Quién participa hoy?
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Elige un gatito al azar para cuentos, ayudante del día o canciones.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-2xl bg-[var(--bg-subtle)] px-4 py-6 text-center">
            {picked ? (
              <>
                <KittenAvatar avatar={picked.avatar} accessories={picked.accessories} alt={picked.name} size="xl" />
                <div>
                  <p className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    {picked.name}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{picked.group}</p>
                </div>
              </>
            ) : (
              <>
                <KittenAvatar avatar="white" alt="Gatito esperando turno" size="xl" />
                <p className="text-sm text-[var(--text-secondary)]">
                  Toca el botón para elegir un turno
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={data.students.length === 0 || picking}
            onClick={handlePickRandom}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-50"
          >
            <Shuffle className="h-4 w-4" />
            <span>{picking ? 'Eligiendo…' : 'Elegir estudiante'}</span>
          </button>
        </section>

        {/* Teacher quick notes */}
        <section className="space-y-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Notas rápidas ({store.activeYear})
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Recordatorios de materiales, reuniones o ideas para la clase.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteTitle.trim() && !noteContent.trim()) return;
              onAddNote({
                title: noteTitle.trim() || 'Nota',
                content: noteContent.trim(),
              });
              setNoteTitle('');
              setNoteContent('');
            }}
            className="space-y-2"
          >
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Título breve…"
              className="min-h-[42px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
            <textarea
              rows={2}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Escribe tu recordatorio…"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Guardar nota</span>
            </button>
          </form>

          <div className="space-y-2">
            {data.notes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Sin notas todavía.</p>
            ) : (
              data.notes.map((n) => (
                <div
                  key={n.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{n.title}</p>
                    {n.content && (
                      <p className="mt-0.5 whitespace-pre-wrap text-xs text-[var(--text-secondary)]">
                        {n.content}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatShortTimestamp(n.updatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(n.id)}
                    aria-label="Eliminar nota"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--absent-fg)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Daily routine schedule */}
      <section className="space-y-4 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Rutina del día
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Horario orientativo de momentos de clase en preescolar.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)]">
          {data.schedule
            .slice()
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((block) => (
              <div key={block.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[var(--accent)]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{block.time}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {block.title}
                  </p>
                  {block.detail && (
                    <p className="truncate text-xs text-[var(--text-secondary)]">{block.detail}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSchedule(block.id)}
                  aria-label="Eliminar bloque"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--absent-fg)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!schTitle.trim()) return;
            onAddSchedule({
              time: schTime || '08:00',
              title: schTitle.trim(),
              detail: schDetail.trim() || undefined,
            });
            setSchTitle('');
            setSchDetail('');
          }}
          className="grid grid-cols-1 gap-2 @2xl:grid-cols-12"
        >
          <input
            type="time"
            value={schTime}
            onChange={(e) => setSchTime(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-primary)] @2xl:col-span-2"
          />
          <input
            type="text"
            value={schTitle}
            onChange={(e) => setSchTitle(e.target.value)}
            placeholder="Actividad (ej. Cuento)"
            className="min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] @2xl:col-span-4"
          />
          <input
            type="text"
            value={schDetail}
            onChange={(e) => setSchDetail(e.target.value)}
            placeholder="Detalle opcional"
            className="min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] @2xl:col-span-4"
          />
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-fg)] @2xl:col-span-2"
          >
            Agregar
          </button>
        </form>
      </section>

      {/* Backup Export / Import */}
      <section className="space-y-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Respaldo de todos los años
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Guarda una copia completa con todos tus años escolares ({sortedYears.join(', ')}) en tu teléfono o iCloud/Drive.
          </p>
        </div>

        <input
          ref={backupInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void handleImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <Download className="h-4 w-4" />
            <span>Exportar respaldo JSON</span>
          </button>
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <Upload className="h-4 w-4" />
            <span>Restaurar respaldo</span>
          </button>
        </div>

        {backupMessage && (
          <p className="text-xs font-medium text-[var(--text-secondary)]">{backupMessage}</p>
        )}
      </section>
    </div>
  );
}
