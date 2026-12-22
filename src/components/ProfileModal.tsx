import { useEffect, useState } from 'react';
import { Check, School, Sparkles } from 'lucide-react';
import { KittenAvatarId, TeacherProfile } from '../types';
import { KITTEN_AVATARS } from '../lib/kittens';
import { BottomSheet } from './BottomSheet';
import { KittenAvatar } from './KittenAvatar';
import { KittenEarCorner, PawPrint } from './KittenDecorations';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile?: TeacherProfile;
  classroomName: string;
  schoolYear: string;
  onSave: (payload: {
    profile: TeacherProfile;
    classroomName: string;
    schoolYear: string;
  }) => void;
}

const TITLE_OPTIONS = ['Lic.', 'Prof.', 'Mtra.', 'Miss', 'Tía', 'Educ.', ''];
const SHIFT_OPTIONS: Array<'Mañana' | 'Tarde' | 'Completa'> = ['Mañana', 'Tarde', 'Completa'];

export function ProfileModal({
  open,
  onClose,
  profile,
  classroomName,
  schoolYear,
  onSave,
}: ProfileModalProps) {
  const [titlePrefix, setTitlePrefix] = useState(profile?.titlePrefix ?? 'Lic.');
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [avatar, setAvatar] = useState<KittenAvatarId>(profile?.avatar ?? 'calico');
  const [schoolName, setSchoolName] = useState(profile?.schoolName ?? '');
  const [group, setGroup] = useState(classroomName);
  const [year, setYear] = useState(schoolYear);
  const [shift, setShift] = useState<'Mañana' | 'Tarde' | 'Completa'>(profile?.shift ?? 'Mañana');
  const [motto, setMotto] = useState(profile?.motto ?? 'Educar con cariño y paciencia');

  useEffect(() => {
    if (!open) return;
    setTitlePrefix(profile?.titlePrefix ?? 'Lic.');
    setFullName(profile?.fullName ?? '');
    setAvatar(profile?.avatar ?? 'calico');
    setSchoolName(profile?.schoolName ?? '');
    setGroup(classroomName);
    setYear(schoolYear);
    setShift(profile?.shift ?? 'Mañana');
    setMotto(profile?.motto ?? 'Educar con cariño y paciencia');
  }, [open, profile, classroomName, schoolYear]);

  const previewName = fullName.trim()
    ? `${titlePrefix ? `${titlePrefix} ` : ''}${fullName.trim()}`
    : `${titlePrefix ? `${titlePrefix} ` : ''}Tu Nombre`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    onSave({
      profile: {
        created: true,
        titlePrefix,
        fullName: fullName.trim(),
        avatar,
        schoolName: schoolName.trim() || undefined,
        shift,
        motto: motto.trim() || undefined,
      },
      classroomName: group.trim() || 'Sala Gatitos',
      schoolYear: year.trim() || '2027',
    });
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={profile?.created ? 'Mi perfil de maestra' : 'Crear tu perfil'}
      subtitle="Personaliza tu nombre, título (ej. Lic.) y tu gatito"
      fullScreenMobile
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Live Teacher Badge Preview */}
        <div className="relative pt-3">
          <KittenEarCorner className="absolute right-5 top-0 h-7 w-16" />
          <div className="flex items-center gap-3.5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] p-4">
            <KittenAvatar avatar={avatar} alt="Tu gatito de perfil" size="lg" className="ring-2 ring-[var(--bg-surface)]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
                <PawPrint className="h-3 w-3" />
                <span>{profile?.created ? 'Perfil activo' : 'Vista previa de tu perfil'}</span>
              </div>
              <p className="font-display truncate text-xl font-semibold text-[var(--text-primary)]">
                {previewName}
              </p>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {group || 'Sala Gatitos'}
                {schoolName ? ` · ${schoolName}` : ''}
                {` · ${shift}`}
              </p>
            </div>
          </div>
        </div>

        {/* Kitten Picker */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">
            Elige tu gatito de perfil
          </span>
          <div className="grid grid-cols-5 gap-2">
            {KITTEN_AVATARS.map((k) => {
              const selected = avatar === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setAvatar(k.id)}
                  aria-label={k.label}
                  aria-pressed={selected}
                  className={`rounded-2xl p-1 transition-all ${
                    selected
                      ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <KittenAvatar avatar={k.id} alt={k.label} size="md" className="aspect-square h-auto w-full" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Title prefix chips */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">
            Título delante de tu nombre
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TITLE_OPTIONS.map((opt) => {
              const active = titlePrefix === opt;
              return (
                <button
                  key={opt || 'none'}
                  type="button"
                  onClick={() => setTitlePrefix(opt)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt || 'Sin título'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Name */}
        <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>Tu nombre *</span>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ej. María González"
            className="min-h-[46px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
          />
        </label>

        {/* School */}
        <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <School className="h-3.5 w-3.5" />
            <span>Centro educativo o jardín (opcional)</span>
          </span>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="Ej. Jardín Mis Pequeños Gatitos"
            className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
          />
        </label>

        {/* Group + Year */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Grupo / Sala</span>
            <input
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="Sala Gatitos"
              className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Año lectivo</span>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2027"
              className="tabular-nums min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>

        {/* Shift */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--text-secondary)]">Turno</span>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            {SHIFT_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setShift(opt)}
                className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                  shift === opt
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Personal motto */}
        <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Frase o lema (opcional)</span>
          </span>
          <input
            type="text"
            value={motto}
            onChange={(e) => setMotto(e.target.value)}
            placeholder="Ej. Educar con cariño y paciencia"
            className="min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
          />
        </label>

        <button
          type="submit"
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-95"
        >
          <Check className="h-4 w-4" />
          <span>{profile?.created ? 'Guardar cambios del perfil' : 'Crear mi perfil'}</span>
        </button>
      </form>
    </BottomSheet>
  );
}
