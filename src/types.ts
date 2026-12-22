export type ThemeMode = 'white' | 'pink' | 'dark';

export type KittenAvatarId =
  | 'white'
  | 'calico'
  | 'ginger'
  | 'black'
  | 'grey'
  | 'siamese'
  | 'tuxedo'
  | 'cream'
  | 'blue'
  | 'ragdoll'
  | 'cinnamon'
  | 'spotted';

export type KittenGlassesId = 'none' | 'round' | 'heart' | 'sun' | 'square';
export type KittenHatId = 'none' | 'party' | 'beret' | 'straw' | 'cap' | 'crown' | 'beanie' | 'grad';
export type KittenExtraId = 'none' | 'bow' | 'flower' | 'scarf' | 'bowtie';

export interface KittenAccessories {
  glasses?: KittenGlassesId;
  hat?: KittenHatId;
  extra?: KittenExtraId;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export type TaskStatus = 'done' | 'in_progress' | 'pending';

export type CalendarEventType = 'actividad' | 'reunion' | 'feriado' | 'recordatorio';

export interface CalendarEvent {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  type: CalendarEventType;
  time?: string; // optional HH:MM
  note?: string;
}

export interface StudentComment {
  id: string;
  text: string;
  category: 'general' | 'logro' | 'apoyo' | 'familia';
  createdAt: string; // ISO string
}

export interface Student {
  id: string;
  name: string;
  group: string;
  avatar: KittenAvatarId;
  accessories?: KittenAccessories;
  birthday?: string; // YYYY-MM-DD or MM-DD
  guardianName?: string;
  guardianPhone?: string;
  allergies?: string;
  isExample?: boolean;
  comments: StudentComment[];
  createdAt: string;
}

export interface AttendanceEntry {
  status: AttendanceStatus;
  note?: string;
}

// dateKey (YYYY-MM-DD) -> studentId -> AttendanceEntry
export type AttendanceMap = Record<string, Record<string, AttendanceEntry>>;

export interface LinkedTaskEntry {
  status: TaskStatus;
  note?: string;
  grade?: string;
  gradeComment?: string;
}

export interface LinkedTask {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  subject: string; // e.g., Español, Arte, Lenguaje, Motricidad, Matemáticas, Música
  createdAt: string;
  // Linked directly to studentId so adding/removing students stays automatically synced
  statuses: Record<string, LinkedTaskEntry>;
}

export interface PlanDocument {
  id: string;
  title: string;
  yearLabel: string; // e.g., "2027"
  period: string; // e.g., "Anual", "Enero - Marzo", "Semana 1"
  fileName: string;
  fileSize: number;
  pageCount?: number;
  notes?: string;
  uploadedAt: string;
  hasLocalFile: boolean;
}

export interface ScheduleBlock {
  id: string;
  time: string; // e.g., "08:00"
  title: string;
  detail?: string;
}

export interface TeacherNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface TeacherProfile {
  created: boolean;
  titlePrefix: string; // e.g., "Lic.", "Prof.", "Mtra.", "Miss", "Tía", "Educ."
  fullName: string;
  avatar: KittenAvatarId;
  accessories?: KittenAccessories;
  schoolName?: string;
  shift?: 'Mañana' | 'Tarde' | 'Completa';
  motto?: string;
}

export interface SavedListRecord {
  savedAt: string; // ISO string
  note?: string;
}

export interface ClassroomData {
  classroomName: string;
  teacherName: string;
  schoolYear: string;
  profile?: TeacherProfile;
  students: Student[];
  attendance: AttendanceMap;
  savedLists: Record<string, SavedListRecord>;
  tasks: LinkedTask[];
  plans: PlanDocument[];
  events: CalendarEvent[];
  schedule: ScheduleBlock[];
  notes: TeacherNote[];
}

export interface YearArchiveData {
  year: string; // e.g., "2027", "2028", "2029", "2030"
  classroomName: string;
  students: Student[];
  attendance: AttendanceMap;
  savedLists: Record<string, SavedListRecord>;
  tasks: LinkedTask[];
  plans: PlanDocument[];
  events: CalendarEvent[];
  schedule: ScheduleBlock[];
  notes: TeacherNote[];
  createdAt: string;
}

export interface MultiYearStore {
  version: 1;
  activeYear: string;
  years: Record<string, YearArchiveData>;
  profile?: TeacherProfile;
  teacherName: string;
  teachersDayDate: string; // MM-DD (defaults to "05-15", customizable per country)
}

export type AppTab = 'asistencia' | 'calendario' | 'estudiantes' | 'tareas' | 'planes';
