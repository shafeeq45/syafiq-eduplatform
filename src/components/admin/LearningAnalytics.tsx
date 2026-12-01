import { useMemo, useState } from 'react';
import { BarChart3, Download, TrendingUp } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import {
  buildAnalyticsCsv,
  computeAdminMetrics,
  computeCourseAnalytics,
} from '../../utils/lmsLogic';

export function LearningAnalytics() {
  const { state } = useLms();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const metrics = computeAdminMetrics(state);
  const allRows = computeCourseAnalytics(state);

  const categories = useMemo(
    () => ['Semua', ...Array.from(new Set(state.courses.map((c) => c.category)))],
    [state.courses]
  );

  const rows = useMemo(
    () =>
      selectedCategory === 'Semua'
        ? allRows
        : allRows.filter((r) => r.category === selectedCategory),
    [allRows, selectedCategory]
  );

  const passedCount = state.quizAttempts.filter((a) => a.passed).length;
  const failedCount = state.quizAttempts.length - passedCount;

  const handleDownloadCsv = () => {
    const csv = buildAnalyticsCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'analitik-pembelajaran-eduplatform.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Analitik Pembelajaran
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Visualisasi tingkat penyelesaian kursus, sebaran kelulusan kuis, dan ekspor laporan CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Unduh Laporan CSV
        </button>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kategori analitik">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-teal-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Completion Bar Chart */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Rata-rata Penyelesaian Materi per Kursus
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Rata-rata global: {metrics.averageCompletionRate}%
            </span>
          </div>

          <div className="space-y-4">
            {rows.map((row) => (
              <div key={row.courseId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-4 text-xs">
                  <span className="font-medium text-slate-900 truncate">
                    {row.title}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    {row.avgProgress}% ({row.enrolledCount} siswa)
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full transition-all"
                    style={{ width: `${Math.max(row.avgProgress, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quiz Distribution */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-teal-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Distribusi Hasil Kuis
            </h3>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Rata-rata Skor Keseluruhan</p>
              <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                {metrics.averageQuizScore}%
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-emerald-800 font-semibold">Lulus Evaluasi</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {passedCount} percobaan ({metrics.quizPassRate}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full"
                  style={{ width: `${metrics.quizPassRate}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-red-800 font-semibold">Belum Lulus</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {failedCount} percobaan ({100 - metrics.quizPassRate}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full"
                  style={{
                    width: `${
                      state.quizAttempts.length > 0 ? 100 - metrics.quizPassRate : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Detailed Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-slate-900">
            Matriks Keterlibatan Kursus
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Judul Kursus</th>
                <th className="py-3 px-5">Kategori</th>
                <th className="py-3 px-5 text-right">Siswa</th>
                <th className="py-3 px-5 text-right">Tuntas 100%</th>
                <th className="py-3 px-5 text-right">Rata-rata Progres</th>
                <th className="py-3 px-5 text-right">Rata-rata Kuis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {rows.map((row) => (
                <tr key={row.courseId} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-medium text-slate-900">{row.title}</td>
                  <td className="py-3 px-5 text-xs text-slate-600">{row.category}</td>
                  <td className="py-3 px-5 font-mono text-right text-slate-700 tabular-nums">
                    {row.enrolledCount}
                  </td>
                  <td className="py-3 px-5 font-mono text-right text-slate-700 tabular-nums">
                    {row.completedCount}
                  </td>
                  <td className="py-3 px-5 font-mono text-right font-semibold text-slate-900 tabular-nums">
                    {row.avgProgress}%
                  </td>
                  <td className="py-3 px-5 font-mono text-right font-semibold text-slate-900 tabular-nums">
                    {row.avgQuizScore !== null ? `${row.avgQuizScore}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
