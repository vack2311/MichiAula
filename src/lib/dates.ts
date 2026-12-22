export const SPANISH_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const SPANISH_DAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const SPANISH_DAYS_FULL = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return getMonthKey(dt);
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return `${SPANISH_MONTHS[(m || 1) - 1]} ${y}`;
}

export function formatFriendlyDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  const dayName = SPANISH_DAYS_FULL[dt.getDay()];
  const monthName = SPANISH_MONTHS[dt.getMonth()].toLowerCase();
  return `${dayName} ${dt.getDate()} de ${monthName}`;
}

export function formatShortTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return `${dt.getDate()} ${SPANISH_MONTHS[dt.getMonth()].slice(0, 3).toLowerCase()} ${dt.getFullYear()}`;
}

export interface SchoolWeek {
  weekNumber: number; // 1..5
  label: string; // e.g., "Semana 1"
  rangeLabel: string; // e.g., "1 – 5"
  days: Array<{
    dateKey: string;
    dayNum: number;
    dayShort: string; // Lun, Mar, Mié, Jue, Vie
  }>;
}

/**
 * Groups Monday–Friday school days of a given month (YYYY-MM) into sequential weeks.
 */
export function getSchoolWeeksInMonth(monthKey: string): SchoolWeek[] {
  const [year, month] = monthKey.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();

  const weeks: SchoolWeek[] = [];
  let currentDays: SchoolWeek['days'] = [];

  for (let d = 1; d <= lastDay; d++) {
    const dt = new Date(year, month - 1, d);
    const dow = dt.getDay(); // 0=Sun, 1=Mon..5=Fri, 6=Sat
    if (dow === 0 || dow === 6) {
      continue;
    }
    if (dow === 1 && currentDays.length > 0) {
      weeks.push({
        weekNumber: weeks.length + 1,
        label: `Semana ${weeks.length + 1}`,
        rangeLabel:
          currentDays.length === 1
            ? `${currentDays[0].dayNum}`
            : `${currentDays[0].dayNum}–${currentDays[currentDays.length - 1].dayNum}`,
        days: currentDays,
      });
      currentDays = [];
    }
    currentDays.push({
      dateKey: toDateKey(dt),
      dayNum: d,
      dayShort: SPANISH_DAYS_SHORT[dow],
    });
  }

  if (currentDays.length > 0) {
    weeks.push({
      weekNumber: weeks.length + 1,
      label: `Semana ${weeks.length + 1}`,
      rangeLabel:
        currentDays.length === 1
          ? `${currentDays[0].dayNum}`
          : `${currentDays[0].dayNum}–${currentDays[currentDays.length - 1].dayNum}`,
      days: currentDays,
    });
  }

  return weeks;
}

/**
 * Returns the Monday–Friday week containing the supplied dateKey.
 */
export function getWeekDaysForDate(dateKey: string): Array<{
  dateKey: string;
  dayNum: number;
  dayShort: string;
  isToday: boolean;
}> {
  const dt = parseDateKey(dateKey);
  const dow = dt.getDay();
  // Move Sunday back to previous Monday; Saturday back to Friday's Monday
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + diffToMonday);
  const todayKey = getTodayKey();

  const days = [];
  for (let i = 0; i < 5; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const key = toDateKey(day);
    days.push({
      dateKey: key,
      dayNum: day.getDate(),
      dayShort: SPANISH_DAYS_SHORT[day.getDay()],
      isToday: key === todayKey,
    });
  }
  return days;
}

export function getWeekLabelInMonth(dateKey: string): string {
  const monthKey = dateKey.slice(0, 7);
  const weeks = getSchoolWeeksInMonth(monthKey);
  const match = weeks.find((w) => w.days.some((d) => d.dateKey === dateKey));
  if (match) return match.label;
  return 'Fin de semana';
}
