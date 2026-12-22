import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  CheckSquare,
  FileText,
  Maximize2,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  UserCircle2,
  Users,
  Wifi,
} from 'lucide-react';
import {
  AppTab,
  AttendanceStatus,
  CalendarEvent,
  ClassroomData,
  Student,
  StudentComment,
  TaskStatus,
  TeacherProfile,
  ThemeMode,
} from './types';
import {
  applyThemeToDocument,
  createId,
  formatTeacherDisplayName,
  loadClassroomData,
  loadTheme,
  saveClassroomData,
  saveTheme,
} from './lib/storage';
import { deletePlanPdfBlob, savePlanPdfBlob } from './lib/db';
import { pickKittenAvatar } from './lib/kittens';
import { useOnlineStatus } from './lib/useOnlineStatus';
import { AttendanceView } from './components/AttendanceView';
import { CalendarView } from './components/CalendarView';
import { StudentsView } from './components/StudentsView';
import { TasksView } from './components/TasksView';
import { PlansView } from './components/PlansView';
import { ToolsView } from './components/ToolsView';
import { ScanRosterModal } from './components/ScanRosterModal';
import { ProfileModal } from './components/ProfileModal';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { SplashScreen } from './components/SplashScreen';
import { BottomSheet } from './components/BottomSheet';
import { KittenAvatar } from './components/KittenAvatar';
import { BrandLogo } from './components/BrandLogo';

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: typeof CalendarCheck;
}> = [
  { id: 'asistencia', label: 'Asistencia', mobileLabel: 'Lista', icon: CalendarCheck },
  { id: 'calendario', label: 'Calendario', mobileLabel: 'Calendario', icon: CalendarDays },
  { id: 'estudiantes', label: 'Estudiantes', mobileLabel: 'Alumnos', icon: Users },
  { id: 'tareas', label: 'Tareas', mobileLabel: 'Tareas', icon: CheckSquare },
  { id: 'planes', label: 'Planes PDF', mobileLabel: 'Planes', icon: FileText },
];

type PreviewMode = 'iphone' | 'android' | 'full';

function getFormattedClock(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function App() {
  const [data, setData] = useState<ClassroomData>(() => loadClassroomData());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<AppTab>('asistencia');
  const [attendanceJumpDate, setAttendanceJumpDate] = useState<string | undefined>(undefined);
  const [scanOpen, setScanOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [openBulkSignal, setOpenBulkSignal] = useState(0);
  const [showSplash, setShowSplash] = useState(true);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('iphone');
  const [clock, setClock] = useState<string>(getFormattedClock);
  const [toast, setToast] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    applyThemeToDocument(theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveClassroomData(data);
  }, [data]);

  useEffect(() => {
    const id = window.setInterval(() => setClock(getFormattedClock()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const teacherDisplayName = formatTeacherDisplayName(data);
  const hasProfile = Boolean(data.profile?.created && data.profile.fullName.trim());

  // --- Profile handler ---
  const handleSaveProfile = (payload: {
    profile: TeacherProfile;
    classroomName: string;
    schoolYear: string;
  }) => {
    const display = payload.profile.titlePrefix
      ? `${payload.profile.titlePrefix} ${payload.profile.fullName}`
      : payload.profile.fullName;
    setData((prev) => ({
      ...prev,
      profile: payload.profile,
      teacherName: display,
      classroomName: payload.classroomName,
      schoolYear: payload.schoolYear,
    }));
    showToast(`¡Bienvenida, ${display}!`);
  };

  // --- Attendance handlers ---
  const handleSetAttendance = (
    dateKey: string,
    studentId: string,
    status: AttendanceStatus | null,
    note?: string
  ) => {
    setData((prev) => {
      const nextDay = { ...(prev.attendance[dateKey] || {}) };
      if (status === null) {
        delete nextDay[studentId];
      } else {
        nextDay[studentId] = note !== undefined ? { status, note } : { status };
      }
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [dateKey]: nextDay,
        },
      };
    });
  };

  const handleMarkAllPresent = (dateKey: string) => {
    setData((prev) => {
      const nextDay = { ...(prev.attendance[dateKey] || {}) };
      prev.students.forEach((st) => {
        nextDay[st.id] = { status: 'present', note: nextDay[st.id]?.note };
      });
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [dateKey]: nextDay,
        },
      };
    });
    showToast('Todos marcados como presentes');
  };

  const handleSaveDailyList = (dateKey: string, markUnmarkedPresent: boolean) => {
    setData((prev) => {
      const nextDay = { ...(prev.attendance[dateKey] || {}) };
      if (markUnmarkedPresent) {
        prev.students.forEach((st) => {
          if (!nextDay[st.id]) {
            nextDay[st.id] = { status: 'present' };
          }
        });
      }
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [dateKey]: nextDay,
        },
        savedLists: {
          ...prev.savedLists,
          [dateKey]: { savedAt: new Date().toISOString() },
        },
      };
    });
    showToast('Lista del día guardada');
  };

  const handleBulkAddStudents = (names: string[], groupName: string) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const baseIndex = prev.students.length;
      const added: Student[] = names.map((name, idx) => ({
        id: createId(`st${idx}`),
        name,
        group: groupName || prev.classroomName,
        avatar: pickKittenAvatar(baseIndex + idx),
        comments: [],
        createdAt: now,
      }));
      return {
        ...prev,
        students: [...prev.students, ...added],
        tasks: prev.tasks.map((t) => {
          const nextStatuses = { ...t.statuses };
          added.forEach((st) => {
            nextStatuses[st.id] = { status: 'pending' };
          });
          return { ...t, statuses: nextStatuses };
        }),
      };
    });
    showToast(`${names.length} estudiantes agregados`);
  };

  // --- Calendar Event handlers ---
  const handleAddEvent = (payload: Omit<CalendarEvent, 'id'>) => {
    const created: CalendarEvent = {
      ...payload,
      id: createId('ev'),
    };
    setData((prev) => ({
      ...prev,
      events: [...prev.events, created],
    }));
    showToast('Evento guardado en el calendario');
  };

  const handleDeleteEvent = (eventId: string) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== eventId),
    }));
    showToast('Evento eliminado');
  };

  // --- Student handlers ---
  const handleAddStudent = (payload: Omit<Student, 'id' | 'createdAt' | 'comments'>) => {
    const newStudent: Student = {
      ...payload,
      id: createId('st'),
      comments: [],
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
      tasks: prev.tasks.map((t) => ({
        ...t,
        statuses: {
          ...t.statuses,
          [newStudent.id]: { status: 'pending' },
        },
      })),
    }));
    showToast(`${newStudent.name} agregado a la lista`);
  };

  const handleUpdateStudent = (studentId: string, patch: Partial<Student>) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === studentId ? { ...st, ...patch } : st
      ),
    }));
  };

  const handleDeleteStudent = (studentId: string) => {
    setData((prev) => {
      const nextAttendance: ClassroomData['attendance'] = {};
      Object.entries(prev.attendance).forEach(([dateKey, dayMap]) => {
        const copy = { ...dayMap };
        delete copy[studentId];
        nextAttendance[dateKey] = copy;
      });
      return {
        ...prev,
        students: prev.students.filter((st) => st.id !== studentId),
        attendance: nextAttendance,
        tasks: prev.tasks.map((t) => {
          const nextStatuses = { ...t.statuses };
          delete nextStatuses[studentId];
          return { ...t, statuses: nextStatuses };
        }),
      };
    });
    showToast('Estudiante quitado de la lista');
  };

  const handleAddComment = (
    studentId: string,
    comment: Omit<StudentComment, 'id' | 'createdAt'>
  ) => {
    const created: StudentComment = {
      ...comment,
      id: createId('cm'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === studentId
          ? { ...st, comments: [created, ...st.comments] }
          : st
      ),
    }));
    showToast('Comentario guardado');
  };

  const handleDeleteComment = (studentId: string, commentId: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === studentId
          ? { ...st, comments: st.comments.filter((c) => c.id !== commentId) }
          : st
      ),
    }));
  };

  const handleImportScannedStudents = (
    items: Array<{ name: string; note: string }>,
    mode: 'append' | 'replace',
    groupName: string
  ) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const baseIndex = mode === 'replace' ? 0 : prev.students.length;
      const imported: Student[] = items.map((item, idx) => ({
        id: createId(`st${idx}`),
        name: item.name,
        group: groupName || prev.classroomName,
        avatar: pickKittenAvatar(baseIndex + idx),
        comments: item.note
          ? [
              {
                id: createId(`cm${idx}`),
                text: item.note,
                category: 'general',
                createdAt: now,
              },
            ]
          : [],
        createdAt: now,
      }));

      const nextStudents = mode === 'replace' ? imported : [...prev.students, ...imported];
      const nextTasks = prev.tasks.map((t) => {
        const nextStatuses = mode === 'replace' ? {} : { ...t.statuses };
        imported.forEach((st) => {
          nextStatuses[st.id] = { status: 'pending' };
        });
        return { ...t, statuses: nextStatuses };
      });

      return {
        ...prev,
        students: nextStudents,
        tasks: nextTasks,
      };
    });
    showToast(`${items.length} estudiantes importados desde la foto`);
    setActiveTab('asistencia');
  };

  // --- Linked Task handlers ---
  const handleCreateTask = (payload: {
    title: string;
    description: string;
    dueDate: string;
    subject: string;
  }) => {
    const statuses: Record<string, { status: TaskStatus }> = {};
    data.students.forEach((st) => {
      statuses[st.id] = { status: 'pending' };
    });
    const newTask = {
      id: createId('task'),
      title: payload.title,
      description: payload.description || undefined,
      dueDate: payload.dueDate,
      subject: payload.subject,
      createdAt: new Date().toISOString(),
      statuses,
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    showToast('Tarea creada y enlazada a la lista');
  };

  const handleDeleteTask = (taskId: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Tarea eliminada');
  };

  const handleSetTaskStudentStatus = (
    taskId: string,
    studentId: string,
    status: TaskStatus,
    note?: string
  ) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              statuses: {
                ...t.statuses,
                [studentId]: note !== undefined ? { status, note } : { status },
              },
            }
          : t
      ),
    }));
  };

  // --- Planning PDF handlers ---
  const handleUploadPlan = async (meta: {
    title: string;
    yearLabel: string;
    period: string;
    notes: string;
    file: File;
  }) => {
    const planId = createId('plan');
    await savePlanPdfBlob(planId, meta.file);
    const planDoc = {
      id: planId,
      title: meta.title,
      yearLabel: meta.yearLabel,
      period: meta.period,
      fileName: meta.file.name,
      fileSize: meta.file.size,
      notes: meta.notes || undefined,
      uploadedAt: new Date().toISOString(),
      hasLocalFile: true,
    };
    setData((prev) => ({
      ...prev,
      plans: [planDoc, ...prev.plans],
    }));
    showToast(`«${meta.title}» guardado en tu dispositivo`);
  };

  const handleDeletePlan = async (planId: string) => {
    await deletePlanPdfBlob(planId).catch(() => {});
    setData((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== planId),
    }));
    showToast('Planificación eliminada');
  };

  const isFramed = previewMode === 'iphone' || previewMode === 'android';
  const isAndroidFrame = previewMode === 'android';

  // The inner mobile application viewport (shared by iPhone, Android, and fullscreen)
  const appViewport = (
    <div
      className="paw-canvas-bg @container relative flex h-full w-full flex-col overflow-hidden text-[var(--text-primary)]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Animated Splash Screen */}
      {showSplash && (
        <SplashScreen
          classroomName={data.classroomName}
          teacherLabel={hasProfile ? teacherDisplayName : undefined}
          motto={data.profile?.motto}
          onFinish={() => setShowSplash(false)}
        />
      )}

      {/* Realistic iOS Status Bar */}
      {previewMode === 'iphone' && (
        <div
          className="no-print hidden h-11 shrink-0 items-center justify-between px-6 pt-1 text-[12px] font-semibold text-[var(--text-primary)] sm:flex"
          style={{ backgroundColor: 'var(--bg-bar)' }}
          aria-hidden="true"
        >
          <span className="tabular-nums w-12">{clock}</span>
          <div className="h-[26px] w-[96px] rounded-full bg-[#101012]" />
          <div className="flex w-12 items-center justify-end gap-1.5">
            <Wifi className="h-3.5 w-3.5" />
            <div className="flex h-2.5 w-5 items-center rounded-[3px] border border-current p-[1px]">
              <div className="h-full w-full rounded-[1px] bg-current" />
            </div>
          </div>
        </div>
      )}

      {/* Realistic Android Status Bar (punch-hole camera + 5G + battery) */}
      {previewMode === 'android' && (
        <div
          className="no-print hidden h-9 shrink-0 items-center justify-between px-5 text-[11px] font-semibold text-[var(--text-primary)] sm:flex"
          style={{ backgroundColor: 'var(--bg-bar)' }}
          aria-hidden="true"
        >
          <span className="tabular-nums w-16">{clock}</span>
          <div className="h-[14px] w-[14px] rounded-full bg-[#0e0e11] ring-2 ring-[#2a2a30]" />
          <div className="flex w-16 items-center justify-end gap-1.5">
            <span className="text-[10px]">5G</span>
            <Wifi className="h-3 w-3" />
            <div className="flex h-2.5 w-4 items-center rounded-[2px] border border-current p-[1px]">
              <div className="h-full w-[85%] rounded-[1px] bg-current" />
            </div>
          </div>
        </div>
      )}

      {/* Compact App Top Bar */}
      <header
        className="no-print pt-safe shrink-0 border-b border-[var(--border-hairline)] backdrop-blur-md"
        style={{ backgroundColor: 'var(--bg-bar)' }}
      >
        <div
          className={`mx-auto flex h-12 items-center justify-between gap-2 px-3.5 ${
            isFramed ? 'max-w-full' : 'max-w-6xl sm:h-14 sm:px-6'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('asistencia')}
            aria-label="Ir al inicio de MichiAula"
            className="shrink-0"
          >
            <BrandLogo variant="horizontal" size="sm" />
          </button>

          {!isFramed && (
            <nav className="hidden items-center gap-5 md:flex" aria-label="Navegación principal">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--accent)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5">
            {/* Profile CTA / Teacher Badge */}
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="inline-flex h-9 max-w-[140px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--accent-soft)] px-2 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
            >
              {hasProfile && data.profile ? (
                <>
                  <KittenAvatar avatar={data.profile.avatar} alt="" size="xs" className="h-6 w-6 rounded-lg" />
                  <span className="truncate">{teacherDisplayName}</span>
                </>
              ) : (
                <>
                  <UserCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>Crear perfil</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setToolsOpen(true)}
              aria-label="Abrir herramientas y temas"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[var(--accent)]" />
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Inner App Canvas */}
      <main className="iphone-scroll @container flex-1 overflow-y-auto px-3.5 pb-6 pt-3.5 sm:px-5">
        <div className={isFramed ? 'mx-auto w-full' : 'mx-auto max-w-6xl'}>
          {!isOnline && (
            <div className="mb-3 rounded-2xl border border-[var(--late-solid)]/30 bg-[var(--late-bg)] px-3.5 py-2 text-xs font-medium text-[var(--late-fg)]">
              Sin conexión — Tus datos y PDF siguen disponibles.
            </div>
          )}

          {activeTab === 'asistencia' && (
            <AttendanceView
              students={data.students}
              attendance={data.attendance}
              savedLists={data.savedLists}
              classroomName={data.classroomName}
              teacherLabel={hasProfile ? teacherDisplayName : undefined}
              schoolName={data.profile?.schoolName}
              initialDate={attendanceJumpDate}
              onSetAttendance={handleSetAttendance}
              onMarkAllPresent={handleMarkAllPresent}
              onSaveDailyList={handleSaveDailyList}
              onOpenScan={() => setScanOpen(true)}
              onGoToStudentsBulk={() => {
                setActiveTab('estudiantes');
                setOpenBulkSignal((n) => n + 1);
              }}
            />
          )}

          {activeTab === 'calendario' && (
            <CalendarView
              students={data.students}
              attendance={data.attendance}
              tasks={data.tasks}
              events={data.events}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onJumpToAttendance={(dateKey) => {
                setAttendanceJumpDate(dateKey);
                setActiveTab('asistencia');
              }}
            />
          )}

          {activeTab === 'estudiantes' && (
            <StudentsView
              students={data.students}
              defaultGroup={data.classroomName}
              openBulkSignal={openBulkSignal}
              onAddStudent={handleAddStudent}
              onBulkAddStudents={handleBulkAddStudents}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onOpenScan={() => setScanOpen(true)}
            />
          )}

          {activeTab === 'tareas' && (
            <TasksView
              students={data.students}
              tasks={data.tasks}
              onCreateTask={handleCreateTask}
              onDeleteTask={handleDeleteTask}
              onSetTaskStudentStatus={handleSetTaskStudentStatus}
            />
          )}

          {activeTab === 'planes' && (
            <PlansView
              plans={data.plans}
              defaultYear={data.schoolYear}
              onUploadPlan={handleUploadPlan}
              onDeletePlan={handleDeletePlan}
            />
          )}
        </div>
      </main>

      {/* Bottom Tab Bar */}
      <nav
        aria-label="Navegación inferior"
        className={`no-print pb-safe shrink-0 border-t border-[var(--border-hairline)] backdrop-blur-md ${
          isFramed ? '' : 'md:hidden'
        }`}
        style={{ backgroundColor: 'var(--bg-bar)' }}
      >
        <div className="grid h-[58px] grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10.5px] font-medium leading-none tracking-tight">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom gesture bar inside desktop phone mockup */}
        {isFramed && (
          <div className="hidden h-4 items-center justify-center sm:flex" aria-hidden="true">
            <div
              className={`h-[4px] rounded-full bg-[var(--text-primary)]/25 ${
                isAndroidFrame ? 'w-[96px]' : 'w-[124px]'
              }`}
            />
          </div>
        )}
      </nav>

      {/* Create / Edit Teacher Profile Sheet */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={data.profile}
        classroomName={data.classroomName}
        schoolYear={data.schoolYear}
        onSave={handleSaveProfile}
      />

      {/* Photo-to-Roster Scan Modal */}
      <ScanRosterModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        defaultGroup={data.classroomName}
        onImport={handleImportScannedStudents}
      />

      {/* Tools, Themes & Settings Sheet */}
      <BottomSheet
        open={toolsOpen}
        onClose={() => setToolsOpen(false)}
        title="Herramientas y temas"
        subtitle={hasProfile ? teacherDisplayName : data.classroomName}
        fullScreenMobile
        maxWidthClass="sm:max-w-3xl"
      >
        <ToolsView
          data={data}
          theme={theme}
          onChangeTheme={setTheme}
          onUpdateClassroomMeta={(patch) =>
            setData((prev) => ({ ...prev, ...patch }))
          }
          onAddSchedule={(block) =>
            setData((prev) => ({
              ...prev,
              schedule: [...prev.schedule, { ...block, id: createId('sch') }],
            }))
          }
          onDeleteSchedule={(id) =>
            setData((prev) => ({
              ...prev,
              schedule: prev.schedule.filter((b) => b.id !== id),
            }))
          }
          onAddNote={(note) =>
            setData((prev) => ({
              ...prev,
              notes: [
                { ...note, id: createId('note'), updatedAt: new Date().toISOString() },
                ...prev.notes,
              ],
            }))
          }
          onDeleteNote={(id) =>
            setData((prev) => ({
              ...prev,
              notes: prev.notes.filter((n) => n.id !== id),
            }))
          }
          onImportBackup={(imported) => {
            setData({
              classroomName: imported.classroomName || 'Sala Gatitos',
              teacherName: imported.teacherName || 'Maestra',
              schoolYear: imported.schoolYear || '2027',
              profile: imported.profile,
              students: imported.students || [],
              attendance: imported.attendance || {},
              savedLists: imported.savedLists || {},
              tasks: imported.tasks || [],
              plans: imported.plans || [],
              events: imported.events || [],
              schedule: imported.schedule || [],
              notes: imported.notes || [],
            });
          }}
          onReplaySplash={() => {
            setToolsOpen(false);
            setShowSplash(true);
          }}
          onOpenProfile={() => {
            setToolsOpen(false);
            setProfileOpen(true);
          }}
        />
      </BottomSheet>

      {/* Toast Feedback trapped cleanly inside the phone screen */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-soft absolute bottom-20 left-1/2 z-[60] max-w-[90%] -translate-x-1/2 whitespace-nowrap rounded-2xl bg-[var(--text-primary)] px-4 py-2 text-xs font-medium text-[var(--bg-surface)] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={
        isFramed
          ? 'paw-canvas-bg flex h-dvh w-full flex-col sm:h-auto sm:min-h-dvh sm:items-center sm:justify-start sm:gap-4 sm:py-5'
          : 'h-dvh w-full'
      }
    >
      {/* Floating minimal controls for desktop preview only */}
      <div className="no-print hidden flex-wrap items-center justify-center gap-2 sm:flex">
        <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setPreviewMode('iphone')}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              previewMode === 'iphone'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>iPhone</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('android')}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              previewMode === 'android'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Android</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('full')}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              previewMode === 'full'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Completa</span>
          </button>
        </div>

        <ThemeSwitcher theme={theme} onChange={setTheme} compact />

        <button
          type="button"
          onClick={() => setShowSplash(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] shadow-sm hover:bg-[var(--bg-subtle)]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Ver carga</span>
        </button>
      </div>

      {isFramed ? (
        <>
          {/* Real mobile phones (< sm): edge-to-edge native viewport */}
          <div className="h-dvh w-full sm:hidden">{appViewport}</div>

          {/* Desktop/tablet (>= sm): Realistic iPhone or Android mockup */}
          <div className="relative hidden sm:block">
            {previewMode === 'iphone' ? (
              <>
                <div className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l bg-[#2d2d34]" aria-hidden="true" />
                <div className="absolute -left-[3px] top-40 h-12 w-[3px] rounded-l bg-[#2d2d34]" aria-hidden="true" />
                <div className="absolute -left-[3px] top-56 h-12 w-[3px] rounded-l bg-[#2d2d34]" aria-hidden="true" />
                <div className="absolute -right-[3px] top-44 h-16 w-[3px] rounded-r bg-[#2d2d34]" aria-hidden="true" />

                <div
                  className="relative h-[min(812px,calc(100dvh-96px))] w-[393px] overflow-hidden rounded-[52px] border-[11px] border-[#1f1f24] bg-[#1f1f24]"
                  style={{
                    boxShadow:
                      '0 28px 70px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.08) inset',
                  }}
                >
                  <div className="h-full w-full overflow-hidden rounded-[41px]">
                    {appViewport}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="absolute -right-[3px] top-36 h-12 w-[3px] rounded-r bg-[#2d2d34]" aria-hidden="true" />
                <div className="absolute -right-[3px] top-52 h-16 w-[3px] rounded-r bg-[#2d2d34]" aria-hidden="true" />

                <div
                  className="relative h-[min(820px,calc(100dvh-96px))] w-[400px] overflow-hidden rounded-[34px] border-[9px] border-[#23252a] bg-[#23252a]"
                  style={{
                    boxShadow:
                      '0 28px 70px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.08) inset',
                  }}
                >
                  <div className="h-full w-full overflow-hidden rounded-[25px]">
                    {appViewport}
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      ) : (
        appViewport
      )}
    </div>
  );
}
