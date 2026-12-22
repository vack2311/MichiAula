import { useMemo, useState } from 'react';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { LinkedTask, Student, TaskStatus } from '../types';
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
}

const SUBJECTS = ['Arte', 'Lenguaje', 'Motricidad', 'Matemáticas', 'Música', 'Familia', 'Otro'];

const TASK_STATUS_META: Record<TaskStatus, { label: string; solid: string }> = {
  done: { label: 'Listo', solid: 'var(--present-solid)' },
  in_progress: { label: 'En proceso', solid: 'var(--late-solid)' },
  pending: { label: 'Pendiente', solid: 'var(--border-strong)' },
};

export function TasksView({
  students,
  tasks,
  onCreateTask,
  onDeleteTask,
  onSetTaskStudentStatus,
}: TasksViewProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState('todas');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [subject, setSubject] = useState('Arte');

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
    <div className="space-y-5 animate-fade-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Enlazadas automáticamente a los <span className="tabular-nums">{students.length}</span> estudiantes
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)] lg:text-3xl">
            Listas de tareas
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

      <PeekingKittenRow
        avatars={['ginger', 'black', 'calico']}
        caption="Tareas enlazadas con todos tus alumnos"
      />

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
            Crea una actividad y quedará enlazada con toda tu lista de estudiantes para marcar quién la entregó.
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
            const doneCount = students.filter((s) => task.statuses[s.id]?.status === 'done').length;
            const inProgressCount = students.filter(
              (s) => task.statuses[s.id]?.status === 'in_progress'
            ).length;
            const total = students.length;
            const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => setActiveTaskId(task.id)}
                className="flex w-full flex-col gap-3 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-secondary)]">
                      {task.subject}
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
                    <span className="font-medium text-[var(--text-primary)]">
                      {doneCount} de {total} listas
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {inProgressCount > 0 ? `${inProgressCount} en proceso · ` : ''}
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--present-solid)' }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Create Task Sheet */}
      <BottomSheet
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Nueva lista de tarea"
        subtitle="Se enlazará automáticamente con todos tus estudiantes"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Título de la tarea o actividad *</span>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Pintar el gatito con acuarelas"
              className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Área</span>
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
              placeholder="Instrucciones breves o materiales que deben traer…"
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </label>

          <button
            type="submit"
            className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
          >
            Crear lista enlazada
          </button>
        </form>
      </BottomSheet>

      {/* Active Task Checklist Sheet */}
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
              <p className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {activeTask.description}
              </p>
            )}

            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="tabular-nums">
                {students.filter((s) => activeTask.statuses[s.id]?.status === 'done').length} de{' '}
                {students.length} completadas
              </span>
              <button
                type="button"
                onClick={() => {
                  onDeleteTask(activeTask.id);
                  setActiveTaskId(null);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 font-semibold text-[var(--absent-fg)] hover:bg-[var(--absent-bg)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar tarea</span>
              </button>
            </div>

            {students.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-6 text-center text-sm text-[var(--text-secondary)]">
                Agrega estudiantes para enlazarlos a esta tarea.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {students.map((st) => {
                  const entry = activeTask.statuses[st.id] || { status: 'pending' as TaskStatus };
                  return (
                    <div key={st.id} className="space-y-2.5 p-3.5">
                      <div className="flex items-center gap-3">
                        <KittenAvatar avatar={st.avatar} alt={st.name} size="sm" />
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
