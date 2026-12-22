import { useMemo, useState } from 'react';
import {
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import { LinkedTask, LinkedTaskEntry, Student, TaskStatus } from '../types';
import { formatFriendlyDate, getTodayKey } from '../lib/dates';
import { KittenAvatar } from './KittenAvatar';
import { BottomSheet } from './BottomSheet';
import { PeekingKittenRow } from './KittenDecorations';

interface TasksViewProps {
  students: Student[];
  tasks: LinkedTask[];
  onCreateTask: (task: {
    title: string;
    description: string;
    dueDate: string;
    subject: string;
  }) => void;
  onDeleteTask: (taskId: string) => void;
  onSetTaskStudentStatus: (
    taskId: string,
    studentId: string,
    status: TaskStatus,
    note?: string
  ) => void;
  onSetTaskStudentGrade: (
    taskId: string,
    studentId: string,
    patch: { grade?: string; gradeComment?: string }
  ) => void;
}

const SUBJECTS = ['Español', 'Arte', 'Lenguaje', 'Motricidad', 'Matemáticas', 'Música', 'Familia', 'Otro'];

const QUICK_GRADES = ['10', '9', '8', '7', 'MB', 'B'];

const TASK_STATUS_META: Record<TaskStatus, { label: string; solid: string }> = {
  done: { label: 'Listo', solid: 'var(--present-solid)' },
  in_progress: { label: 'En proceso', solid: 'var(--late-solid)' },
  pending: { label: 'Pendiente', solid: 'var(--border-strong)' },
};

function computeAverage(entries: Array<LinkedTaskEntry | undefined>): number | null {
  const nums = entries
    .map((e) => {
      if (!e?.grade) return NaN;
      const normalized = e.grade.replace(',', '.').trim();
      return /^\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
    })
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

export function TasksView({
  students,
  tasks,
  onCreateTask,
  onDeleteTask,
  onSetTaskStudentStatus,
  onSetTaskStudentGrade,
}: TasksViewProps) {
  const [viewMode, setViewMode] = useState<'tasks' | 'grades'>('tasks');
  const [showCreate, setShowCreate] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [sheetTab, setSheetTab] = useState<'grades' | 'delivery'>('grades');
  const [subjectFilter, setSubjectFilter] = useState('todas');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [subject, setSubject] = useState('Español');

  const availableSubjects = useMemo(() => {
    const s = new Set<string>();
    tasks.forEach((t) => s.add(t.subject));
    return Array.from(s);
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => subjectFilter === 'todas' || t.subject === subjectFilter);
  }, [tasks, subjectFilter]);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) || null,
    [tasks, activeTaskId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || getTodayKey(),
      subject,
    });
    setTitle('');
    setDescription('');
    setDueDate(getTodayKey());
    setShowCreate(false);
  };

  return (
    <div className="space-y-4 animate-fade-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Tareas y notas enlazadas a <span className="tabular-nums">{students.length}</span> alumnos
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)] lg:text-3xl">
            Tareas y notas
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-95"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Nueva tarea</span>
        </button>
      </div>

      {/* Main switch: Tareas vs Resumen de notas */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
        <button
          type="button"
          onClick={() => setViewMode('tasks')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
            viewMode === 'tasks'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span>Lista de tareas</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('grades')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
            viewMode === 'grades'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>Notas por alumno</span>
        </button>
      </div>

      <PeekingKittenRow
        avatars={['ginger', 'cream', 'blue']}
        caption="Califica cada tarea con su nota y comentario"
      />

      {viewMode === 'grades' ? (
        /* -------- STUDENT GRADES OVERVIEW -------- */
        students.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center">
            <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Sin estudiantes aún
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Agrega alumnos para ver aquí el resumen de sus notas y comentarios.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {students.map((st) => {
              const studentEntries = tasks.map((t) => ({
                task: t,
                entry: t.statuses[st.id],
              }));
              const gradedItems = studentEntries.filter((x) => Boolean(x.entry?.grade?.trim()));
              const avg = computeAverage(studentEntries.map((x) => x.entry));

              return (
                <section
                  key={st.id}
                  className="pink-card-ears rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  style={{ boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <KittenAvatar
                        avatar={st.avatar}
                        accessories={st.accessories}
                        alt={st.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {st.name}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                          {gradedItems.length} de {tasks.length} tareas con nota
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-2xl bg-[var(--accent-soft)] px-3 py-1.5 text-center">
                      <span className="block text-[10px] font-medium text-[var(--accent)]">
                        Promedio
                      </span>
                      <span className="font-display tabular-nums text-base font-bold leading-none text-[var(--text-primary)]">
                        {avg !== null ? avg : '—'}
                      </span>
                    </div>
                  </div>

                  {gradedItems.length > 0 ? (
                    <div className="mt-3 divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/65">
                      {gradedItems.map(({ task, entry }) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => {
                            setActiveTaskId(task.id);
                            setSheetTab('grades');
                          }}
                          className="flex w-full items-start justify-between gap-3 p-3 text-left hover:bg-[var(--bg-subtle)]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-[var(--accent)]">
                              {task.subject}
                            </p>
                            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {task.title}
                            </p>
                            {entry?.gradeComment && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                                {entry.gradeComment}
                              </p>
                            )}
                          </div>
                          <span className="tabular-nums shrink-0 rounded-xl bg-[var(--bg-surface)] px-2.5 py-1 text-sm font-bold text-[var(--text-primary)] shadow-xs">
                            {entry?.grade}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 rounded-2xl bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-muted)]">
                      Aún sin notas registradas. Abre una tarea para calificar a {st.name}.
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        )
      ) : (
        /* -------- TASK LIST -------- */
        <>
          {availableSubjects.length > 1 && (
            <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setSubjectFilter('todas')}
                className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
                  subjectFilter === 'todas'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Todas
              </button>
              {availableSubjects.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubjectFilter(sub)}
                  className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
                    subjectFilter === sub
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          {filteredTasks.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center">
              <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Aún no hay tareas creadas
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Crea una tarea (por ejemplo, Español) y podrás ponerle nota y comentario a cada niño.
              </p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)]"
              >
                <Plus className="h-4 w-4" />
                <span>Crear primera tarea</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
              {filteredTasks.map((task) => {
                const total = students.length;
                const gradedCount = students.filter((s) =>
                  Boolean(task.statuses[s.id]?.grade?.trim())
                ).length;
                const doneCount = students.filter(
                  (s) => task.statuses[s.id]?.status === 'done'
                ).length;
                const avg = computeAverage(students.map((s) => task.statuses[s.id]));
                const pct = total > 0 ? Math.round((gradedCount / total) * 100) : 0;

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      setActiveTaskId(task.id);
                      setSheetTab('grades');
                    }}
                    className="pink-card-ears flex w-full flex-col gap-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ boxShadow: 'var(--shadow-card)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--accent)]">{task.subject}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="capitalize">{formatFriendlyDate(task.dueDate)}</span>
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                          {task.title}
                        </h3>
                      </div>
                      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    </div>

                    {task.description && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {task.description}
                      </p>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {gradedCount} de {total} con nota
                          {avg !== null ? ` · Prom. ${avg}` : ''}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          {doneCount} entreg.
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Create Task Sheet */}
      <BottomSheet
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Nueva tarea con notas"
        subtitle="Se enlazará a toda tu lista de estudiantes para calificar"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Título de la tarea *</span>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Escribir su nombre, Pintar el gatito…"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Materia / Área</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              >
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Fecha</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Descripción o materiales (opcional)</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Escribir su nombre con lápiz grueso y colorear…"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </label>

          <button
            type="submit"
            className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
          >
            Crear tarea y abrir notas
          </button>
        </form>
      </BottomSheet>

      {/* Active Task Sheet: dedicated Notas list + Entrega checklist */}
      <BottomSheet
        open={Boolean(activeTask)}
        onClose={() => setActiveTaskId(null)}
        title={activeTask?.title || 'Tarea'}
        subtitle={
          activeTask
            ? `${activeTask.subject} · ${formatFriendlyDate(activeTask.dueDate)}`
            : ''
        }
        fullScreenMobile
      >
        {activeTask && (
          <div className="space-y-4">
            {activeTask.description && (
              <p className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeTask.description}
              </p>
            )}

            {/* Toggle between dedicated Grades view and Delivery checklist */}
            <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setSheetTab('grades')}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold ${
                  sheetTab === 'grades'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Notas y motivo</span>
              </button>
              <button
                type="button"
                onClick={() => setSheetTab('delivery')}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold ${
                  sheetTab === 'delivery'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Estado entrega</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="tabular-nums">
                {sheetTab === 'grades'
                  ? `${students.filter((s) => Boolean(activeTask.statuses[s.id]?.grade?.trim())).length} de ${students.length} calificados`
                  : `${students.filter((s) => activeTask.statuses[s.id]?.status === 'done').length} de ${students.length} completadas`}
                {sheetTab === 'grades' && (() => {
                  const avg = computeAverage(students.map((s) => activeTask.statuses[s.id]));
                  return avg !== null ? ` · Promedio ${avg}` : '';
                })()}
              </span>
              <button
                type="button"
                onClick={() => {
                  onDeleteTask(activeTask.id);
                  setActiveTaskId(null);
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 font-semibold text-[var(--absent-fg)] hover:bg-[var(--absent-bg)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>

            {students.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-6 text-center text-sm text-[var(--text-secondary)]">
                Agrega estudiantes para ingresar sus notas aquí.
              </p>
            ) : sheetTab === 'grades' ? (
              /* -------- DEDICATED GRADES-ONLY LIST (no attendance, just nota + why) -------- */
              <div className="space-y-3">
                {students.map((st) => {
                  const entry = activeTask.statuses[st.id] || { status: 'pending' as TaskStatus };
                  return (
                    <div
                      key={st.id}
                      className="space-y-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <KittenAvatar
                            avatar={st.avatar}
                            accessories={st.accessories}
                            alt={st.name}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {st.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">{st.group}</p>
                          </div>
                        </div>

                        <label className="flex shrink-0 flex-col items-end">
                          <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                            Nota
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={entry.grade || ''}
                            onChange={(e) =>
                              onSetTaskStudentGrade(activeTask.id, st.id, {
                                grade: e.target.value,
                              })
                            }
                            placeholder="—"
                            aria-label={`Nota de ${st.name}`}
                            className="tabular-nums h-10 w-16 rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)]/70 px-2 text-center text-sm font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                          />
                        </label>
                      </div>

                      {/* Quick preschool grade buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-medium text-[var(--text-muted)]">
                          Rápida:
                        </span>
                        {QUICK_GRADES.map((g) => {
                          const selected = entry.grade === g;
                          return (
                            <button
                              key={g}
                              type="button"
                              onClick={() =>
                                onSetTaskStudentGrade(activeTask.id, st.id, {
                                  grade: selected ? '' : g,
                                })
                              }
                              className={`tabular-nums min-h-[28px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                                  : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {g}
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        rows={2}
                        value={entry.gradeComment || ''}
                        onChange={(e) =>
                          onSetTaskStudentGrade(activeTask.id, st.id, {
                            gradeComment: e.target.value,
                          })
                        }
                        placeholder={`¿Por qué su nota? (ej. escribió muy bien su nombre, necesita apoyo en trazos…)`}
                        className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              /* -------- DELIVERY CHECKLIST -------- */
              <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {students.map((st) => {
                  const entry = activeTask.statuses[st.id] || { status: 'pending' as TaskStatus };
                  return (
                    <div key={st.id} className="space-y-2.5 p-3.5">
                      <div className="flex items-center gap-3">
                        <KittenAvatar
                          avatar={st.avatar}
                          accessories={st.accessories}
                          alt={st.name}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {st.name}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">{st.group}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(['done', 'in_progress', 'pending'] as TaskStatus[]).map((statusKey) => {
                          const active = entry.status === statusKey;
                          const meta = TASK_STATUS_META[statusKey];
                          return (
                            <button
                              key={statusKey}
                              type="button"
                              onClick={() =>
                                onSetTaskStudentStatus(
                                  activeTask.id,
                                  st.id,
                                  statusKey,
                                  entry.note
                                )
                              }
                              aria-pressed={active}
                              className="min-h-[40px] whitespace-nowrap rounded-xl border text-xs font-semibold transition-all"
                              style={{
                                backgroundColor: active ? meta.solid : 'var(--bg-subtle)',
                                borderColor: active ? meta.solid : 'var(--border-hairline)',
                                color: active ? '#ffffff' : 'var(--text-secondary)',
                              }}
                            >
                              {meta.label}
                            </button>
                          );
                        })}
                      </div>

                      <input
                        type="text"
                        value={entry.note || ''}
                        onChange={(e) =>
                          onSetTaskStudentStatus(
                            activeTask.id,
                            st.id,
                            entry.status,
                            e.target.value
                          )
                        }
                        placeholder="Nota opcional (ej. olvidó crayones, muy bonito…)"
                        className="min-h-[38px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
