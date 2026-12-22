export type ThemeMode = 'white' | 'pink' | 'dark';

export type KittenAvatarId = 'white' | 'calico' | 'ginger' | 'black' | 'grey';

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
  birthday?: string; // YYYY-MM-DD or MM-DD
  guardianName?: string;
  guardianPhone?: string;
  allergies?: string;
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
}

export interface LinkedTask {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  subject: string; // e.g., Arte, Lenguaje, Motricidad, Matemáticas, Música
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

export type AppTab = 'asistencia' | 'calendario' | 'estudiantes' | 'tareas' | 'planes';
