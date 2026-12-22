import { useMemo, useState } from 'react';
import {
  Cake,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import {
  AttendanceMap,
  CalendarEvent,
  CalendarEventType,
  LinkedTask,
  Student,
} from '../types';
import {
  formatFriendlyDate,
  formatMonthLabel,
  getMonthKey,
  getTodayKey,
  shiftMonthKey,
  toDateKey,
} from '../lib/dates';
import { KITTEN_AVATARS, pickKittenAvatar } from '../lib/kittens';
import { KittenAvatar } from './KittenAvatar';
import { KittenEarCorner, PawDivider, PawPrint } from './KittenDecorations';
import { BottomSheet } from './BottomSheet';

interface CalendarViewProps {
  students: Student[];
  attendance: AttendanceMap;
  tasks: LinkedTask[];
  events: CalendarEvent[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (eventId: string) => void;
  onJumpToAttendance: (dateKey: string) => void;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const EVENT_TYPE_META: Record<
  CalendarEventType,
  { label: string; color: string; bg: string }
> = {
  actividad: { label: 'Actividad', color: 'var(--present-fg)', bg: 'var(--present-bg)' },
  reunion: { label: 'Reunión', color: 'var(--excused-fg)', bg: 'var(--excused-bg)' },
  feriado: { label: 'Feriado', color: 'var(--absent-fg)', bg: 'var(--absent-bg)' },
  recordatorio: { label: 'Recordatorio', color: 'var(--late-fg)', bg: 'var(--late-bg)' },
};

const MONTH_PHRASES = [
  'Un mes lleno de ronroneos y aprendizaje',
  'Pequeñas patitas dejando grandes huellas',
  'Crayones listos y corazones curiosos',
  'Juegos, cuentos y muchos gatitos',
  'Aprendiendo juntos con mucha ternura',
];

export function CalendarView({
  students,
  attendance,
  tasks,
  events,
  onAddEvent,
  onDeleteEvent,
  onJumpToAttendance,
}: CalendarViewProps) {
  const todayKey = getTodayKey();
  const [monthKey, setMonthKey] = useState(() => getMonthKey(new Date()));
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [showAdd, setShowAdd] = useState(false);

  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<CalendarEventType>('actividad');
  const [evTime, setEvTime] = useState('09:00');
  const [evNote, setEvNote] = useState('');

  const [yearNum, monthNum] = monthKey.split('-').map(Number);
  const monthKitten = KITTEN_AVATARS[(monthNum - 1) % KITTEN_AVATARS.length];
  const monthPhrase = MONTH_PHRASES[(monthNum - 1) % MONTH_PHRASES.length];

  // Build Monday-first grid cells for the selected month
  const gridCells = useMemo(() => {
    const first = new Date(yearNum, monthNum - 1, 1);
    const lastDay = new Date(yearNum, monthNum, 0).getDate();
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0, Sunday = 6

    const cells: Array<{ dateKey: string; dayNum: number } | null> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= lastDay; d++) {
      cells.push({
        dateKey: toDateKey(new Date(yearNum, monthNum - 1, d)),
        dayNum: d,
      });
    }
    return cells;
  }, [yearNum, monthNum]);

  // Birthdays lookup by MM-DD
  const birthdaysByMonthDay = useMemo(() => {
    const map: Record<string, Student[]> = {};
    students.forEach((st) => {
      if (!st.birthday) return;
      const parts = st.birthday.split('-');
      const mmdd = parts.length === 3 ? `${parts[1]}-${parts[2]}` : st.birthday;
      if (!map[mmdd]) map[mmdd] = [];
      map[mmdd].push(st);
    });
    return map;
  }, [students]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((ev) => {
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push(ev);
    });
    return map;
  }, [events]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, LinkedTask[]> = {};
    tasks.forEach((t) => {
      if (!map[t.dueDate]) map[t.dueDate] = [];
      map[t.dueDate].push(t);
    });
    return map;
  }, [tasks]);

  const selectedBirthdays = birthdaysByMonthDay[selectedDate.slice(5)] || [];
  const selectedEvents = eventsByDate[selectedDate] || [];
  const selectedTasks = tasksByDate[selectedDate] || [];
  const selectedAttendance = attendance[selectedDate] || {};
  const selectedPresentCount = Object.values(selectedAttendance).filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const selectedRecordedCount = Object.keys(selectedAttendance).length;

  const handleSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    onAddEvent({
      dateKey: selectedDate,
      title: evTitle.trim(),
      type: evType,
      time: evTime || undefined,
      note: evNote.trim() || undefined,
    });
    setEvTitle('');
    setEvNote('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4 animate-fade-soft">
      {/* Decorated Kitten Calendar Banner */}
      <div className="relative pt-4">
        <KittenEarCorner className="absolute right-5 top-0 h-8 w-20" />
        <section
          className="relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center gap-3.5">
            <KittenAvatar
              avatar={monthKitten.id}
              alt={`Gatito del mes: ${monthKitten.label}`}
              size="lg"
              className="animate-kitten-bob"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent)]">
                <PawPrint className="h-3 w-3" />
                <span>Calendario gatuno</span>
              </div>
              <h1 className="font-display text-2xl font-semibold leading-tight text-[var(--text-primary)]">
                {formatMonthLabel(monthKey)}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{monthPhrase}</p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMonthKey((m) => shiftMonthKey(m, -1))}
                aria-label="Mes anterior"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMonthKey(getMonthKey(new Date()));
                  setSelectedDate(todayKey);
                }}
                className="min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setMonthKey((m) => shiftMonthKey(m, 1))}
                aria-label="Mes siguiente"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-fg)]"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Agregar fecha</span>
            </button>
          </div>
        </section>
      </div>

      {/* Calendar Month Grid */}
      <section
        className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold text-[var(--text-secondary)]">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {gridCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
            }
            const isSelected = cell.dateKey === selectedDate;
            const isToday = cell.dateKey === todayKey;
            const hasBirthday = Boolean(birthdaysByMonthDay[cell.dateKey.slice(5)]?.length);
            const hasEvents = Boolean(eventsByDate[cell.dateKey]?.length);
            const hasTasks = Boolean(tasksByDate[cell.dateKey]?.length);
            const hasAttendance = Boolean(Object.keys(attendance[cell.dateKey] || {}).length);

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDate(cell.dateKey)}
                className={`relative flex h-12 flex-col items-center justify-center rounded-2xl border transition-all sm:h-14 ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                    : isToday
                    ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-transparent bg-[var(--bg-subtle)]/55 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <span className="tabular-nums text-xs font-semibold leading-none sm:text-sm">
                  {cell.dayNum}
                </span>

                {/* Tiny kitten birthday icon or clean indicator dots */}
                <div className="mt-1.5 flex items-center justify-center gap-0.5">
                  {hasBirthday && (
                    <Cake
                      className="h-2.5 w-2.5"
                      style={{ color: isSelected ? '#ffffff' : 'var(--absent-solid)' }}
                    />
                  )}
                  {hasEvents && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: isSelected ? '#ffffff' : 'var(--accent)' }}
                    />
                  )}
                  {hasTasks && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: isSelected ? '#ffe8b0' : 'var(--late-solid)' }}
                    />
                  )}
                  {hasAttendance && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: isSelected ? '#bbf0cf' : 'var(--present-solid)' }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean legend */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[var(--border-hairline)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--present-solid)' }} />
            Lista
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            Evento
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--late-solid)' }} />
            Tarea
          </span>
          <span className="inline-flex items-center gap-1">
            <Cake className="h-3 w-3" style={{ color: 'var(--absent-solid)' }} />
            Cumple
          </span>
        </div>
      </section>

      <PawDivider label="Día seleccionado" />

      {/* Selected Day Card */}
      <section
        className="space-y-3.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <KittenAvatar
              avatar={pickKittenAvatar(Number(selectedDate.slice(-2)))}
              alt=""
              size="sm"
            />
            <div className="min-w-0">
              <h2 className="font-display truncate text-lg font-semibold capitalize text-[var(--text-primary)]">
                {formatFriendlyDate(selectedDate)}
              </h2>
              <p className="tabular-nums text-xs text-[var(--text-secondary)]">
                {selectedRecordedCount > 0
                  ? `${selectedPresentCount}/${selectedRecordedCount} presentes registrados`
                  : 'Sin pase de lista este día'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpToAttendance(selectedDate)}
            className="min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Pasar lista
          </button>
        </div>

        {/* Birthdays */}
        {selectedBirthdays.length > 0 && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Cake className="h-3.5 w-3.5" />
              <span>¡Cumpleaños en el aula!</span>
            </p>
            <div className="mt-2 space-y-1.5">
              {selectedBirthdays.map((st) => (
                <div key={st.id} className="flex items-center gap-2">
                  <KittenAvatar avatar={st.avatar} alt={st.name} size="xs" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">{st.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Events */}
        {selectedEvents.length > 0 && (
          <div className="space-y-2">
            {selectedEvents.map((ev) => {
              const meta = EVENT_TYPE_META[ev.type];
              return (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] p-3"
                  style={{ backgroundColor: meta.bg }}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold" style={{ color: meta.color }}>
                      {meta.label}
                      {ev.time ? ` · ${ev.time}` : ''}
                    </p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{ev.title}</p>
                    {ev.note && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{ev.note}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(ev.id)}
                    aria-label="Eliminar evento"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tasks due */}
        {selectedTasks.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">Tareas para este día</p>
            {selectedTasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[var(--text-primary)]">{t.title}</span>
                <span className="text-[var(--text-secondary)]">{t.subject}</span>
              </div>
            ))}
          </div>
        )}

        {selectedBirthdays.length === 0 &&
          selectedEvents.length === 0 &&
          selectedTasks.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-5 text-center">
              <PawPrint className="h-5 w-5 text-[var(--accent)]/60" />
              <p className="text-xs text-[var(--text-secondary)]">
                Un día tranquilo sin eventos todavía. Toca «Agregar fecha» para anotar una actividad o reunión.
              </p>
            </div>
          )}
      </section>

      {/* Add Event Sheet */}
      <BottomSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Agregar al calendario"
        subtitle={formatFriendlyDate(selectedDate)}
      >
        <form onSubmit={handleSubmitEvent} className="space-y-4">
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Título del evento *</span>
            <input
              required
              type="text"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Ej. Festival de canciones, Reunión de papás…"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Tipo</span>
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as CalendarEventType)}
                className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="actividad">Actividad</option>
                <option value="reunion">Reunión</option>
                <option value="recordatorio">Recordatorio</option>
                <option value="feriado">Feriado</option>
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Hora (opcional)</span>
              <input
                type="time"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="tabular-nums min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Nota breve (opcional)</span>
            <textarea
              rows={2}
              value={evNote}
              onChange={(e) => setEvNote(e.target.value)}
              placeholder="Materiales o detalles para recordar…"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </label>

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
          >
            Guardar en calendario
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
