import {
  ClassroomData,
  LinkedTask,
  MultiYearStore,
  ScheduleBlock,
  Student,
  ThemeMode,
  YearArchiveData,
} from '../types';
import { getTodayKey } from './dates';

const MULTI_YEAR_STORAGE_KEY = 'michiau_classroom_years_v1';
const LEGACY_V3_KEY = 'michiau_classroom_data_v3';
const LEGACY_V2_KEY = 'michiau_classroom_data_v2';
const LEGACY_V1_KEY = 'michiau_classroom_data_v1';
const THEME_STORAGE_KEY = 'michiau_theme_v1';

export const DEFAULT_YEARS = ['2027', '2028', '2029', '2030'];

export const TEACHERS_DAY_PRESETS: Array<{ date: string; label: string }> = [
  { date: '05-15', label: '15 de mayo (MX · CO · GT)' },
  { date: '06-22', label: '22 de junio (SV)' },
  { date: '06-29', label: '29 de junio (NI)' },
  { date: '07-06', label: '6 de julio (PE)' },
  { date: '09-11', label: '11 de sept. (AR · Panam.)' },
  { date: '09-17', label: '17 de sept. (HN)' },
  { date: '10-05', label: '5 de oct. (Día Mundial)' },
  { date: '10-16', label: '16 de oct. (CL)' },
  { date: '11-22', label: '22 de nov. (CR)' },
  { date: '11-27', label: '27 de nov. (ES)' },
  { date: '12-01', label: '1 de dic. (PA)' },
];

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

export function defaultSchedule(): ScheduleBlock[] {
  return [
    { id: 'sch_1', time: '08:00', title: 'Bienvenida y pase de lista', detail: 'Canción de saludo y calendario' },
    { id: 'sch_2', time: '08:30', title: 'Rincón de lectura', detail: 'Cuento ilustrado del día' },
    { id: 'sch_3', time: '09:15', title: 'Actividad de planificación', detail: 'Arte, motricidad o juegos de conteo' },
    { id: 'sch_4', time: '10:00', title: 'Merienda y recreo', detail: 'Lavado de manos y juego libre' },
    { id: 'sch_5', time: '11:00', title: 'Música y expresión corporal', detail: 'Rondas y despedida' },
  ];
}

/**
 * Sample preschool roster tagged with `isExample: true` so the teacher can
 * explore right away and delete them individually or all at once.
 */
export function buildExampleStudents(groupName = 'Sala Gatitos', year = '2027'): Student[] {
  const now = new Date().toISOString();
  const baseYear = Number(year) || 2027;
  return [
    {
      id: 'ex_sofia',
      name: 'Sofía Martínez',
      group: groupName,
      avatar: 'calico',
      accessories: { glasses: 'heart', extra: 'bow' },
      birthday: `${baseYear - 4}-02-14`,
      guardianName: 'Carmen López',
      guardianPhone: '555-0142',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_1',
          text: 'Muy atenta en la hora del cuento y le encanta compartir crayones.',
          category: 'logro',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
    {
      id: 'ex_mateo',
      name: 'Mateo Rivera',
      group: groupName,
      avatar: 'ginger',
      accessories: { glasses: 'round', hat: 'cap' },
      birthday: `${baseYear - 5}-06-21`,
      guardianName: 'Jorge Rivera',
      guardianPhone: '555-0188',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_2',
          text: 'Ya escribe las vocales sin ayuda. Seguir reforzando tijeras.',
          category: 'general',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
    {
      id: 'ex_valentina',
      name: 'Valentina Gómez',
      group: groupName,
      avatar: 'siamese',
      accessories: { hat: 'beret', extra: 'flower' },
      birthday: `${baseYear - 4}-05-10`,
      guardianName: 'Laura Gómez',
      guardianPhone: '555-0124',
      allergies: 'Sin maní',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_3',
          text: 'Excelente avance en trazos suaves y pintura con acuarela.',
          category: 'logro',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
    {
      id: 'ex_julian',
      name: 'Julián Torres',
      group: groupName,
      avatar: 'tuxedo',
      accessories: { glasses: 'square', extra: 'bowtie' },
      birthday: `${baseYear - 5}-09-03`,
      guardianName: 'Andrea Torres',
      guardianPhone: '555-0165',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_4',
          text: 'Avisar a mamá si tiene tos leve durante la merienda.',
          category: 'familia',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
    {
      id: 'ex_camila',
      name: 'Camila Navarro',
      group: groupName,
      avatar: 'ragdoll',
      accessories: { hat: 'beanie', extra: 'scarf' },
      birthday: `${baseYear - 4}-12-18`,
      guardianName: 'Daniela Navarro',
      guardianPhone: '555-0197',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_5',
          text: 'Necesita un poquito más de tiempo para terminar los recortes.',
          category: 'apoyo',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
    {
      id: 'ex_diego',
      name: 'Diego Herrera',
      group: groupName,
      avatar: 'spotted',
      accessories: { glasses: 'sun', hat: 'straw' },
      birthday: `${baseYear - 5}-03-27`,
      guardianName: 'Paola Herrera',
      guardianPhone: '555-0173',
      isExample: true,
      comments: [
        {
          id: 'ex_cm_6',
          text: 'Líder alegre en las canciones y juegos del patio.',
          category: 'logro',
          createdAt: now,
        },
      ],
      createdAt: now,
    },
  ];
}

export function buildExampleTask(students: Student[]): LinkedTask {
  const today = getTodayKey();
  const sampleGrades: Record<string, { grade: string; gradeComment: string; status: 'done' | 'in_progress' | 'pending' }> = {
    ex_sofia: { status: 'done', grade: '10', gradeComment: 'Escribió su nombre completo con letra muy clara y ordenada.' },
    ex_mateo: { status: 'done', grade: '9.5', gradeComment: 'Muy bien; solo faltó repasar la tilde al final.' },
    ex_valentina: { status: 'done', grade: '10', gradeComment: 'Excelente trazo y decoró la hoja con mucho esmero.' },
    ex_julian: { status: 'in_progress', grade: '8.5', gradeComment: 'Completó las primeras letras, seguir practicando en casa.' },
    ex_camila: { status: 'in_progress', grade: '8', gradeComment: 'Buen intento; requiere apoyo al sujetar el lápiz.' },
    ex_diego: { status: 'done', grade: '9', gradeComment: 'Entregó a tiempo y con mucha creatividad.' },
  };
  const statuses: LinkedTask['statuses'] = {};
  students.forEach((st) => {
    const preset = sampleGrades[st.id];
    statuses[st.id] = preset
      ? { status: preset.status, grade: preset.grade, gradeComment: preset.gradeComment }
      : { status: 'pending' };
  });

  return {
    id: 'ex_task_espanol',
    title: 'Escribir su nombre completo (ejemplo)',
    description: 'Práctica de escritura con lápiz grueso en la hoja de Español y colorear el dibujo.',
    dueDate: today,
    subject: 'Español',
    createdAt: new Date().toISOString(),
    statuses,
  };
}

export function createEmptyYearArchive(
  year: string,
  classroomName = 'Sala Gatitos',
  copyScheduleFrom?: ScheduleBlock[]
): YearArchiveData {
  return {
    year,
    classroomName,
    students: [],
    attendance: {},
    savedLists: {},
    tasks: [],
    plans: [],
    events: [],
    schedule:
      copyScheduleFrom && copyScheduleFrom.length > 0
        ? copyScheduleFrom.map((b) => ({ ...b }))
        : defaultSchedule(),
    notes: [],
    createdAt: new Date().toISOString(),
  };
}

function buildInitialStore(): MultiYearStore {
  let legacyProfile: MultiYearStore['profile'];
  let legacyTeacher = 'Maestra';
  let legacyYear = '2027';
  let legacyClassroom = 'Sala Gatitos';
  let legacyData: Partial<ClassroomData> | null = null;

  try {
    const rawOld =
      localStorage.getItem(LEGACY_V3_KEY) ||
      localStorage.getItem(LEGACY_V2_KEY) ||
      localStorage.getItem(LEGACY_V1_KEY);
    if (rawOld) {
      const old = JSON.parse(rawOld) as Partial<ClassroomData>;
      legacyData = old;
      if (old.profile) legacyProfile = old.profile;
      if (old.teacherName) legacyTeacher = old.teacherName;
      if (old.classroomName) legacyClassroom = old.classroomName;
      if (old.schoolYear && /^\d{4}$/.test(old.schoolYear.trim())) {
        legacyYear = old.schoolYear.trim();
      }
    }
  } catch {
    // ignore
  }

  const years: Record<string, YearArchiveData> = {};
  DEFAULT_YEARS.forEach((y) => {
    years[y] = createEmptyYearArchive(y, legacyClassroom);
  });

  if (!years[legacyYear]) {
    years[legacyYear] = createEmptyYearArchive(legacyYear, legacyClassroom);
  }

  if (legacyData && Array.isArray(legacyData.students) && legacyData.students.length > 0) {
    years[legacyYear] = {
      year: legacyYear,
      classroomName: legacyClassroom,
      students: legacyData.students,
      attendance: legacyData.attendance || {},
      savedLists: legacyData.savedLists || {},
      tasks: Array.isArray(legacyData.tasks) ? legacyData.tasks : [],
      plans: Array.isArray(legacyData.plans) ? legacyData.plans : [],
      events: Array.isArray(legacyData.events) ? legacyData.events : [],
      schedule:
        Array.isArray(legacyData.schedule) && legacyData.schedule.length > 0
          ? legacyData.schedule
          : defaultSchedule(),
      notes: Array.isArray(legacyData.notes) ? legacyData.notes : [],
      createdAt: new Date().toISOString(),
    };
  } else {
    const examples = buildExampleStudents(legacyClassroom, legacyYear);
    years[legacyYear] = {
      ...years[legacyYear],
      students: examples,
      tasks: [buildExampleTask(examples)],
      plans: Array.isArray(legacyData?.plans) ? legacyData!.plans : [],
      events: Array.isArray(legacyData?.events) ? legacyData!.events : [],
      notes: Array.isArray(legacyData?.notes) ? legacyData!.notes : [],
    };
  }

  return {
    version: 1,
    activeYear: legacyYear,
    years,
    profile: legacyProfile,
    teacherName: legacyTeacher,
    teachersDayDate: '05-15',
  };
}

export function loadMultiYearStore(): MultiYearStore {
  try {
    const raw = localStorage.getItem(MULTI_YEAR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MultiYearStore;
      if (parsed && parsed.years && typeof parsed.years === 'object') {
        const keys = Object.keys(parsed.years);
        if (keys.length > 0) {
          const active =
            parsed.activeYear && parsed.years[parsed.activeYear]
              ? parsed.activeYear
              : keys.sort()[0];
          return {
            version: 1,
            activeYear: active,
            years: parsed.years,
            profile: parsed.profile,
            teacherName: parsed.teacherName || 'Maestra',
            teachersDayDate: parsed.teachersDayDate || '05-15',
          };
        }
      }
    }
  } catch {
    // fall back to migration / initial store
  }

  const initial = buildInitialStore();
  saveMultiYearStore(initial);
  return initial;
}

export function saveMultiYearStore(store: MultiYearStore): void {
  try {
    localStorage.setItem(MULTI_YEAR_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // storage quota guard
  }
}

export function getActiveClassroomData(store: MultiYearStore): ClassroomData {
  const active =
    store.years[store.activeYear] ||
    createEmptyYearArchive(store.activeYear, 'Sala Gatitos');
  return {
    classroomName: active.classroomName || 'Sala Gatitos',
    teacherName: store.teacherName || 'Maestra',
    schoolYear: active.year,
    profile: store.profile,
    students: Array.isArray(active.students) ? active.students : [],
    attendance: active.attendance || {},
    savedLists: active.savedLists || {},
    tasks: Array.isArray(active.tasks) ? active.tasks : [],
    plans: Array.isArray(active.plans) ? active.plans : [],
    events: Array.isArray(active.events) ? active.events : [],
    schedule: Array.isArray(active.schedule) ? active.schedule : defaultSchedule(),
    notes: Array.isArray(active.notes) ? active.notes : [],
  };
}

export function updateActiveYear(
  store: MultiYearStore,
  updater: (yearData: YearArchiveData) => YearArchiveData
): MultiYearStore {
  const current =
    store.years[store.activeYear] ||
    createEmptyYearArchive(store.activeYear, 'Sala Gatitos');
  const next = updater(current);
  return {
    ...store,
    years: {
      ...store.years,
      [store.activeYear]: next,
    },
  };
}

export function getSortedYears(store: MultiYearStore): string[] {
  return Object.keys(store.years).sort((a, b) => a.localeCompare(b));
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
