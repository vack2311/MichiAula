import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronRight,
  ListPlus,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  KittenAccessories,
  KittenAvatarId,
  Student,
  StudentComment,
} from '../types';
import { KITTEN_AVATARS, pickKittenAvatar } from '../lib/kittens';
import { formatShortTimestamp } from '../lib/dates';
import { createId } from '../lib/storage';
import { KittenAccessoryCustomizer, KittenAvatar } from './KittenAvatar';
import { BottomSheet } from './BottomSheet';
import { PeekingKittenRow } from './KittenDecorations';

interface StudentsViewProps {
  students: Student[];
  defaultGroup: string;
  openBulkSignal?: number;
  onAddStudent: (student: Omit<Student, 'id' | 'createdAt' | 'comments'>) => void;
  onBulkAddStudents: (names: string[], groupName: string) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onDeleteStudent: (studentId: string) => void;
  onClearExamples: () => void;
  onLoadExamples: () => void;
  onAddComment: (studentId: string, comment: Omit<StudentComment, 'id' | 'createdAt'>) => void;
  onDeleteComment: (studentId: string, commentId: string) => void;
  onOpenScan: () => void;
}

const COMMENT_CATEGORIES: Array<{
  id: StudentComment['category'];
  label: string;
}> = [
  { id: 'general', label: 'General' },
  { id: 'logro', label: 'Logro' },
  { id: 'apoyo', label: 'Apoyo' },
  { id: 'familia', label: 'Familia' },
];

export function StudentsView({
  students,
  defaultGroup,
  openBulkSignal,
  onAddStudent,
  onBulkAddStudents,
  onUpdateStudent,
  onDeleteStudent,
  onClearExamples,
  onLoadExamples,
  onAddComment,
  onDeleteComment,
  onOpenScan,
}: StudentsViewProps) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('todos');
  const [showAdd, setShowAdd] = useState(false);
  const [addMode, setAddMode] = useState<'single' | 'bulk'>('single');
  const [bulkText, setBulkText] = useState('');
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmCardDeleteId, setConfirmCardDeleteId] = useState<string | null>(null);
  const [confirmClearExamples, setConfirmClearExamples] = useState(false);

  useEffect(() => {
    if (openBulkSignal && openBulkSignal > 0) {
      setAddMode('bulk');
      setShowAdd(true);
    }
  }, [openBulkSignal]);

  // Add student form state
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState(defaultGroup);
  const [newAvatar, setNewAvatar] = useState<KittenAvatarId>(() => pickKittenAvatar(students.length));
  const [newAccessories, setNewAccessories] = useState<KittenAccessories>({
    glasses: 'none',
    hat: 'none',
    extra: 'none',
  });
  const [newGuardian, setNewGuardian] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newBirthday, setNewBirthday] = useState('');
  const [newAllergies, setNewAllergies] = useState('');

  // New comment state inside active student sheet
  const [commentText, setCommentText] = useState('');
  const [commentCategory, setCommentCategory] = useState<StudentComment['category']>('general');

  const exampleCount = useMemo(
    () => students.filter((s) => s.isExample).length,
    [students]
  );

  const groups = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.group.trim()) set.add(s.group.trim());
    });
    return Array.from(set);
  }, [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesGroup = groupFilter === 'todos' || s.group === groupFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        s.comments.some((c) => c.text.toLowerCase().includes(q));
      return matchesGroup && matchesQuery;
    });
  }, [students, query, groupFilter]);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || null,
    [students, activeStudentId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddStudent({
      name: newName.trim(),
      group: newGroup.trim() || defaultGroup,
      avatar: newAvatar,
      accessories: newAccessories,
      guardianName: newGuardian.trim() || undefined,
      guardianPhone: newPhone.trim() || undefined,
      birthday: newBirthday || undefined,
      allergies: newAllergies.trim() || undefined,
    });
    setNewName('');
    setNewGuardian('');
    setNewPhone('');
    setNewBirthday('');
    setNewAllergies('');
    setNewAccessories({ glasses: 'none', hat: 'none', extra: 'none' });
    setNewAvatar(pickKittenAvatar(students.length + 1));
    setShowAdd(false);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !commentText.trim()) return;
    onAddComment(activeStudent.id, {
      text: commentText.trim(),
      category: commentCategory,
    });
    setCommentText('');
  };

  return (
    <div className="space-y-4 animate-fade-soft">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            {students.length} {students.length === 1 ? 'estudiante registrado' : 'estudiantes registrados'}
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-semibold text-[var(--text-primary)] lg:text-3xl">
            Estudiantes y gatitos
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenScan}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Camera className="h-4 w-4 shrink-0" />
            <span>Escanear foto</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setNewGroup(defaultGroup);
              setNewAvatar(pickKittenAvatar(students.length));
              setNewAccessories({ glasses: 'none', hat: 'none', extra: 'none' });
              setShowAdd(true);
            }}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-95"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Agregar</span>
          </button>
        </div>
      </div>

      <PeekingKittenRow
        avatars={['siamese', 'ragdoll', 'spotted', 'tuxedo']}
        caption="12 gatitos con lentes, gorros y accesorios"
      />

      {/* Friendly example roster notice with 1-tap delete */}
      {exampleCount > 0 && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--accent-soft)]/70 p-3">
          {confirmClearExamples ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                ¿Borrar los {exampleCount} alumnos de ejemplo?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearExamples(false)}
                  className="min-h-[34px] rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearExamples();
                    setConfirmClearExamples(false);
                  }}
                  className="min-h-[34px] rounded-xl bg-[var(--absent-solid)] px-3 text-xs font-semibold text-white"
                >
                  Sí, borrar ejemplos
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs leading-snug text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  Incluye {exampleCount} alumnos de ejemplo
                </span>{' '}
                para que pruebes. Toca uno para personalizar su gatito o bórralos cuando quieras.
              </p>
              <button
                type="button"
                onClick={() => setConfirmClearExamples(true)}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--absent-solid)]/30 bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--absent-fg)] hover:bg-[var(--absent-bg)]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Borrar ejemplos</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search & Group Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar estudiante o comentario…"
            className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {groups.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setGroupFilter('todos')}
              className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
                groupFilter === 'todos'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Todos
            </button>
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`min-h-[36px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold ${
                  groupFilter === g
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Roster Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-10 text-center">
          <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {students.length === 0 ? 'Tu lista está vacía' : 'Sin coincidencias'}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {students.length === 0
              ? 'Agrega a tus estudiantes manualmente, escanea una foto o carga ejemplos para explorar.'
              : 'Prueba con otro nombre o borra el filtro de búsqueda.'}
          </p>
          {students.length === 0 && (
            <button
              type="button"
              onClick={onLoadExamples}
              className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Cargar alumnos de ejemplo</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          {filtered.map((student) => {
            const latestComment = student.comments[0];
            const isConfirming = confirmCardDeleteId === student.id;
            return (
              <div
                key={student.id}
                className="pink-card-ears rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 transition-colors"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStudentId(student.id);
                      setConfirmDeleteId(null);
                      setCommentText('');
                    }}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <KittenAvatar
                      avatar={student.avatar}
                      accessories={student.accessories}
                      alt={student.name}
                      size="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
                          {student.name}
                        </h3>
                        {student.isExample && (
                          <span className="shrink-0 rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                            Ejemplo
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                        {student.group}
                        <span aria-hidden="true"> · </span>
                        {student.comments.length}{' '}
                        {student.comments.length === 1 ? 'comentario' : 'comentarios'}
                        {student.allergies ? ` · Alergia: ${student.allergies}` : ''}
                      </p>
                      {latestComment ? (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          “{latestComment.text}”
                        </p>
                      ) : (
                        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                          Toca para personalizar su gatito o anotar comentarios.
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStudentId(student.id);
                        setConfirmDeleteId(null);
                        setCommentText('');
                      }}
                      aria-label={`Abrir expediente de ${student.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmCardDeleteId(isConfirming ? null : student.id)
                      }
                      aria-label={`Eliminar a ${student.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--absent-bg)] hover:text-[var(--absent-fg)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isConfirming && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl bg-[var(--absent-bg)] px-3 py-2">
                    <span className="truncate text-xs font-medium text-[var(--absent-fg)]">
                      ¿Borrar a {student.name}?
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmCardDeleteId(null)}
                        className="min-h-[30px] rounded-lg bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)]"
                      >
                        No
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteStudent(student.id);
                          setConfirmCardDeleteId(null);
                        }}
                        className="min-h-[30px] rounded-lg bg-[var(--absent-solid)] px-2.5 text-[11px] font-semibold text-white"
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Student Sheet (Single or Bulk List) */}
      <BottomSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title={addMode === 'bulk' ? 'Agregar varios estudiantes' : 'Nuevo estudiante'}
        subtitle={
          addMode === 'bulk'
            ? 'Escribe o pega un nombre por línea'
            : 'Elige su gatito, accesorios y datos básicos'
        }
        fullScreenMobile
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setAddMode('single')}
              className={`min-h-[38px] rounded-xl text-xs font-semibold ${
                addMode === 'single'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Uno por uno
            </button>
            <button
              type="button"
              onClick={() => setAddMode('bulk')}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl text-xs font-semibold ${
                addMode === 'bulk'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <ListPlus className="h-3.5 w-3.5" />
              <span>Varios a la vez</span>
            </button>
          </div>

          {addMode === 'bulk' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const names = bulkText
                  .split(/\r?\n|,/)
                  .map((n) => n.replace(/^\s*\d+[.)\-–]\s*/, '').trim())
                  .filter(Boolean);
                if (names.length === 0) return;
                onBulkAddStudents(names, newGroup.trim() || defaultGroup);
                setBulkText('');
                setShowAdd(false);
              }}
              className="space-y-4"
            >
              <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Grupo / Sala</span>
                <input
                  type="text"
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                  className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Lista de nombres (uno por renglón)</span>
                <textarea
                  rows={8}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'Fernando\nFernanda\nMario\nMaría\nJulián'}
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)]"
                />
              </label>

              <button
                type="submit"
                disabled={!bulkText.trim()}
                className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-50"
              >
                Agregar lista a MichiAula
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  Elige uno de los 12 gatitos
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {KITTEN_AVATARS.map((k) => {
                    const selected = newAvatar === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setNewAvatar(k.id)}
                        aria-label={k.label}
                        aria-pressed={selected}
                        className={`rounded-2xl p-1 transition-all ${
                          selected
                            ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <KittenAvatar
                          avatar={k.id}
                          alt={k.label}
                          size="md"
                          className="aspect-square h-auto w-full"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <KittenAccessoryCustomizer
                avatar={newAvatar}
                value={newAccessories}
                onChange={setNewAccessories}
              />

              <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Nombre completo *</span>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej. Ana Lucía Castro"
                  className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Grupo / Sala</span>
                  <input
                    type="text"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Cumpleaños</span>
                  <input
                    type="date"
                    value={newBirthday}
                    onChange={(e) => setNewBirthday(e.target.value)}
                    className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Encargado/a</span>
                  <input
                    type="text"
                    value={newGuardian}
                    onChange={(e) => setNewGuardian(e.target.value)}
                    placeholder="Nombre de mamá o papá"
                    className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Teléfono</span>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Ej. 555-0123"
                    className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Alergias o cuidados (opcional)</span>
                <input
                  type="text"
                  value={newAllergies}
                  onChange={(e) => setNewAllergies(e.target.value)}
                  placeholder="Ej. Sin lácteos, usa inhalador…"
                  className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                />
              </label>

              <button
                type="submit"
                className="min-h-[50px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)]"
              >
                Guardar estudiante
              </button>
            </form>
          )}
        </div>
      </BottomSheet>

      {/* Active Student Profile & Comments Sheet */}
      <BottomSheet
        open={Boolean(activeStudent)}
        onClose={() => setActiveStudentId(null)}
        title={activeStudent?.name || 'Estudiante'}
        subtitle={activeStudent ? `${activeStudent.group} · Expediente y gatito` : ''}
        fullScreenMobile
      >
        {activeStudent && (
          <div className="space-y-5">
            {/* Avatar picker + accessories */}
            <div className="space-y-3.5">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  Diseño del gatito (12 opciones)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {KITTEN_AVATARS.map((k) => {
                    const selected = activeStudent.avatar === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => onUpdateStudent(activeStudent.id, { avatar: k.id })}
                        aria-label={k.label}
                        aria-pressed={selected}
                        className={`rounded-2xl p-1 transition-all ${
                          selected
                            ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <KittenAvatar
                          avatar={k.id}
                          alt={k.label}
                          size="md"
                          className="aspect-square h-auto w-full"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <KittenAccessoryCustomizer
                avatar={activeStudent.avatar}
                value={activeStudent.accessories || {}}
                onChange={(nextAcc) =>
                  onUpdateStudent(activeStudent.id, { accessories: nextAcc })
                }
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Nombre</span>
                  <input
                    type="text"
                    value={activeStudent.name}
                    onChange={(e) => onUpdateStudent(activeStudent.id, { name: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Grupo / Sala</span>
                  <input
                    type="text"
                    value={activeStudent.group}
                    onChange={(e) => onUpdateStudent(activeStudent.id, { group: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Encargado/a</span>
                  <input
                    type="text"
                    value={activeStudent.guardianName || ''}
                    onChange={(e) => onUpdateStudent(activeStudent.id, { guardianName: e.target.value })}
                    placeholder="Nombre de familia"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Teléfono</span>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={activeStudent.guardianPhone || ''}
                      onChange={(e) => onUpdateStudent(activeStudent.id, { guardianPhone: e.target.value })}
                      placeholder="555-0000"
                      className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                    />
                    {activeStudent.guardianPhone && (
                      <a
                        href={`tel:${activeStudent.guardianPhone}`}
                        aria-label="Llamar al encargado"
                        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Cumpleaños</span>
                  <input
                    type="date"
                    value={activeStudent.birthday || ''}
                    onChange={(e) => onUpdateStudent(activeStudent.id, { birthday: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Alergias / cuidados</span>
                  <input
                    type="text"
                    value={activeStudent.allergies || ''}
                    onChange={(e) => onUpdateStudent(activeStudent.id, { allergies: e.target.value })}
                    placeholder="Ninguna"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </label>
              </div>
            </div>

            {/* Comments section */}
            <div className="border-t border-[var(--border-hairline)] pt-5">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Comentarios y observaciones
              </h3>

              <form onSubmit={handlePostComment} className="mt-3 space-y-2.5">
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                  {COMMENT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCommentCategory(cat.id)}
                      className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                        commentCategory === cat.id
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Escribe un avance, logro, recordatorio o nota para la familia…"
                  className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
                />

                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="min-h-[46px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-fg)] disabled:opacity-50"
                >
                  Guardar comentario
                </button>
              </form>

              <div className="mt-4 divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                {activeStudent.comments.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
                    Aún no hay comentarios para {activeStudent.name}.
                  </p>
                ) : (
                  activeStudent.comments.map((comment) => {
                    const catLabel =
                      COMMENT_CATEGORIES.find((c) => c.id === comment.category)?.label || 'General';
                    return (
                      <div key={comment.id} className="flex items-start justify-between gap-3 p-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[var(--text-secondary)]">
                            {catLabel}
                            <span aria-hidden="true"> · </span>
                            <span className="tabular-nums">{formatShortTimestamp(comment.createdAt)}</span>
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                            {comment.text}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteComment(activeStudent.id, comment.id)}
                          aria-label="Eliminar comentario"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--absent-fg)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Delete student */}
            <div className="border-t border-[var(--border-hairline)] pt-4">
              {confirmDeleteId === activeStudent.id ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--absent-bg)] p-3">
                  <span className="text-xs font-medium text-[var(--absent-fg)]">
                    ¿Eliminar a {activeStudent.name}?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[38px] rounded-xl bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteStudent(activeStudent.id);
                        setActiveStudentId(null);
                      }}
                      className="min-h-[38px] rounded-xl bg-[var(--absent-solid)] px-3 text-xs font-semibold text-white"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(activeStudent.id)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3 text-xs font-semibold text-[var(--absent-fg)] hover:bg-[var(--absent-bg)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Quitar estudiante de la lista</span>
                </button>
              )}
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

// Re-export createId convenience if needed by parent
export { createId };
