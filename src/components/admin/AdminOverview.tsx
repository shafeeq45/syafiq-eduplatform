import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Users } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { computeAdminMetrics, computeCourseAnalytics } from '../../utils/lmsLogic';
import type { AdminView } from '../../types/lms';

interface AdminOverviewProps {
  onNavigate: (view: AdminView) => void;
}

export function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const { state } = useLms();
  const metrics = computeAdminMetrics(state);
  const courseRows = computeCourseAnalytics(state);
  const recentAttempts = state.quizAttempts.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Admin Intro Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-teal-700 mb-1.5">
            Panel Admin EduPlatform · Ringkasan Operasional
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 [text-wrap:balance]">
            Statistik Kursus & Aktivitas Pembelajaran
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Pantau jumlah kursus aktif, keterlibatan peserta didik, rata-rata penyelesaian materi, serta evaluasi kuis dari seluruh program belajar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('courses')}
          className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 self-start md:self-center whitespace-nowrap shrink-0"
        >
          Kelola Kursus
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 4 KPI Strip */}
      <section
        aria-label="Statistik utama LMS"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Kursus</span>
            <BookOpen className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalCourses}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.publishedCourses} berstatus publik
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Siswa Terdaftar</span>
            <Users className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalStudents}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.activeStudents} siswa aktif
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Rata-rata Progres</span>
            <CheckCircle2 className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.averageCompletionRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Dari {metrics.totalEnrollments} pendaftaran kelas
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Rata-rata Nilai Kuis</span>
            <ClipboardCheck className="w-4 h-4 text-teal-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.averageQuizScore}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Tingkat lulus {metrics.quizPassRate}%
          </p>
        </div>
      </section>

      {/* Course Performance Data Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Ringkasan Performa per Kursus
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Jumlah peserta, rata-rata penyelesaian materi, dan skor kuis.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            Buka Analitik Lengkap
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Judul Kursus</th>
                <th className="py-3 px-5">Kategori</th>
                <th className="py-3 px-5 text-right">Pelajaran</th>
                <th className="py-3 px-5 text-right">Siswa</th>
                <th className="py-3 px-5 text-right">Progres Rata-rata</th>
                <th className="py-3 px-5 text-right">Skor Kuis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {courseRows.map((row) => (
                <tr key={row.courseId} className="hover:bg-slate-50">
                  <td className="py-3.5 px-5 font-medium text-slate-900">
                    {row.title}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-slate-600">
                    {row.category}
                  </td>
                  <td className="py-3.5 px-5 font-mono text-right text-slate-700 tabular-nums">
                    {row.lessonCount}
                  </td>
                  <td className="py-3.5 px-5 font-mono text-right text-slate-700 tabular-nums">
                    {row.enrolledCount}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-700 rounded-full"
                          style={{ width: `${row.avgProgress}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums w-9 text-right">
                        {row.avgProgress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 font-mono text-right font-semibold text-slate-900 tabular-nums">
                    {row.avgQuizScore !== null ? `${row.avgQuizScore}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Quiz Attempts */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-slate-900">
            Aktivitas Evaluasi Kuis Terbaru
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            Lihat Semua Siswa
          </button>
        </div>
        {recentAttempts.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">Belum ada pengerjaan kuis.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Siswa</th>
                  <th className="py-3 px-5">Kuis</th>
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-5 text-right">Skor</th>
                  <th className="py-3 px-5">Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {recentAttempts.map((att) => {
                  const student = state.users.find((u) => u.id === att.studentId);
                  const quiz = state.quizzes.find((q) => q.id === att.quizId);
                  return (
                    <tr key={att.id} className="hover:bg-slate-50">
                      <td className="py-3 px-5 font-medium text-slate-900">
                        {student?.name ?? 'Siswa'}
                      </td>
                      <td className="py-3 px-5 text-slate-600">
                        {quiz?.title ?? 'Kuis'}
                      </td>
                      <td className="py-3 px-5 font-mono text-xs text-slate-500 tabular-nums">
                        {att.submittedAt}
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
