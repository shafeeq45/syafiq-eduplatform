import { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileText,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { LmsProvider, useLms } from './context/LmsContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { AppShell, type NavItem } from './components/common/AppShell';
import { StudentDashboard } from './components/student/StudentDashboard';
import { CourseCatalog } from './components/student/CourseCatalog';
import { CourseDetail } from './components/student/CourseDetail';
import { LessonPlayer } from './components/student/LessonPlayer';
import { QuizInterface } from './components/student/QuizInterface';
import { AchievementsDashboard } from './components/student/AchievementsDashboard';
import { AdminOverview } from './components/admin/AdminOverview';
import { CourseManagement } from './components/admin/CourseManagement';
import { LessonManagement } from './components/admin/LessonManagement';
import { QuizManagement } from './components/admin/QuizManagement';
import { StudentManagement } from './components/admin/StudentManagement';
import { LearningAnalytics } from './components/admin/LearningAnalytics';
import type { AdminView, PortalInterface, StudentView } from './types/lms';

const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard Belajar', icon: LayoutDashboard },
  { id: 'catalog', label: 'Katalog Kursus', icon: Compass },
  { id: 'quiz', label: 'Kuis & Evaluasi', icon: ClipboardCheck },
  { id: 'achievements', label: 'Pencapaian', icon: Award },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard Statistik', icon: LayoutDashboard },
  { id: 'courses', label: 'Manajemen Kursus', icon: BookOpen },
  { id: 'lessons', label: 'Pelajaran & Materi', icon: FileText },
  { id: 'quizzes', label: 'Kuis & Pertanyaan', icon: ClipboardCheck },
  { id: 'students', label: 'Manajemen Siswa', icon: Users },
  { id: 'analytics', label: 'Analitik Belajar', icon: BarChart3 },
];

function EduPlatformContent() {
  const { currentUser, loginQuickDemo, logout, resetAllDemoData, state } = useLms();

  const [studentView, setStudentView] = useState<StudentView>('dashboard');
  const [adminView, setAdminView] = useState<AdminView>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => state.courses[0]?.id ?? 'course-web-fullstack'
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(
    undefined
  );
  const [selectedQuizId, setSelectedQuizId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    if (
      selectedCourseId &&
      !state.courses.some((c) => c.id === selectedCourseId) &&
      state.courses[0]
    ) {
      setSelectedCourseId(state.courses[0].id);
    }
  }, [state.courses, selectedCourseId]);

  if (!currentUser) {
    return (
      <AuthScreen
        onAuthenticated={(portal: PortalInterface) => {
          if (portal === 'admin') {
            setAdminView('dashboard');
          } else {
            setStudentView('dashboard');
          }
        }}
      />
    );
  }

  const isAdmin = currentUser.role === 'admin';

  if (isAdmin) {
    const adminTitles: Record<AdminView, string> = {
      dashboard: 'Dashboard Statistik Kursus',
      courses: 'Manajemen Kursus',
      lessons: 'Manajemen Pelajaran & Materi',
      quizzes: 'Manajemen Kuis & Pertanyaan',
      students: 'Manajemen Siswa',
      analytics: 'Analitik Pembelajaran',
    };

    return (
      <AppShell
        portalType="admin"
        user={currentUser}
        navItems={ADMIN_NAV}
        activeView={adminView}
        onSelectView={(id) => setAdminView(id as AdminView)}
        breadcrumbTitle={adminTitles[adminView]}
        onSwitchPortal={() => {
          loginQuickDemo('student');
          setStudentView('dashboard');
        }}
        onLogout={logout}
        onResetDemo={resetAllDemoData}
        primaryAction={
          adminView !== 'dashboard' && adminView !== 'courses' ? (
            <button
              type="button"
              onClick={() => setAdminView('courses')}
              className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Kelola Kursus
            </button>
          ) : undefined
        }
      >
        {adminView === 'dashboard' && (
          <AdminOverview onNavigate={(view) => setAdminView(view)} />
        )}
        {adminView === 'courses' && <CourseManagement />}
        {adminView === 'lessons' && <LessonManagement />}
        {adminView === 'quizzes' && <QuizManagement />}
        {adminView === 'students' && <StudentManagement />}
        {adminView === 'analytics' && <LearningAnalytics />}
      </AppShell>
    );
  }

  const studentTitles: Record<StudentView, string> = {
    dashboard: 'Dashboard Siswa',
    catalog: 'Katalog Kursus',
    'course-detail': 'Detail Kursus',
    'lesson-player': 'Ruang Belajar Materi',
    quiz: 'Kuis Evaluasi',
    achievements: 'Dashboard Pencapaian',
  };

  const activeNavId =
    studentView === 'course-detail' || studentView === 'lesson-player'
      ? 'catalog'
      : studentView;

  return (
    <AppShell
      portalType="student"
      user={currentUser}
      navItems={STUDENT_NAV}
      activeView={activeNavId}
      onSelectView={(id) => setStudentView(id as StudentView)}
      breadcrumbTitle={studentTitles[studentView]}
      onSwitchPortal={() => {
        loginQuickDemo('admin');
        setAdminView('dashboard');
      }}
      onLogout={logout}
      onResetDemo={resetAllDemoData}
      primaryAction={
        studentView !== 'dashboard' && studentView !== 'catalog' ? (
          <button
            type="button"
            onClick={() => setStudentView('catalog')}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Katalog Kursus
          </button>
        ) : undefined
      }
    >
      {studentView === 'dashboard' && (
        <StudentDashboard
          onOpenCatalog={() => setStudentView('catalog')}
          onOpenCourseDetail={(courseId) => {
            setSelectedCourseId(courseId);
            setStudentView('course-detail');
          }}
          onOpenLesson={(courseId, lessonId) => {
            setSelectedCourseId(courseId);
            setSelectedLessonId(lessonId);
            setStudentView('lesson-player');
          }}
          onOpenAchievements={() => setStudentView('achievements')}
        />
      )}

      {studentView === 'catalog' && (
        <CourseCatalog
          onOpenCourseDetail={(courseId) => {
            setSelectedCourseId(courseId);
            setStudentView('course-detail');
          }}
          onOpenLesson={(courseId, lessonId) => {
            setSelectedCourseId(courseId);
            setSelectedLessonId(lessonId);
            setStudentView('lesson-player');
          }}
        />
      )}

      {studentView === 'course-detail' && (
        <CourseDetail
          courseId={selectedCourseId}
          onBack={() => setStudentView('catalog')}
          onOpenLesson={(courseId, lessonId) => {
            setSelectedCourseId(courseId);
            setSelectedLessonId(lessonId);
            setStudentView('lesson-player');
          }}
          onOpenQuiz={(quizId) => {
            setSelectedQuizId(quizId);
            setStudentView('quiz');
          }}
        />
      )}

      {studentView === 'lesson-player' && (
        <LessonPlayer
          courseId={selectedCourseId}
          initialLessonId={selectedLessonId}
          onBackToCourse={(courseId) => {
            setSelectedCourseId(courseId);
            setStudentView('course-detail');
          }}
          onOpenQuiz={(quizId) => {
            setSelectedQuizId(quizId);
            setStudentView('quiz');
          }}
        />
      )}

      {studentView === 'quiz' && (
        <QuizInterface
          initialQuizId={selectedQuizId}
          onBackToCourse={(courseId) => {
            setSelectedCourseId(courseId);
            setStudentView('course-detail');
          }}
        />
      )}

      {studentView === 'achievements' && <AchievementsDashboard />}
    </AppShell>
  );
}

export default function App() {
  return (
    <LmsProvider>
      <EduPlatformContent />
    </LmsProvider>
  );
}
