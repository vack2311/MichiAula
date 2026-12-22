import { useEffect, useMemo, useState } from 'react';
import {
  Cake,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Heart,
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
import { getMonthlyKitten, pickKittenAvatar } from '../lib/kittens';
import { TEACHERS_DAY_PRESETS } from '../lib/storage';
import { KittenAvatar } from './KittenAvatar';
import { KittenEarCorner, PawDivider, PawPrint } from './KittenDecorations';
import { BottomSheet } from './BottomSheet';

interface CalendarViewProps {
  activeYear: string;
  teachersDayDate: string; // MM-DD
  onChangeTeachersDay: (mmdd: string) => void;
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

/**
 * Tiny illustrated cat-face sticker SVG used to decorate the calendar number grid itself.
 */
function MiniCatSticker({
  className = 'h-3.5 w-3.5',
  fill = 'currentColor',
}: {
  className?: string;
  fill?: string;
}) {
  return (
    <svg viewBox="0 0 28 24" className={className} aria-hidden="true">
      <path
        d="M4 12 L6 3 L11.5 8.5 Q14 7.8 16.5 8.5 L22 3 L24 12 C24.5 18 20 22 14 22 C8 22 3.5 18 4 12 Z"
        fill={fill}
      />
      <circle cx="10.2" cy="13.5" r="1.4" fill="var(--bg-surface)" />
      <circle cx="17.8" cy="13.5" r="1.4" fill="var(--bg-surface)" />
      <path d="M12.6 16.2 L15.4 16.2 L14 17.8 Z" fill="#E17C96" />
    </svg>
  );
}

/**
 * Crisp little cat ears perched on the top corners of the day cell on special days.
 */
function TinyDayEars({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 40 8"
      className="pointer-events-none absolute -top-[4px] left-1/2 h-[7px] w-[30px] -translate-x-1/2"
      aria-hidden="true"
    >
      <path
        d="M3 8 L8 1 L15 7 Z"
        fill={active ? 'var(--accent)' : 'var(--accent-soft)'}
        stroke={active ? 'var(--accent)' : 'var(--border-strong)'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M25 7 L32 1 L37 8 Z"
        fill={active ? 'var(--accent)' : 'var(--accent-soft)'}
        stroke={active ? 'var(--accent)' : 'var(--border-strong)'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalendarView({
  activeYear,
  teachersDayDate,
  onChangeTeachersDay,
  students,
  attendance,
  tasks,
  events,
  onAddEvent,
  onDeleteEvent,
  onJumpToAttendance,
}: CalendarViewProps) {
  const todayKey = getTodayKey();
  const [monthKey, setMonthKey] = useState(() => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${activeYear}-${mm}`;
  });
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    if (String(now.getFullYear()) === activeYear) return todayKey;
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${activeYear}-${mm}-01`;
  });
  const [showAdd, setShowAdd] = useState(false);
  const [showTeachersDaySheet, setShowTeachersDaySheet] = useState(false);

  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<CalendarEventType>('actividad');
  const [evTime, setEvTime] = useState('09:00');
  const [evNote, setEvNote] = useState('');

  // Keep calendar synced when teacher switches between 2027, 2028, 2029, 2030, etc.
  useEffect(() => {
    setMonthKey((prev) => {
      const mm = prev.split('-')[1] || '01';
      return `${activeYear}-${mm}`;
    });
    setSelectedDate((prev) => {
      const parts = prev.split('-');
      const mm = parts[1] || '01';
      const dd = parts[2] || '01';
      const maxDay = new Date(Number(activeYear), Number(mm), 0).getDate();
      const clampedDay = String(Math.min(Number(dd) || 1, maxDay)).padStart(2, '0');
      return `${activeYear}-${mm}-${clampedDay}`;
    });
  }, [activeYear]);

  const [yearNum, monthNum] = monthKey.split('-').map(Number);
  const monthKitten = getMonthlyKitten(monthNum);

  const gridCells = useMemo(() => {
    const first = new Date(yearNum, monthNum - 1, 1);
    const lastDay = new Date(yearNum, monthNum, 0).getDate();
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0, Sunday = 6

    const cells: Array<{ dateKey: string; dayNum: number; colIdx: number } | null> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= lastDay; d++) {
      const colIdx = (startOffset + d - 1) % 7;
      cells.push({
        dateKey: toDateKey(new Date(yearNum, monthNum - 1, d)),
        dayNum: d,
        colIdx,
      });
    }
    return cells;
  }, [yearNum, monthNum]);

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
  const selectedIsTeachersDay = selectedDate.slice(5) === teachersDayDate;
  const selectedEvents = eventsByDate[selectedDate] || [];
  const selectedTasks = tasksByDate[selectedDate] || [];
  const selectedAttendance = attendance[selectedDate] || {};
  const selectedPresentCount = Object.values(selectedAttendance).filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const selectedRecordedCount = Object.keys(selectedAttendance).length;

  const handleJumpToTeachersDay = () => {
    const [mm] = teachersDayDate.split('-');
    setMonthKey(`${activeYear}-${mm}`);
    setSelectedDate(`${activeYear}-${teachersDayDate}`);
  };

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
      {/* Decorated Monthly Kitten Banner */}
      <div className="relative pt-4">
        <KittenEarCorner className="absolute right-5 top-0 h-8 w-20" />
        <section
          className="pink-card-ears relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="rounded-2xl p-1.5"
              style={{ backgroundColor: monthKitten.tint }}
            >
              <KittenAvatar
                avatar={monthKitten.avatar}
                accessories={monthKitten.accessories}
                alt={`Gatito del mes: ${monthKitten.name}`}
                size="lg"
                className="animate-kitten-bob border-white/70 shadow-sm"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)]">
                <PawPrint className="h-3 w-3 shrink-0" />
                <span className="truncate">{monthKitten.seasonTag}</span>
              </div>
              <h1 className="font-display text-2xl font-semibold leading-tight text-[var(--text-primary)]">
                {formatMonthLabel(monthKey)}
              </h1>
              <p className="mt-0.5 text-[11px] font-semibold text-[var(--text-primary)]/80">
                {monthKitten.name}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{monthKitten.phrase}</p>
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

      {/* Decorated Calendar Month Numbers Grid (Lun–Dom · 1..31) */}
      <div className="relative pt-2.5">
        {/* Cute pastel cat ears perched right on the numbers grid card */}
        <KittenEarCorner className="absolute left-5 -top-1 h-6 w-16 opacity-90" />
        <div
          className="pointer-events-none absolute -top-2 right-5 z-10 flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 shadow-xs"
          aria-hidden="true"
        >
          <PawPrint className="h-2.5 w-2.5 -rotate-12 text-[var(--accent)]" />
          <span className="text-[10px] font-semibold text-[var(--accent)]">
            {yearNum}
          </span>
          <PawPrint className="h-2.5 w-2.5 rotate-12 text-[var(--accent)]" />
        </div>

        <section
          className="paw-canvas-bg relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            backgroundBlendMode: 'soft-light',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Decorative Lun–Dom strip with mini kitten heads on weekends */}
          <div className="mb-2.5 grid grid-cols-7 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--accent-soft)]/60 p-1 text-center">
            {WEEKDAYS.map((day, i) => {
              const isWeekend = i >= 5;
              return (
                <div
                  key={day}
                  className={`flex flex-col items-center justify-center rounded-xl py-1 text-[10.5px] font-bold ${
                    isWeekend ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  <MiniCatSticker
                    className={`mb-0.5 h-3 w-3.5 ${
                      isWeekend ? 'opacity-90' : 'opacity-45'
                    }`}
                    fill={isWeekend ? 'var(--accent)' : 'var(--text-secondary)'}
                  />
                  <span>{day}</span>
                </div>
              );
            })}
          </div>

          {/* Numbers Grid 1..31 with kitten paw accents, birthdays & red heart for Día del Maestro */}
          <div className="grid grid-cols-7 gap-1.5">
            {gridCells.map((cell, idx) => {
              if (!cell) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="flex h-[54px] items-center justify-center rounded-2xl opacity-20 sm:h-[60px]"
                    aria-hidden="true"
                  >
                    <PawPrint className="h-3.5 w-3.5 -rotate-12 text-[var(--accent)]" />
                  </div>
                );
              }
              const isSelected = cell.dateKey === selectedDate;
              const isToday = cell.dateKey === todayKey;
              const isWeekend = cell.colIdx >= 5;
              const isFirstOfMonth = cell.dayNum === 1;
              const isTeachersDay = cell.dateKey.slice(5) === teachersDayDate;
              const hasBirthday = Boolean(birthdaysByMonthDay[cell.dateKey.slice(5)]?.length);
              const hasEvents = Boolean(eventsByDate[cell.dateKey]?.length);
              const hasTasks = Boolean(tasksByDate[cell.dateKey]?.length);
              const hasAttendance = Boolean(Object.keys(attendance[cell.dateKey] || {}).length);

              const showSpecialEars = isSelected || isToday || isTeachersDay || hasBirthday;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  aria-label={`${cell.dayNum}${isTeachersDay ? ' · Día del Maestro' : ''}${hasBirthday ? ' · Cumpleaños' : ''}`}
                  className={`relative flex h-[54px] flex-col items-center justify-between rounded-2xl border px-0.5 py-1.5 transition-all sm:h-[60px] ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                      : isTeachersDay
                      ? 'border-[#E11D48]/55 bg-[#FFF1F2] text-[#9F1239]'
                      : isToday
                      ? 'border-[var(--accent)]/65 bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : isWeekend
                      ? 'border-[var(--border-hairline)]/60 bg-[var(--accent-soft)]/35 text-[var(--text-primary)] hover:bg-[var(--accent-soft)]/60'
                      : 'border-[var(--border-hairline)]/45 bg-[var(--bg-subtle)]/50 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {showSpecialEars && <TinyDayEars active={isSelected} />}

                  {/* Soft decorative paw watermark inside quiet weekdays */}
                  {!isTeachersDay && !hasBirthday && !hasEvents && !hasTasks && !hasAttendance && (
                    <PawPrint
                      className={`pointer-events-none absolute bottom-1 right-1 h-2.5 w-2.5 rotate-12 ${
                        isSelected
                          ? 'text-white/30'
                          : isFirstOfMonth
                          ? 'text-[var(--accent)]/55'
                          : 'text-[var(--accent)]/20'
                      }`}
                    />
                  )}

                  {/* Top mini badge row: cute kitten on day 1, red heart on Día del Maestro */}
                  <div className="flex w-full items-center justify-center">
                    <span className="tabular-nums text-[12.5px] font-bold leading-none sm:text-sm">
                      {cell.dayNum}
                    </span>
                  </div>

                  {/* Center/bottom cute indicators */}
                  <div className="flex min-h-[14px] items-center justify-center gap-0.5">
                    {isTeachersDay && (
                      <Heart
                        className="h-3.5 w-3.5 fill-[#E11D48] text-[#E11D48] drop-shadow-[0_1px_1px_rgba(225,29,72,0.2)]"
                        aria-label="Día del Maestro"
                      />
                    )}
                    {hasBirthday && (
                      <Cake
                        className="h-3 w-3"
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
                    {!isTeachersDay &&
                      !hasBirthday &&
                      !hasEvents &&
                      !hasTasks &&
                      !hasAttendance &&
                      isFirstOfMonth && (
                        <MiniCatSticker
                          className="h-2.5 w-3"
                          fill={isSelected ? '#ffffff' : 'var(--accent)'}
                        />
                      )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cute peeking kitten row tucked under the grid */}
          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-[var(--text-secondary)]">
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
              <button
                type="button"
                onClick={handleJumpToTeachersDay}
                className="inline-flex items-center gap-1 font-semibold text-[#BE123C] hover:underline"
              >
                <Heart className="h-3 w-3 fill-[#E11D48] text-[#E11D48]" />
                <span>Día del Maestro</span>
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-2xl bg-[var(--accent-soft)]/50 px-3 py-1.5">
            <div className="flex items-center -space-x-1.5">
              <KittenAvatar avatar={monthKitten.avatar} accessories={monthKitten.accessories} alt="" size="xs" className="h-6 w-6 ring-2 ring-[var(--bg-surface)]" />
              <KittenAvatar avatar="white" alt="" size="xs" className="h-6 w-6 ring-2 ring-[var(--bg-surface)]" />
              <KittenAvatar avatar="calico" alt="" size="xs" className="h-6 w-6 ring-2 ring-[var(--bg-surface)]" />
            </div>
            <button
              type="button"
              onClick={() => setShowTeachersDaySheet(true)}
              className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              Cambiar fecha Día del Maestro
            </button>
          </div>
        </section>
      </div>

      <PawDivider label="Día seleccionado" />

      {/* Selected Day Card */}
      <section
        className="pink-card-ears space-y-3.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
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

        {/* Special Día del Maestro Red Heart Celebration Card */}
        {selectedIsTeachersDay && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#E11D48]/35 bg-[#FFF1F2] p-3.5 text-[#9F1239]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xs">
              <Heart className="h-6 w-6 fill-[#E11D48] text-[#E11D48]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold leading-tight">
                ¡Feliz Día del Maestro!
              </p>
              <p className="mt-0.5 text-xs leading-snug opacity-85">
                Gracias por enseñar con tanta paciencia, cariño y corazón cada día.
              </p>
            </div>
          </div>
        )}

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
                  <KittenAvatar avatar={st.avatar} accessories={st.accessories} alt={st.name} size="xs" />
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

        {!selectedIsTeachersDay &&
          selectedBirthdays.length === 0 &&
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

      {/* Configure Día del Maestro Date Sheet */}
      <BottomSheet
        open={showTeachersDaySheet}
        onClose={() => setShowTeachersDaySheet(false)}
        title="Fecha del Día del Maestro"
        subtitle="El corazoncito rojo aparecerá en esa fecha cada año"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-1.5">
            {TEACHERS_DAY_PRESETS.map((preset) => {
              const active = teachersDayDate === preset.date;
              return (
                <button
                  key={preset.date}
                  type="button"
                  onClick={() => {
                    onChangeTeachersDay(preset.date);
                    const [mm] = preset.date.split('-');
                    setMonthKey(`${activeYear}-${mm}`);
                    setSelectedDate(`${activeYear}-${preset.date}`);
                    setShowTeachersDaySheet(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span>{preset.label}</span>
                  <Heart
                    className={`h-4 w-4 ${
                      active ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <label className="block space-y-1 border-t border-[var(--border-hairline)] pt-3 text-xs font-medium text-[var(--text-secondary)]">
            <span>O elige otra fecha exacta (mes y día)</span>
            <input
              type="date"
              value={`${activeYear}-${teachersDayDate}`}
              onChange={(e) => {
                if (!e.target.value) return;
                const mmdd = e.target.value.slice(5);
                onChangeTeachersDay(mmdd);
                const [mm] = mmdd.split('-');
                setMonthKey(`${activeYear}-${mm}`);
                setSelectedDate(`${activeYear}-${mmdd}`);
              }}
              className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>
      </BottomSheet>
    </div>
  );
}
