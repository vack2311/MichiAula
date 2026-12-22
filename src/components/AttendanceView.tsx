import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ListPlus,
  MessageSquare,
  Printer,
  Save,
} from 'lucide-react';
import {
  AttendanceMap,
  AttendanceStatus,
  SavedListRecord,
  Student,
} from '../types';
import {
  formatFriendlyDate,
  formatMonthLabel,
  getMonthKey,
  getSchoolWeeksInMonth,
  getTodayKey,
  getWeekDaysForDate,
  getWeekLabelInMonth,
  parseDateKey,
  shiftMonthKey,
  toDateKey,
} from '../lib/dates';
import { KITTEN_HERO_BANNER, MICHIAULA_LOGO } from '../lib/kittens';
import { downloadTextFile } from '../lib/storage';
import { KittenAvatar } from './KittenAvatar';
import { BottomSheet } from './BottomSheet';
import { KittenEarCorner, PawDivider, PeekingKittenRow } from './KittenDecorations';

interface AttendanceViewProps {
  students: Student[];
  attendance: AttendanceMap;
  savedLists: Record<string, SavedListRecord>;
  classroomName: string;
  teacherLabel?: string;
  schoolName?: string;
  initialDate?: string;
  onSetAttendance: (
    dateKey: string,
    studentId: string,
    status: AttendanceStatus | null,
    note?: string
  ) => void;
  onMarkAllPresent: (dateKey: string) => void;
  onSaveDailyList: (dateKey: string, markUnmarkedPresent: boolean) => void;
  onOpenScan: () => void;
  onGoToStudentsBulk: () => void;
}

const STATUS_META: Record<
  AttendanceStatus,
  { short: string; label: string; bg: string; fg: string; solid: string }
> = {
  present: {
    short: 'Vino',
    label: 'Presente',
    bg: 'var(--present-bg)',
    fg: 'var(--present-fg)',
    solid: 'var(--present-solid)',
  },
  absent: {
    short: 'Faltó',
    label: 'Ausente',
    bg: 'var(--absent-bg)',
    fg: 'var(--absent-fg)',
    solid: 'var(--absent-solid)',
  },
  late: {
    short: 'Tarde',
    label: 'Tardanza',
    bg: 'var(--late-bg)',
    fg: 'var(--late-fg)',
    solid: 'var(--late-solid)',
  },
  excused: {
    short: 'Just.',
    label: 'Justificado',
    bg: 'var(--excused-bg)',
    fg: 'var(--excused-fg)',
    solid: 'var(--excused-solid)',
  },
};

function formatTimeFromIso(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function AttendanceView({
  students,
  attendance,
  savedLists,
  classroomName,
  teacherLabel,
  schoolName,
  initialDate,
  onSetAttendance,
  onMarkAllPresent,
  onSaveDailyList,
  onOpenScan,
  onGoToStudentsBulk,
}: AttendanceViewProps) {
  const [subTab, setSubTab] = useState<'daily' | 'incidents' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(initialDate || getTodayKey());
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthKey(new Date()));
  const [incidentFilter, setIncidentFilter] = useState<'all' | 'absent' | 'late' | 'excused'>('all');
  const [incidentScope, setIncidentScope] = useState<'month' | 'day'>('month');
  const [noteTarget, setNoteTarget] = useState<{ student: Student; dateKey: string } | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [detailStudent, setDetailStudent] = useState<Student | null>(null);

  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
      setSubTab('daily');
    }
  }, [initialDate]);

  const weekDays = useMemo(() => getWeekDaysForDate(selectedDate), [selectedDate]);
  const weekLabel = useMemo(() => getWeekLabelInMonth(selectedDate), [selectedDate]);
  const dayRecords = attendance[selectedDate] || {};
  const savedInfo = savedLists[selectedDate];

  const dailySummary = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;
    let unmarked = 0;
    students.forEach((st) => {
      const status = dayRecords[st.id]?.status;
      if (status === 'present') present++;
      else if (status === 'absent') absent++;
      else if (status === 'late') late++;
      else if (status === 'excused') excused++;
      else unmarked++;
    });
    return { present, absent, late, excused, unmarked };
  }, [students, dayRecords]);

  // All incidents (absent / late / excused) for the selected month or day
  const incidentsList = useMemo(() => {
    const items: Array<{
      dateKey: string;
      student: Student;
      status: 'absent' | 'late' | 'excused';
      note: string;
    }> = [];
    const studentMap = new Map(students.map((s) => [s.id, s]));

    Object.entries(attendance).forEach(([dateKey, dayMap]) => {
      if (incidentScope === 'day' && dateKey !== selectedDate) return;
      if (incidentScope === 'month' && !dateKey.startsWith(selectedMonth)) return;

      Object.entries(dayMap).forEach(([studentId, entry]) => {
        if (entry.status === 'present') return;
        if (incidentFilter !== 'all' && entry.status !== incidentFilter) return;
        const st = studentMap.get(studentId);
        if (!st) return;
        items.push({
          dateKey,
          student: st,
          status: entry.status,
          note: entry.note || '',
        });
      });
    });

    return items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [attendance, students, incidentScope, selectedDate, selectedMonth, incidentFilter]);

  const savedDaysInMonth = useMemo(() => {
    return Object.entries(savedLists)
      .filter(([dateKey]) => dateKey.startsWith(selectedMonth))
      .sort(([a], [b]) => b.localeCompare(a));
  }, [savedLists, selectedMonth]);

  const monthWeeks = useMemo(() => getSchoolWeeksInMonth(selectedMonth), [selectedMonth]);

  const monthlyRows = useMemo(() => {
    return students.map((student) => {
      let totalAttended = 0;
      let totalRecorded = 0;
      let totalAbsent = 0;
      let totalLate = 0;
      let totalExcused = 0;

      const weeklyStats = monthWeeks.map((week) => {
        let attended = 0;
        let recorded = 0;
        week.days.forEach((d) => {
          const entry = attendance[d.dateKey]?.[student.id];
          if (entry) {
            recorded++;
            totalRecorded++;
            if (entry.status === 'present' || entry.status === 'late') {
              attended++;
              totalAttended++;
            }
            if (entry.status === 'late') totalLate++;
            if (entry.status === 'absent') totalAbsent++;
            if (entry.status === 'excused') totalExcused++;
          }
        });
        return {
          weekNumber: week.weekNumber,
          label: week.label,
          possible: week.days.length,
          recorded,
          attended,
        };
      });

      const percentage = totalRecorded > 0 ? Math.round((totalAttended / totalRecorded) * 100) : null;

      return {
        student,
        weeklyStats,
        totalAttended,
        totalRecorded,
        totalAbsent,
        totalLate,
        totalExcused,
        percentage,
      };
    });
  }, [students, attendance, monthWeeks]);

  const shiftWeek = (deltaWeeks: number) => {
    const dt = parseDateKey(selectedDate);
    dt.setDate(dt.getDate() + deltaWeeks * 7);
    setSelectedDate(toDateKey(dt));
  };

  const handleExportCsv = () => {
    const headers = [
      'Estudiante',
      'Grupo',
      ...monthWeeks.map((w) => `${w.label} (asist./días)`),
      'Total asistió',
      'Faltas',
      'Tardanzas',
      'Justificados',
      'Porcentaje',
    ];
    const rows = monthlyRows.map((row) => [
      `"${row.student.name.replace(/"/g, '""')}"`,
      `"${row.student.group.replace(/"/g, '""')}"`,
      ...row.weeklyStats.map((ws) => `"${ws.attended}/${ws.possible}"`),
      String(row.totalAttended),
      String(row.totalAbsent),
      String(row.totalLate),
      String(row.totalExcused),
      row.percentage !== null ? `${row.percentage}%` : '-',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadTextFile(`asistencia-${selectedMonth}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-4 animate-fade-soft">
      {/* Cozy Hero Banner */}
      <div className="no-print relative pt-4">
        <KittenEarCorner className="absolute right-6 top-0 h-8 w-20" />
        <section
          className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="relative h-28 w-full">
            <img
              src={KITTEN_HERO_BANNER}
              alt="Gatitos de distintos colores reunidos con bloques de preescolar y libros en el aula"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="flex flex-col gap-3 p-4">
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {teacherLabel ? `Hola, ${teacherLabel}` : classroomName} · {weekLabel}
              </p>
              <h1 className="font-display mt-0.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                Pase de lista
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {schoolName
                  ? `${schoolName} · ${classroomName}`
                  : 'Revisa si pasaste la lista, quién faltó, llegó tarde o tiene permiso justificado.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenScan}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95"
              >
                <Camera className="h-4 w-4 shrink-0" />
                <span>Escanear foto</span>
              </button>

              <button
                type="button"
                onClick={onGoToStudentsBulk}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                <ListPlus className="h-4 w-4 shrink-0" />
                <span>Agregar lista</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* 3-tab switcher: Pase diario | Faltas y tardes | Mes */}
      <div className="no-print grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
        <button
          type="button"
          onClick={() => setSubTab('daily')}
          className={`min-h-[38px] whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-all ${
            subTab === 'daily'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Pase diario
        </button>
        <button
          type="button"
          onClick={() => setSubTab('incidents')}
          className={`min-h-[38px] whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-all ${
            subTab === 'incidents'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Faltas y tardes
        </button>
        <button
          type="button"
          onClick={() => setSubTab('monthly')}
          className={`min-h-[38px] whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-all ${
            subTab === 'monthly'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Resumen mes
        </button>
      </div>

      {subTab === 'daily' && (
        <div className="space-y-4">
          {/* Status card: Did she pass & save today's list? */}
          {students.length > 0 && (
            <div
              className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
              style={{
                backgroundColor: savedInfo ? 'var(--present-bg)' : 'var(--late-bg)',
                borderColor: savedInfo ? 'var(--present-solid)' : 'var(--late-solid)',
                color: savedInfo ? 'var(--present-fg)' : 'var(--late-fg)',
              }}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {savedInfo ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                  <Clock className="h-5 w-5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold">
                    {savedInfo
                      ? `Lista guardada (${formatTimeFromIso(savedInfo.savedAt)})`
                      : 'Aún no has guardado la lista de este día'}
                  </p>
                  <p className="tabular-nums text-[11px] opacity-90">
                    {dailySummary.present} vinieron · {dailySummary.absent} faltas · {dailySummary.late} tardes · {dailySummary.excused} just.
                  </p>
                </div>
              </div>
              {(dailySummary.absent > 0 || dailySummary.late > 0 || dailySummary.excused > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setIncidentScope('day');
                    setSubTab('incidents');
                  }}
                  className="min-h-[34px] shrink-0 whitespace-nowrap rounded-xl bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] shadow-sm"
                >
                  Ver quiénes
                </button>
              )}
            </div>
          )}

          {/* Week / Day Scroller */}
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--text-secondary)]">{weekLabel}</p>
                <h2 className="font-display truncate text-lg font-semibold capitalize text-[var(--text-primary)]">
                  {formatFriendlyDate(selectedDate)}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftWeek(-1)}
                  aria-label="Semana anterior"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(getTodayKey())}
                  className="min-h-[40px] whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={() => shiftWeek(1)}
                  aria-label="Semana siguiente"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {weekDays.map((d) => {
                const active = d.dateKey === selectedDate;
                const isSaved = Boolean(savedLists[d.dateKey]);
                const countMarked = Object.keys(attendance[d.dateKey] || {}).length;
                return (
                  <button
                    key={d.dateKey}
                    type="button"
                    onClick={() => setSelectedDate(d.dateKey)}
                    className={`flex min-h-[62px] flex-col items-center justify-center rounded-2xl border px-1 py-1.5 transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-85">{d.dayShort}</span>
                    <span className="tabular-nums text-base font-bold leading-tight">{d.dayNum}</span>
                    <span className="mt-0.5 text-[10px] opacity-85 tabular-nums">
                      {isSaved ? '✓ Lista' : countMarked > 0 ? `${countMarked}/${students.length}` : d.isToday ? 'Hoy' : '—'}
                    </span>
                  </button>
                );
              })}
            </div>

            {students.length > 0 && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                <p className="tabular-nums text-xs text-[var(--text-secondary)]">
                  {dailySummary.unmarked > 0
                    ? `${dailySummary.unmarked} sin marcar todavía`
                    : 'Todos los alumnos marcados'}
                </p>
                <button
                  type="button"
                  onClick={() => onMarkAllPresent(selectedDate)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                >
                  <CheckCheck className="h-3.5 w-3.5 text-[var(--present-solid)]" />
                  <span>Todos vinieron</span>
                </button>
              </div>
            )}
          </div>

          {/* Empty state when there are NO students yet */}
          {students.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-8 text-center">
              <div className="mx-auto mb-3 h-24 w-24 overflow-hidden rounded-3xl border border-[var(--border-hairline)]" style={{ backgroundColor: '#FAF6F0' }}>
                <img
                  src={MICHIAULA_LOGO}
                  alt="Gatito con mochilita de MichiAula"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Agrega tu lista real de estudiantes
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                Tómale una foto a tu hoja o agrega nombres en Alumnos para empezar a pasar lista y escribir comentarios.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenScan}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)]"
                >
                  <Camera className="h-4 w-4" />
                  <span>Tomar foto de la lista</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToStudentsBulk}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)]"
                >
                  <ListPlus className="h-4 w-4" />
                  <span>Escribir o pegar nombres</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <PeekingKittenRow
                avatars={['white', 'calico', 'ginger', 'black', 'grey']}
                caption={`${students.length} ${students.length === 1 ? 'estudiante' : 'estudiantes'} en tu lista`}
              />

              {/* Student Roll Call Rows */}
              <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {students.map((student) => {
                  const entry = dayRecords[student.id];
                  const currentStatus = entry?.status;
                  const needsReason =
                    currentStatus === 'absent' ||
                    currentStatus === 'late' ||
                    currentStatus === 'excused';

                  return (
                    <div key={student.id} className="space-y-2.5 p-3.5">
                      <div className="flex flex-col gap-2.5 @2xl:flex-row @2xl:items-center @2xl:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <KittenAvatar avatar={student.avatar} accessories={student.accessories} alt={student.name} size="md" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
                              {student.name}
                            </p>
                            <p className="truncate text-xs text-[var(--text-secondary)]">
                              {currentStatus
                                ? STATUS_META[currentStatus].label
                                : student.group}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setNoteTarget({ student, dateKey: selectedDate });
                              setDraftNote(entry?.note || '');
                            }}
                            aria-label={`Agregar comentario para ${student.name}`}
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                              entry?.note
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 @2xl:w-[300px] @2xl:shrink-0">
                          {(['present', 'absent', 'late', 'excused'] as AttendanceStatus[]).map((st) => {
                            const meta = STATUS_META[st];
                            const active = currentStatus === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  onSetAttendance(
                                    selectedDate,
                                    student.id,
                                    active ? null : st,
                                    entry?.note
                                  )
                                }
                                aria-pressed={active}
                                className="min-h-[42px] whitespace-nowrap rounded-xl border text-xs font-semibold transition-all active:scale-[0.97]"
                                style={{
                                  backgroundColor: active ? meta.solid : 'var(--bg-subtle)',
                                  borderColor: active ? meta.solid : 'var(--border-hairline)',
                                  color: active ? '#ffffff' : 'var(--text-secondary)',
                                }}
                              >
                                {meta.short}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Inline comment input appears automatically when Faltó / Tarde / Justificado */}
                      {needsReason && (
                        <input
                          type="text"
                          value={entry?.note || ''}
                          onChange={(e) =>
                            onSetAttendance(selectedDate, student.id, currentStatus, e.target.value)
                          }
                          placeholder={
                            currentStatus === 'late'
                              ? 'Comentario: ej. llegó 8:20 por tráfico…'
                              : currentStatus === 'excused'
                              ? 'Motivo justificado: ej. cita médica, permiso…'
                              : 'Comentario: ej. faltó por gripe, aviso de mamá…'
                          }
                          className="min-h-[40px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom "Guardar lista" Action Card */}
              <div
                className="space-y-2.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    {savedInfo
                      ? `Guardada a las ${formatTimeFromIso(savedInfo.savedAt)}`
                      : 'Al terminar de pasar asistencia:'}
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                    {dailySummary.present + dailySummary.absent + dailySummary.late + dailySummary.excused}/{students.length}
                  </span>
                </div>

                {dailySummary.unmarked > 0 ? (
                  <button
                    type="button"
                    onClick={() => onSaveDailyList(selectedDate, true)}
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95"
                  >
                    <Save className="h-4 w-4" />
                    <span>Marcar restantes «Vino» y guardar lista</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSaveDailyList(selectedDate, false)}
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: 'var(--present-solid)' }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{savedInfo ? 'Actualizar lista guardada' : 'Guardar lista del día'}</span>
                  </button>
                )}

                {dailySummary.unmarked > 0 && (
                  <button
                    type="button"
                    onClick={() => onSaveDailyList(selectedDate, false)}
                    className="min-h-[40px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Guardar solo los que ya marqué
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* DEDICATED INCIDENTS & SAVED LISTS LOG */}
      {subTab === 'incidents' && (
        <div className="space-y-4">
          {/* Month selector & scope */}
          <div className="space-y-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                  aria-label="Mes anterior"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h2 className="font-display min-w-[120px] text-center text-base font-semibold text-[var(--text-primary)]">
                  {formatMonthLabel(selectedMonth)}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                  aria-label="Mes siguiente"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setIncidentScope('month')}
                  className={`min-h-[32px] rounded-lg px-2.5 ${
                    incidentScope === 'month'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Mes
                </button>
                <button
                  type="button"
                  onClick={() => setIncidentScope('day')}
                  className={`min-h-[32px] rounded-lg px-2.5 ${
                    incidentScope === 'day'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Hoy/Día
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              {([
                { id: 'all', label: 'Todas' },
                { id: 'absent', label: 'Faltas' },
                { id: 'late', label: 'Tardes' },
                { id: 'excused', label: 'Just.' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setIncidentFilter(f.id)}
                  className={`min-h-[34px] rounded-lg text-xs font-semibold ${
                    incidentFilter === f.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Saved Lists History */}
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Días que pasaste y guardaste lista
            </h3>
            {savedDaysInMonth.length === 0 ? (
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                Aún no has guardado ninguna lista en {formatMonthLabel(selectedMonth)}. Ve a «Pase diario» y toca «Guardar lista».
              </p>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {savedDaysInMonth.map(([dateKey, rec]) => (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => {
                      setSelectedDate(dateKey);
                      setSubTab('daily');
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--present-bg)] px-2.5 text-xs font-semibold text-[var(--present-fg)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{dateKey.slice(8)}/{dateKey.slice(5, 7)}</span>
                    <span className="tabular-nums opacity-80">{formatTimeFromIso(rec.savedAt)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <PawDivider label="Faltas, tardanzas y justificados" />

          {incidentsList.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-8 text-center">
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                Sin faltas ni tardanzas registradas
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Cuando marques a alguien como «Faltó», «Tarde» o «Just.», aparecerá aquí con su fecha y comentario.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {incidentsList.map((item) => {
                const meta = STATUS_META[item.status];
                return (
                  <div key={`${item.dateKey}-${item.student.id}`} className="p-3.5">
                    <div className="flex items-start gap-3">
                      <KittenAvatar avatar={item.student.avatar} accessories={item.student.accessories} alt={item.student.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {item.student.name}
                          </p>
                          <span
                            className="shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold"
                            style={{ backgroundColor: meta.bg, color: meta.fg }}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs capitalize text-[var(--text-secondary)]">
                          {formatFriendlyDate(item.dateKey)}
                        </p>
                        <p className="mt-1.5 text-xs text-[var(--text-primary)]">
                          {item.note ? `“${item.note}”` : 'Sin comentario escrito.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNoteTarget({ student: item.student, dateKey: item.dateKey });
                            setDraftNote(item.note);
                          }}
                          className="mt-1.5 text-xs font-semibold text-[var(--accent)]"
                        >
                          {item.note ? 'Editar comentario' : 'Agregar comentario'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MONTHLY REPORT VIEW */}
      {subTab === 'monthly' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                  aria-label="Mes anterior"
                  className="no-print flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="min-w-[140px] text-center">
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">Resumen mensual</p>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    {formatMonthLabel(selectedMonth)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                  aria-label="Mes siguiente"
                  className="no-print flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Excel / CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimir</span>
                </button>
              </div>
            </div>

            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Cada semana muestra cuántos días asistió el estudiante (presente o tarde) sobre los días hábiles. Toca a un estudiante para ver su detalle día por día.
            </p>
          </div>

          {students.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center text-sm text-[var(--text-secondary)]">
              Agrega estudiantes para generar el resumen mensual.
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                      <th className="sticky left-0 z-10 bg-[var(--bg-subtle)] px-4 py-3">Estudiante</th>
                      {monthWeeks.map((w) => (
                        <th key={w.weekNumber} className="whitespace-nowrap px-3 py-3 text-center">
                          <div>{w.label}</div>
                          <div className="tabular-nums text-[10px] font-normal opacity-80">
                            días {w.rangeLabel}
                          </div>
                        </th>
                      ))}
                      <th className="whitespace-nowrap px-3 py-3 text-center">Total</th>
                      <th className="whitespace-nowrap px-3 py-3 text-center">Faltas</th>
                      <th className="whitespace-nowrap px-4 py-3 text-right">Asistencia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {monthlyRows.map((row) => (
                      <tr
                        key={row.student.id}
                        onClick={() => setDetailStudent(row.student)}
                        className="group cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]"
                      >
                        <td className="sticky left-0 z-10 bg-[var(--bg-surface)] px-4 py-3 group-hover:bg-[var(--bg-subtle)]">
                          <div className="flex items-center gap-2.5">
                            <KittenAvatar avatar={row.student.avatar} accessories={row.student.accessories} alt={row.student.name} size="xs" />
                            <span className="max-w-[155px] truncate font-medium text-[var(--text-primary)]">
                              {row.student.name}
                            </span>
                          </div>
                        </td>
                        {row.weeklyStats.map((ws) => (
                          <td
                            key={ws.weekNumber}
                            className="tabular-nums px-3 py-3 text-center font-medium text-[var(--text-primary)]"
                          >
                            {ws.recorded === 0 ? (
                              <span className="text-[var(--text-muted)]">—</span>
                            ) : (
                              <span>
                                {ws.attended}/{ws.possible}
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="tabular-nums px-3 py-3 text-center font-semibold text-[var(--text-primary)]">
                          {row.totalAttended}/{row.totalRecorded}
                        </td>
                        <td className="tabular-nums px-3 py-3 text-center text-[var(--absent-fg)]">
                          {row.totalAbsent}
                        </td>
                        <td className="tabular-nums px-4 py-3 text-right font-semibold text-[var(--text-primary)]">
                          {row.percentage !== null ? `${row.percentage}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Attendance note modal */}
      <BottomSheet
        open={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title={noteTarget ? noteTarget.student.name : 'Nota'}
        subtitle={noteTarget ? formatFriendlyDate(noteTarget.dateKey) : ''}
      >
        {noteTarget && (
          <div className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium text-[var(--text-secondary)]">
              <span>Comentario o justificación</span>
              <textarea
                rows={3}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Ej. Llegó 15 minutos tarde, se retiró con abuelita, gripe leve…"
                className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
              />
            </label>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setNoteTarget(null)}
                className="min-h-[48px] flex-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const existing = attendance[noteTarget.dateKey]?.[noteTarget.student.id];
                  onSetAttendance(
                    noteTarget.dateKey,
                    noteTarget.student.id,
                    existing?.status || 'excused',
                    draftNote.trim()
                  );
                  setNoteTarget(null);
                }}
                className="min-h-[48px] flex-1 rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
              >
                Guardar comentario
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Monthly student breakdown detail modal */}
      <BottomSheet
        open={Boolean(detailStudent)}
        onClose={() => setDetailStudent(null)}
        title={detailStudent ? detailStudent.name : ''}
        subtitle={`Detalle de ${formatMonthLabel(selectedMonth)}`}
      >
        {detailStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <KittenAvatar avatar={detailStudent.avatar} accessories={detailStudent.accessories} alt={detailStudent.name} size="lg" />
              <div className="text-sm text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)]">{detailStudent.group}</p>
                {(() => {
                  const row = monthlyRows.find((r) => r.student.id === detailStudent.id);
                  if (!row) return null;
                  return (
                    <p className="tabular-nums mt-0.5">
                      {row.totalAttended} asistencias · {row.totalAbsent} faltas · {row.totalLate} tardes · {row.totalExcused} just.
                    </p>
                  );
                })()}
              </div>
            </div>

            <div className="space-y-3">
              {monthWeeks.map((week) => {
                const attendedInWeek = week.days.filter((d) => {
                  const s = attendance[d.dateKey]?.[detailStudent.id]?.status;
                  return s === 'present' || s === 'late';
                }).length;

                return (
                  <div
                    key={week.weekNumber}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5"
                  >
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--text-primary)]">
                        {week.label} (días {week.rangeLabel})
                      </span>
                      <span className="tabular-nums text-[var(--text-secondary)]">
                        Vino {attendedInWeek} de {week.days.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {week.days.map((d) => {
                        const entry = attendance[d.dateKey]?.[detailStudent.id];
                        const meta = entry ? STATUS_META[entry.status] : null;
                        return (
                          <div
                            key={d.dateKey}
                            className="rounded-xl border border-[var(--border-hairline)] px-1 py-2 text-center"
                            style={{
                              backgroundColor: meta ? meta.bg : 'var(--bg-surface)',
                              color: meta ? meta.fg : 'var(--text-muted)',
                            }}
                          >
                            <div className="text-[10px] font-medium">
                              {d.dayShort} {d.dayNum}
                            </div>
                            <div className="mt-0.5 text-[11px] font-semibold">
                              {meta ? meta.short : '—'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
