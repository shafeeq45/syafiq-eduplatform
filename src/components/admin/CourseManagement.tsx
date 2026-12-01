import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import type { Course, CourseLevel, CourseStatus } from '../../types/lms';

const DEFAULT_THUMBNAILS = [
  '/src/assets/images/course_web_fullstack_1796143168170.jpg',
  '/src/assets/images/course_uiux_design_1796143168273.jpg',
  '/src/assets/images/course_data_python_1796143168524.jpg',
  '/src/assets/images/course_product_mgmt_1796143168850.jpg',
  '/src/assets/images/course_cyber_security_1796143170076.jpg',
];

export function CourseManagement() {
  const { state, upsertCourse, deleteCourse, toggleCourseStatus } = useLms();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CourseStatus>('all');
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Pemrograman');
  const [level, setLevel] = useState<CourseLevel>('Pemula');
  const [instructor, setInstructor] = useState('');
  const [instructorRole, setInstructorRole] = useState('Instruktur EduPlatform');
  const [estimatedHours, setEstimatedHours] = useState(8);
  const [status, setStatus] = useState<CourseStatus>('published');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.courses.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (q && !`${c.title} ${c.category} ${c.instructor}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.courses, search, statusFilter]);

  const openCreateForm = () => {
    setEditingCourse(null);
    setTitle('');
    setCategory('Pemrograman');
    setLevel('Pemula');
    setInstructor('');
    setInstructorRole('Instruktur EduPlatform');
    setEstimatedHours(8);
    setStatus('published');
    setDescription('');
    setObjectivesText('Memahami konsep inti materi secara terstruktur.');
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (course: Course) => {
    setEditingCourse(course);
    setTitle(course.title);
    setCategory(course.category);
    setLevel(course.level);
    setInstructor(course.instructor);
    setInstructorRole(course.instructorRole);
    setEstimatedHours(course.estimatedHours);
    setStatus(course.status);
    setDescription(course.description);
    setObjectivesText(course.objectives.join('\n'));
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setFormError('Judul kursus minimal 4 karakter.');
      return;
    }
    if (instructor.trim().length < 2) {
      setFormError('Nama instruktur wajib diisi.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Deskripsi kursus minimal 10 karakter.');
      return;
    }

    const objectives = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    upsertCourse({
      id: editingCourse?.id,
      title: title.trim(),
      slug: editingCourse?.slug ?? '',
      category: category.trim(),
      level,
      instructor: instructor.trim(),
      instructorRole: instructorRole.trim() || 'Instruktur EduPlatform',
      description: description.trim(),
      objectives: objectives.length > 0 ? objectives : ['Menguasai materi dasar kursus.'],
      prerequisites: editingCourse?.prerequisites ?? ['Minat belajar aktif.'],
      thumbnailUrl:
        editingCourse?.thumbnailUrl ??
        DEFAULT_THUMBNAILS[state.courses.length % DEFAULT_THUMBNAILS.length],
      status,
      estimatedHours: Number(estimatedHours) || 6,
    });

    setIsFormOpen(false);
    setEditingCourse(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Manajemen Kursus
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Tambah, ubah detail, atur status publikasi, atau hapus katalog kursus.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Kursus Baru
        </button>
      </section>

      {isFormOpen && (
        <section className="bg-white border border-teal-300 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingCourse ? `Edit Kursus: ${editingCourse.title}` : 'Buat Kursus Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup formulir kursus"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="course-title" className="block text-xs font-medium text-slate-700 mb-1">
                Judul Kursus
              </label>
              <input
                id="course-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pengembangan API dengan Node.js & PostgreSQL"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label htmlFor="course-category" className="block text-xs font-medium text-slate-700 mb-1">
                Kategori
              </label>
              <input
                id="course-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label htmlFor="course-level" className="block text-xs font-medium text-slate-700 mb-1">
                Tingkat Kesulitan
              </label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="Pemula">Pemula</option>
                <option value="Menengah">Menengah</option>
                <option value="Lanjutan">Lanjutan</option>
              </select>
            </div>

            <div>
              <label htmlFor="course-instructor" className="block text-xs font-medium text-slate-700 mb-1">
                Nama Instruktur
              </label>
              <input
                id="course-instructor"
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="Contoh: Reza Gunawan"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="course-hours" className="block text-xs font-medium text-slate-700 mb-1">
                  Estimasi Jam
                </label>
                <input
                  id="course-hours"
                  type="number"
                  min={1}
                  max={200}
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label htmlFor="course-status" className="block text-xs font-medium text-slate-700 mb-1">
                  Status Publikasi
                </label>
                <select
                  id="course-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CourseStatus)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="published">Publik</option>
                  <option value="draft">Draf</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="course-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Deskripsi Kursus
              </label>
              <textarea
                id="course-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan cakupan materi dan hasil belajar kursus..."
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="course-obj" className="block text-xs font-medium text-slate-700 mb-1">
                Tujuan Pembelajaran (1 baris per poin)
              </label>
              <textarea
                id="course-obj"
                rows={2}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
              >
                {editingCourse ? 'Simpan Perubahan' : 'Simpan Kursus'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filter + Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="admin-course-search" className="sr-only">
              Cari kursus
            </label>
            <input
              id="admin-course-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kategori, atau instruktur..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(['all', 'published', 'draft'] as const).map((tab) => (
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
                {tab === 'all' ? 'Semua' : tab === 'published' ? 'Publik' : 'Draf'}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <p className="py-8 px-4 text-center text-sm text-slate-500">
              Tidak ada kursus yang cocok dengan filter pencarian.
            </p>
          ) : (
            filtered.map((course) => {
              const lessonCount = state.lessons.filter(
                (l) => l.courseId === course.id
              ).length;
              return (
                <div key={course.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {course.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {course.category} · {course.level} ·{' '}
                        <span className="tabular-nums">{lessonCount} materi</span>
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Instruktur: {course.instructor}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCourseStatus(course.id)}
                      className={`text-xs font-semibold shrink-0 underline-offset-2 hover:underline ${
                        course.status === 'published'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {course.status === 'published' ? 'Publik' : 'Draf'}
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {confirmDeleteId === course.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteCourse(course.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Konfirmasi Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditForm(course)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(course.id)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Judul Kursus</th>
                <th className="py-3 px-5">Kategori & Tingkat</th>
                <th className="py-3 px-5">Instruktur</th>
                <th className="py-3 px-5 text-right">Materi</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-5 text-center text-sm text-slate-500">
                    Tidak ada kursus yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((course) => {
                  const lessonCount = state.lessons.filter(
                    (l) => l.courseId === course.id
                  ).length;
                  return (
                    <tr key={course.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-medium text-slate-900">
                        {course.title}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600">
                        {course.category} · {course.level}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-700">
                        {course.instructor}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-right text-slate-700 tabular-nums">
                        {lessonCount}
                      </td>
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => toggleCourseStatus(course.id)}
                          className={`text-xs font-semibold underline-offset-2 hover:underline ${
                            course.status === 'published'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {course.status === 'published' ? 'Publik' : 'Draf'}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {confirmDeleteId === course.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                deleteCourse(course.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded border border-slate-200 text-xs text-slate-700"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(course)}
                              aria-label={`Edit kursus ${course.title}`}
                              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(course.id)}
                              aria-label={`Hapus kursus ${course.title}`}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
