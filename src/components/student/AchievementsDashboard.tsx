import { Award, CheckCircle2, Lock, Medal } from 'lucide-react';
import { ACHIEVEMENT_DEFINITIONS } from '../../data/demoData';
import { useLms } from '../../context/LmsContext';
import {
  calculateCourseProgress,
  evaluateStudentAchievements,
} from '../../utils/lmsLogic';

export function AchievementsDashboard() {
  const { state, currentUser } = useLms();
  if (!currentUser) return null;

  const achievements = evaluateStudentAchievements(
    currentUser.id,
    state,
    ACHIEVEMENT_DEFINITIONS
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const studentEnrollments = state.enrollments.filter(
    (e) => e.studentId === currentUser.id
  );
  const completedCourses = studentEnrollments
    .map((enr) => {
      const course = state.courses.find((c) => c.id === enr.courseId);
      const prog = calculateCourseProgress(enr.courseId, state.lessons, enr);
      return { course, enrollment: enr, progress: prog };
    })
    .filter((item) => item.course && item.progress.isCompleted);

  const studentAttempts = state.quizAttempts.filter(
    (a) => a.studentId === currentUser.id
  );

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1">
            Rekam Jejak Kompetensi · {currentUser.name}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Dashboard Pencapaian & Sertifikat
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Pantau lencana pencapaian yang terbuka, sertifikat kelulusan kursus, dan riwayat evaluasi kuis Anda.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 shrink-0">
          <p className="text-xs text-slate-500">Total Lencana Terbuka</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {unlockedCount} / {achievements.length}
          </p>
        </div>
      </section>

      {/* Achievement Badges Grid */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Daftar Lencana Pencapaian
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievements.map((item) => (
            <div
              key={item.definition.id}
              className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                item.unlocked ? 'border-emerald-300' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      item.unlocked
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {item.unlocked ? (
                      <Award className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      item.unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {item.unlocked ? 'Berhasil Diraih' : 'Belum Terbuka'}
                  </span>
                </div>

                <h4 className="font-display text-base font-bold text-slate-900">
                  {item.definition.title}
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {item.definition.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-500">{item.definition.criteriaLabel}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.progressText}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Completion Certificates */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Sertifikat Kelulusan Kursus (100% Tuntas)
        </h3>
        {completedCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <Medal className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-800">
              Belum ada sertifikat kelulusan kursus
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Selesaikan 100% pelajaran dalam sebuah kursus untuk menerbitkan pratinjau sertifikat kelulusan Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {completedCourses.map(({ course, enrollment }) => {
              if (!course) return null;
              return (
                <div
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Tuntas 100%
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {enrollment.lastActivityAt}
                    </span>
                  </div>
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    Sertifikat Penyelesaian: {course.title}
                  </h4>
                  <p className="text-xs text-slate-600">
                    Diberikan kepada <strong className="text-slate-900">{currentUser.name}</strong> atas penyelesaian seluruh modul pembelajaran oleh instruktur {course.instructor}.
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiz History Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-slate-900">
            Riwayat Evaluasi Kuis
          </h3>
        </div>
        {studentAttempts.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">
            Anda belum mengerjakan kuis evaluasi apa pun.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Nama Kuis</th>
                  <th className="py-3 px-5">Kursus</th>
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-5 text-right">Benar</th>
                  <th className="py-3 px-5 text-right">Nilai</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {studentAttempts.map((att) => {
                  const quiz = state.quizzes.find((q) => q.id === att.quizId);
                  const course = state.courses.find((c) => c.id === att.courseId);
                  return (
                    <tr key={att.id} className="hover:bg-slate-50">
                      <td className="py-3 px-5 font-medium text-slate-900">
                        {quiz?.title ?? 'Kuis'}
                      </td>
                      <td className="py-3 px-5 text-slate-600">
                        {course?.title ?? '-'}
                      </td>
                      <td className="py-3 px-5 font-mono text-xs text-slate-500 tabular-nums">
                        {att.submittedAt}
                      </td>
                      <td className="py-3 px-5 font-mono text-right text-slate-700 tabular-nums">
                        {att.correctCount}/{att.totalQuestions}
                      </td>
                      <td className="py-3 px-5 font-mono text-right font-semibold text-slate-900 tabular-nums">
                        {att.score}%
                      </td>
                      <td className="py-3 px-5 text-xs font-semibold">
                        <span
                          className={
                            att.passed ? 'text-emerald-700' : 'text-red-700'
                          }
                        >
                          {att.passed ? 'Lulus' : 'Belum lulus'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
