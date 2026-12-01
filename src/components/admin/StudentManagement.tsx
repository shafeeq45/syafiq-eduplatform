import React, { useMemo, useState } from 'react';
import { Eye, Search, UserPlus, X } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { calculateCourseProgress, getStudentSummary } from '../../utils/lmsLogic';
import type { UserProfile } from '../../types/lms';

export function StudentManagement() {
  const { state, addDemoStudentByAdmin, toggleStudentStatus } = useLms();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'aktif' | 'nonaktif'>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const students = useMemo(
    () => state.users.filter((u) => u.role === 'student'),
    [state.users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (q && !`${s.name} ${s.email}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, search, statusFilter]);

  const selectedStudent: UserProfile | undefined = useMemo(
    () => students.find((s) => s.id === selectedStudentId),
    [students, selectedStudentId]
  );

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 3) {
      setErrorMsg('Nama siswa minimal 3 karakter.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    const res = addDemoStudentByAdmin(name, email, bio);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Gagal menambahkan siswa.');
      return;
    }
    setName('');
    setEmail('');
    setBio('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Manajemen Siswa
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Pantau peserta didik aktif, progres per kursus, dan status keikutsertaan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((s) => !s)}
          className="px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Siswa Demo
        </button>
      </section>

      {showAddForm && (
        <form
          onSubmit={handleAddStudent}
          className="bg-white border border-teal-300 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Daftarkan Akun Siswa Demo Baru
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup form tambah siswa"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="stu-name" className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                id="stu-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Kevin Hartono"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label htmlFor="stu-email" className="block text-xs font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                id="stu-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kevin.demo@eduplatform.id"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label htmlFor="stu-bio" className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan / Program
              </label>
              <input
                id="stu-bio"
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Batch Desain UI/UX"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold"
            >
              Simpan Siswa
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          className={`${
            selectedStudent ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white border border-slate-200 rounded-xl overflow-hidden`}
        >
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="student-search" className="sr-only">
                Cari siswa
              </label>
              <input
                id="student-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau email siswa..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(['all', 'aktif', 'nonaktif'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === tab
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'Semua' : tab === 'aktif' ? 'Aktif' : 'Nonaktif'}
                </button>
              ))}
            </div>
          </div>

          <div className="md:hidden divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Tidak ada siswa yang sesuai pencarian.
              </p>
            ) : (
              filtered.map((stu) => {
                const summary = getStudentSummary(stu, state);
                return (
                  <div key={stu.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-slate-900 truncate">
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{stu.email}</p>
                        <p className="text-xs text-slate-600 mt-1 tabular-nums">
                          {summary.enrolledCourses} kursus · Progres {summary.avgProgress}%
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStudentStatus(stu.id)}
                        className={`text-xs font-semibold shrink-0 ${
                          stu.status === 'aktif' ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {stu.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentId(stu.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Rincian Progres
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Nama Siswa</th>
                  <th className="py-3 px-5 text-right">Kursus</th>
                  <th className="py-3 px-5 text-right">Progres</th>
                  <th className="py-3 px-5 text-right">Rata-rata Kuis</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                      Tidak ada siswa yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  filtered.map((stu) => {
                    const summary = getStudentSummary(stu, state);
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-5">
                          <p className="font-medium text-slate-900">{stu.name}</p>
                          <p className="text-xs text-slate-500">{stu.email}</p>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-right text-slate-700 tabular-nums">
                          {summary.enrolledCourses}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-right text-slate-900 font-semibold tabular-nums">
                          {summary.avgProgress}%
                        </td>
                        <td className="py-3.5 px-5 font-mono text-right text-slate-700 tabular-nums">
                          {summary.avgQuizScore !== null ? `${summary.avgQuizScore}%` : '—'}
                        </td>
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => toggleStudentStatus(stu.id)}
                            className={`text-xs font-semibold underline-offset-2 hover:underline ${
                              stu.status === 'aktif'
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {stu.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentId(stu.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Rincian
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {selectedStudent && (
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs text-slate-500">{selectedStudent.email}</p>
                {selectedStudent.bio && (
                  <p className="text-xs text-slate-600 mt-1">{selectedStudent.bio}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Tutup detail siswa"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-700">
                Kursus yang Diikuti
              </h4>
              {state.enrollments.filter((e) => e.studentId === selectedStudent.id)
                .length === 0 ? (
                <p className="text-xs text-slate-500">
                  Siswa ini belum mendaftar pada kursus mana pun.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {state.enrollments
                    .filter((e) => e.studentId === selectedStudent.id)
                    .map((enr) => {
                      const course = state.courses.find((c) => c.id === enr.courseId);
                      if (!course) return null;
                      const prog = calculateCourseProgress(
                        course.id,
                        state.lessons,
                        enr
                      );
                      return (
                        <div
                          key={enr.id}
                          className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-900">
                              {course.title}
                            </span>
                            <span className="font-mono font-bold text-slate-900 tabular-nums">
                              {prog.percentage}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-teal-700 rounded-full"
                              style={{ width: `${prog.percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-200">
              <h4 className="text-xs font-semibold text-slate-700">
                Riwayat Evaluasi Kuis
              </h4>
              {state.quizAttempts.filter((a) => a.studentId === selectedStudent.id)
                .length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada riwayat kuis.</p>
              ) : (
                <div className="space-y-2">
                  {state.quizAttempts
                    .filter((a) => a.studentId === selectedStudent.id)
                    .map((att) => {
                      const quiz = state.quizzes.find((q) => q.id === att.quizId);
                      return (
                        <div
                          key={att.id}
                          className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-b-0"
                        >
                          <span className="text-slate-700 truncate pr-2">
                            {quiz?.title ?? 'Kuis'}
                          </span>
                          <span
                            className={`font-mono font-semibold tabular-nums shrink-0 ${
                              att.passed ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {att.score}% ({att.passed ? 'Lulus' : 'Belum lulus'})
                          </span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
