import { ArrowRight, Award, BookOpen, CheckCircle2, Clock, Compass } from 'lucide-react';
import { ACHIEVEMENT_DEFINITIONS } from '../../data/demoData';
import { useLms } from '../../context/LmsContext';
import {
  calculateCourseProgress,
  evaluateStudentAchievements,
} from '../../utils/lmsLogic';
import { CourseThumbnail } from '../common/CourseThumbnail';

interface StudentDashboardProps {
  onOpenCatalog: () => void;
  onOpenCourseDetail: (courseId: string) => void;
  onOpenLesson: (courseId: string, lessonId?: string) => void;
  onOpenAchievements: () => void;
}

export function StudentDashboard({
  onOpenCatalog,
  onOpenCourseDetail,
  onOpenLesson,
  onOpenAchievements,
}: StudentDashboardProps) {
  const { state, currentUser } = useLms();
  if (!currentUser) return null;

  const studentEnrollments = state.enrollments.filter(
    (e) => e.studentId === currentUser.id
  );
  const studentAttempts = state.quizAttempts.filter(
    (a) => a.studentId === currentUser.id
  );

  const publishedCourses = state.courses.filter((c) => c.status === 'published');
  const enrolledCourseIds = new Set(studentEnrollments.map((e) => e.courseId));

  const totalCompletedLessons = studentEnrollments.reduce((sum, enr) => {
    return (
      sum +
      calculateCourseProgress(enr.courseId, state.lessons, enr).completedCount
    );
  }, 0);

  const avgScore =
    studentAttempts.length > 0
      ? Math.round(
          studentAttempts.reduce((sum, a) => sum + a.score, 0) /
            studentAttempts.length
        )
      : null;

  const achievements = evaluateStudentAchievements(
    currentUser.id,
    state,
    ACHIEVEMENT_DEFINITIONS
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const recommendedCourses = publishedCourses
    .filter((c) => !enrolledCourseIds.has(c.id))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Greeting & Primary CTA */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Ringkasan Belajar · {currentUser.joinedAt}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 [text-wrap:balance]">
            Selamat datang kembali, {currentUser.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            {studentEnrollments.length > 0
              ? 'Lanjutkan modul belajar Anda yang sedang berjalan atau uji pemahaman melalui kuis evaluasi akhir.'
              : 'Anda belum mendaftar pada kursus mana pun. Mulai perjalanan belajar Anda dengan memilih kursus dari katalog.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCatalog}
          className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 self-start md:self-center whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4" />
          Jelajahi Katalog Kursus
        </button>
      </section>

      {/* 4 KPI Strip */}
      <section
        aria-label="Statistik belajar Anda"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Kursus Diikuti</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {studentEnrollments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Dari {publishedCourses.length} tersedia</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Pelajaran Selesai</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {totalCompletedLessons}
          </p>
          <p className="mt-1 text-xs text-slate-500">Materi telah dituntaskan</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rata-rata Nilai Kuis</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {avgScore !== null ? `${avgScore}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {studentAttempts.length} percobaan kuis
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAchievements}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors"
        >
          <p className="text-xs font-medium text-slate-500">Lencana Pencapaian</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {unlockedCount}/{achievements.length}
          </p>
          <p className="mt-1 text-xs text-blue-700 font-medium inline-flex items-center gap-1">
            Lihat pencapaian <ArrowRight className="w-3 h-3" />
          </p>
        </button>
      </section>

      {/* Active Enrolled Courses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Kursus Aktif Anda
          </h3>
          {studentEnrollments.length > 0 && (
            <button
              type="button"
              onClick={onOpenCatalog}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Lihat semua kursus
            </button>
          )}
        </div>

        {studentEnrollments.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6" />
            </div>
            <h4 className="font-display text-base font-semibold text-slate-900">
              Belum ada kursus aktif
            </h4>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
              Pilih kursus dari katalog untuk mulai mempelajari materi terstruktur dan mencatat progres belajar Anda.
            </p>
            <button
              type="button"
              onClick={onOpenCatalog}
              className="mt-4 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
            >
              Buka Katalog Kursus
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {studentEnrollments.map((enrollment) => {
              const course = state.courses.find(
                (c) => c.id === enrollment.courseId
              );
              if (!course) return null;
              const progress = calculateCourseProgress(
                course.id,
                state.lessons,
                enrollment
              );

              return (
                <article
                  key={enrollment.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row"
                >
                  <CourseThumbnail
                    src={course.thumbnailUrl}
                    alt={course.title}
                    category={course.category}
                    className="w-full sm:w-48 aspect-[4/3] sm:aspect-auto shrink-0"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{course.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                      </div>
                      <h4 className="mt-1 font-display font-bold text-base text-slate-900 leading-snug">
                        {course.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        Instruktur: {course.instructor}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-600 font-medium inline-flex items-center gap-1">
                            {progress.isCompleted ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700">Kursus Tuntas</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>
                                  {progress.completedCount} dari {progress.totalLessons} pelajaran
                                </span>
                              </>
                            )}
                          </span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {progress.percentage}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              progress.isCompleted ? 'bg-emerald-600' : 'bg-blue-700'
                            }`}
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenLesson(course.id, enrollment.lastAccessedLessonId)
                          }
                          className="flex-1 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          {progress.isCompleted ? 'Ulas Materi' : 'Lanjutkan Belajar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCourseDetail(course.id)}
                          className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recommended Courses */}
      {recommendedCourses.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Rekomendasi Kursus Berikutnya
            </h3>
            <button
              type="button"
              onClick={onOpenCatalog}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Semua katalog
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recommendedCourses.map((course) => {
              const lessonCount = state.lessons.filter(
                (l) => l.courseId === course.id
              ).length;
              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <CourseThumbnail
                      src={course.thumbnailUrl}
                      alt={course.title}
                      category={course.category}
                      className="w-full aspect-[4/3]"
                    />
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{course.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{lessonCount} pelajaran</span>
                      </div>
                      <h4 className="mt-1.5 font-display font-bold text-base text-slate-900 leading-snug">
                        {course.title}
                      </h4>
                      <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenCourseDetail(course.id)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 hover:border-blue-600 hover:text-blue-700 text-slate-800 text-xs font-semibold transition-colors"
                    >
                      Lihat Detail Kursus
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Achievements Preview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Progres Pencapaian Terbaru
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenAchievements}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            Buka Dashboard Pencapaian
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {achievements.slice(0, 3).map((item) => (
            <div
              key={item.definition.id}
              className={`p-4 rounded-lg border ${
                item.unlocked
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span
                  className={`font-semibold ${
                    item.unlocked ? 'text-emerald-800' : 'text-slate-600'
                  }`}
                >
                  {item.unlocked ? 'Tercapai' : 'Dalam Progres'}
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  {item.progressText}
                </span>
              </div>
              <p className="font-display text-sm font-bold text-slate-900">
                {item.definition.title}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {item.definition.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
