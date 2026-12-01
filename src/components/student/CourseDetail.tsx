import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { calculateCourseProgress } from '../../utils/lmsLogic';
import { CourseThumbnail } from '../common/CourseThumbnail';

interface CourseDetailProps {
  courseId: string;
  onBack: () => void;
  onOpenLesson: (courseId: string, lessonId?: string) => void;
  onOpenQuiz: (quizId: string) => void;
}

export function CourseDetail({
  courseId,
  onBack,
  onOpenLesson,
  onOpenQuiz,
}: CourseDetailProps) {
  const { state, currentUser, enrollInCourse } = useLms();

  const course = state.courses.find((c) => c.id === courseId);
  if (!course) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-sm text-slate-600">Kursus tidak ditemukan.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const modules = state.modules
    .filter((m) => m.courseId === course.id)
    .sort((a, b) => a.order - b.order);
  const courseLessons = state.lessons
    .filter((l) => l.courseId === course.id)
    .sort((a, b) => a.order - b.order);
  const courseQuiz = state.quizzes.find((q) => q.courseId === course.id);

  const enrollment = currentUser
    ? state.enrollments.find(
        (e) => e.studentId === currentUser.id && e.courseId === course.id
      )
    : undefined;
  const progress = calculateCourseProgress(course.id, state.lessons, enrollment);
  const completedSet = new Set(enrollment?.completedLessonIds ?? []);

  const totalMinutes = courseLessons.reduce((s, l) => s + l.durationMinutes, 0);

  const lessonTypeLabel = (type: string) => {
    if (type === 'video') return 'Video';
    if (type === 'praktik') return 'Praktik';
    return 'Artikel';
  };

  const lessonTypeIcon = (type: string) => {
    if (type === 'video') return <PlayCircle className="w-4 h-4 text-blue-700" />;
    if (type === 'praktik') return <Terminal className="w-4 h-4 text-teal-700" />;
    return <FileText className="w-4 h-4 text-slate-600" />;
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog Kursus
      </button>

      {/* Hero Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5">
          <CourseThumbnail
            src={course.thumbnailUrl}
            alt={course.title}
            category={course.category}
            className="w-full h-full min-h-[240px]"
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500">
              <span>{course.category}</span>
              <span aria-hidden="true">·</span>
              <span>Tingkat {course.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{courseLessons.length} Pelajaran</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{totalMinutes} Menit Total</span>
            </div>

            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight [text-wrap:balance]">
              {course.title}
            </h2>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {course.description}
            </p>

            <p className="mt-4 text-xs text-slate-600">
              Instruktur:{' '}
              <strong className="font-semibold text-slate-900">
                {course.instructor}
              </strong>{' '}
              ({course.instructorRole})
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            {enrollment && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">
                    Progres Belajar Anda ({progress.completedCount} dari{' '}
                    {progress.totalLessons} pelajaran)
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {progress.percentage}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      progress.isCompleted ? 'bg-emerald-600' : 'bg-blue-700'
                    }`}
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {enrollment ? (
                <button
                  type="button"
                  onClick={() =>
                    onOpenLesson(
                      course.id,
                      enrollment.lastAccessedLessonId ?? courseLessons[0]?.id
                    )
                  }
                  className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  {progress.completedCount > 0 ? 'Lanjutkan Belajar' : 'Mulai Pelajaran Pertama'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    enrollInCourse(course.id);
                    if (courseLessons[0]) {
                      onOpenLesson(course.id, courseLessons[0].id);
                    }
                  }}
                  className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  Daftar & Mulai Belajar
                </button>
              )}

              {courseQuiz && (
                <button
                  type="button"
                  onClick={() => {
                    if (!enrollment) enrollInCourse(course.id);
                    onOpenQuiz(courseQuiz.id);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Kerjakan Kuis Evaluasi
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Objectives & Prerequisites */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">
            Tujuan Pembelajaran
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {course.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-display text-base font-bold text-slate-900 mb-3">
            Prasyarat Peserta
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {course.prerequisites.map((pre, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{pre}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Syllabus Modules */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Silabus & Modul Pelajaran
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik salah satu pelajaran untuk langsung membuka materi.
          </p>
        </div>

        <div className="space-y-5">
          {modules.map((mod) => {
            const modLessons = courseLessons.filter((l) => l.moduleId === mod.id);
            return (
              <div
                key={mod.id}
                className="border border-slate-200 rounded-lg overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {mod.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">{mod.description}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                    {modLessons.length} materi
                  </span>
                </div>

                {modLessons.length === 0 ? (
                  <p className="px-5 py-4 text-xs text-slate-500">
                    Belum ada pelajaran di modul ini.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {modLessons.map((lesson) => {
                      const isDone = completedSet.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            if (!enrollment) enrollInCourse(course.id);
                            onOpenLesson(course.id, lesson.id);
                          }}
                          className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 text-left transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {lessonTypeIcon(lesson.type)}
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {lesson.title}
                              </p>
                              <p className="text-xs text-slate-500">
                                {lessonTypeLabel(lesson.type)} ·{' '}
                                <span className="tabular-nums">
                                  {lesson.durationMinutes} menit
                                </span>
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-xs font-medium shrink-0 ${
                              isDone ? 'text-emerald-700' : 'text-blue-700'
                            }`}
                          >
                            {isDone ? 'Selesai' : 'Buka Materi'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
