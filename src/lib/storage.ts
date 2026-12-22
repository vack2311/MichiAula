import { ClassroomData, ThemeMode } from '../types';

const DATA_STORAGE_KEY = 'michiau_classroom_data_v2';
const LEGACY_STORAGE_KEY = 'michiau_classroom_data_v1';
const THEME_STORAGE_KEY = 'michiau_theme_v1';

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'white' || saved === 'pink' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'pink';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      theme === 'dark' ? '#131315' : theme === 'white' ? '#FAF8F5' : '#FAF1F4'
    );
  }
}

function buildCleanClassroom(): ClassroomData {
  // Starts with zero preloaded students so the teacher adds her own real roster
  // (by scanning a photo of her list, pasting names, or adding one by one).
  const schedule: ClassroomData['schedule'] = [
    { id: 'sch_1', time: '08:00', title: 'Bienvenida y pase de lista', detail: 'Canción de saludo y calendario' },
    { id: 'sch_2', time: '08:30', title: 'Rincón de lectura', detail: 'Cuento ilustrado del día' },
    { id: 'sch_3', time: '09:15', title: 'Actividad de planificación', detail: 'Arte, motricidad o juegos de conteo' },
    { id: 'sch_4', time: '10:00', title: 'Merienda y recreo', detail: 'Lavado de manos y juego libre' },
    { id: 'sch_5', time: '11:00', title: 'Música y expresión corporal', detail: 'Rondas y despedida' },
  ];

  // Carry over teacher profile / uploaded PDFs / custom notes if upgrading from v1
  let legacyProfile: ClassroomData['profile'];
  let legacyPlans: ClassroomData['plans'] = [];
  let legacyClassroom = 'Sala Gatitos';
  let legacyTeacher = 'Maestra';
  let legacyYear = '2027';

  try {
    const rawOld = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawOld) {
      const old = JSON.parse(rawOld) as Partial<ClassroomData>;
      if (old.profile) legacyProfile = old.profile;
      if (Array.isArray(old.plans)) legacyPlans = old.plans;
      if (old.classroomName) legacyClassroom = old.classroomName;
      if (old.teacherName) legacyTeacher = old.teacherName;
      if (old.schoolYear) legacyYear = old.schoolYear;
    }
  } catch {
    // ignore
  }

  return {
    classroomName: legacyClassroom,
    teacherName: legacyTeacher,
    schoolYear: legacyYear,
    profile: legacyProfile,
    students: [],
    attendance: {},
    savedLists: {},
    tasks: [],
    plans: legacyPlans,
    events: [],
    schedule,
    notes: [],
  };
}

export function loadClassroomData(): ClassroomData {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClassroomData;
      if (parsed && Array.isArray(parsed.students)) {
        return {
          classroomName: parsed.classroomName || 'Sala Gatitos',
          teacherName: parsed.teacherName || 'Maestra',
          schoolYear: parsed.schoolYear || '2027',
          profile: parsed.profile,
          students: parsed.students,
          attendance: parsed.attendance || {},
          savedLists: parsed.savedLists || {},
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          plans: Array.isArray(parsed.plans) ? parsed.plans : [],
          events: Array.isArray(parsed.events) ? parsed.events : [],
          schedule: Array.isArray(parsed.schedule) ? parsed.schedule : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        };
      }
    }
  } catch {
    // fall back to clean classroom
  }
  const clean = buildCleanClassroom();
  saveClassroomData(clean);
  return clean;
}

export function saveClassroomData(data: ClassroomData): void {
  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage quota guard
  }
}

export function formatTeacherDisplayName(data: ClassroomData): string {
  const p = data.profile;
  if (p?.created && p.fullName.trim()) {
    const prefix = p.titlePrefix.trim();
    return prefix ? `${prefix} ${p.fullName.trim()}` : p.fullName.trim();
  }
  return data.teacherName || 'Maestra';
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
