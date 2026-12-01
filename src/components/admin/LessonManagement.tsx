import React, { useMemo, useState } from 'react';
import { FolderPlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import type { Lesson, LessonType } from '../../types/lms';

export function LessonManagement() {
  const { state, addModule, upsertLesson, deleteLesson } = useLms();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => state.courses[0]?.id ?? ''
  );

  // Module creation state
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [modTitle, setModTitle] = useState('');
  const [modDesc, setModDesc] = useState('');

  // Lesson form state
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [moduleId, setModuleId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<LessonType>('artikel');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [summary, setSummary] = useState('');
  const [contentText, setContentText] = useState('');
  const [takeawaysText, setTakeawaysText] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const courseModules = useMemo(
    () =>
      state.modules
        .filter((m) => m.courseId === selectedCourseId)
        .sort((a, b) => a.order - b.order),
    [state.modules, selectedCourseId]
  );

  const courseLessons = useMemo(
    () =>
      state.lessons
        .filter((l) => l.courseId === selectedCourseId)
        .sort((a, b) => a.order - b.order),
    [state.lessons, selectedCourseId]
  );

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (modTitle.trim().length < 3 || !selectedCourseId) return;
    const created = addModule(selectedCourseId, modTitle, modDesc);
    setModTitle('');
    setModDesc('');
    setShowModuleForm(false);
    setModuleId(created.id);
  };

  const openCreateLesson = (targetModuleId?: string) => {
    setEditingLesson(null);
    setModuleId(targetModuleId ?? courseModules[0]?.id ?? '');
    setTitle('');
    setType('artikel');
    setDurationMinutes(15);
    setSummary('');
    setContentText('');
    setTakeawaysText('');
    setCodeSnippet('');
    setErrorMsg(null);
    setShowLessonForm(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setModuleId(lesson.moduleId);
    setTitle(lesson.title);
    setType(lesson.type);
    setDurationMinutes(lesson.durationMinutes);
    setSummary(lesson.summary);
    setContentText(lesson.contentParagraphs.join('\n\n'));
    setTakeawaysText(lesson.keyTakeaways.join('\n'));
    setCodeSnippet(lesson.codeSnippet ?? '');
    setErrorMsg(null);
    setShowLessonForm(true);
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleId) {
      setErrorMsg('Pilih atau buat modul terlebih dahulu.');
      return;
    }
    if (title.trim().length < 3) {
      setErrorMsg('Judul pelajaran minimal 3 karakter.');
      return;
    }
    if (summary.trim().length < 5) {
      setErrorMsg('Ringkasan materi wajib diisi.');
      return;
    }

    const paragraphs = contentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const takeaways = takeawaysText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    upsertLesson({
      id: editingLesson?.id,
      courseId: selectedCourseId,
      moduleId,
      title: title.trim(),
      type,
      durationMinutes: Number(durationMinutes) || 10,
      summary: summary.trim(),
      contentParagraphs:
        paragraphs.length > 0 ? paragraphs : [summary.trim()],
      keyTakeaways:
        takeaways.length > 0 ? takeaways : ['Pahami konsep inti dari materi ini.'],
      codeSnippet: codeSnippet.trim() || undefined,
      videoDurationLabel:
        type === 'video' ? `${Number(durationMinutes) || 10}:00 HD` : undefined,
    });

    setShowLessonForm(false);
    setEditingLesson(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Manajemen Pelajaran & Materi Belajar
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Atur struktur modul, materi bacaan, video, dan latihan praktik per kursus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="lesson-course-select" className="sr-only">
            Pilih Kursus
          </label>
          <select
            id="lesson-course-select"
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setShowLessonForm(false);
            }}
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 max-w-xs"
          >
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowModuleForm((s) => !s)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" />
            Tambah Modul
          </button>

          <button
            type="button"
            onClick={() => openCreateLesson()}
            className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Tambah Pelajaran
          </button>
        </div>
      </section>

      {showModuleForm && (
        <form
          onSubmit={handleCreateModule}
          className="bg-white border border-teal-300 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-5">
            <label htmlFor="mod-title" className="block text-xs font-medium text-slate-700 mb-1">
              Judul Modul Baru
            </label>
            <input
              id="mod-title"
              type="text"
              required
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              placeholder="Contoh: Modul 3: Optimasi & Deployment"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div className="md:col-span-5">
            <label htmlFor="mod-desc" className="block text-xs font-medium text-slate-700 mb-1">
              Deskripsi Singkat
            </label>
            <input
              id="mod-desc"
              type="text"
              value={modDesc}
              onChange={(e) => setModDesc(e.target.value)}
              placeholder="Ringkasan topik modul..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-3 rounded-lg bg-teal-700 text-white text-xs font-semibold"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setShowModuleForm(false)}
              className="py-2 px-3 rounded-lg border border-slate-200 text-xs text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {showLessonForm && (
        <section className="bg-white border border-teal-300 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingLesson ? `Edit Pelajaran: ${editingLesson.title}` : 'Tambah Pelajaran Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setShowLessonForm(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup formulir pelajaran"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSaveLesson} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="les-module" className="block text-xs font-medium text-slate-700 mb-1">
                Modul Tujuan
              </label>
              <select
                id="les-module"
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {courseModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="les-title" className="block text-xs font-medium text-slate-700 mb-1">
                Judul Pelajaran
              </label>
              <input
                id="les-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pengenalan State Management"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label htmlFor="les-type" className="block text-xs font-medium text-slate-700 mb-1">
                Jenis Materi
              </label>
              <select
                id="les-type"
                value={type}
                onChange={(e) => setType(e.target.value as LessonType)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="artikel">Artikel Bacaan</option>
                <option value="video">Video Pembelajaran</option>
                <option value="praktik">Latihan Praktik</option>
              </select>
            </div>

            <div>
              <label htmlFor="les-duration" className="block text-xs font-medium text-slate-700 mb-1">
                Durasi (Menit)
              </label>
              <input
                id="les-duration"
                type="number"
                min={1}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="les-summary" className="block text-xs font-medium text-slate-700 mb-1">
                Ringkasan Singkat
              </label>
              <input
                id="les-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan satu kalimat mengenai inti pelajaran..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="les-content" className="block text-xs font-medium text-slate-700 mb-1">
                Isi Materi Pembelajaran (pisahkan paragraf dengan baris kosong)
              </label>
              <textarea
                id="les-content"
                rows={4}
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
                placeholder="Tuliskan penjelasan lengkap materi pelajaran..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label htmlFor="les-takeaways" className="block text-xs font-medium text-slate-700 mb-1">
                Poin Kunci (1 baris per poin)
              </label>
              <textarea
                id="les-takeaways"
                rows={3}
                value={takeawaysText}
                onChange={(e) => setTakeawaysText(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label htmlFor="les-code" className="block text-xs font-medium text-slate-700 mb-1">
                Cuplikan Kode (Opsional)
              </label>
              <textarea
                id="les-code"
                rows={3}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowLessonForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
              >
                {editingLesson ? 'Simpan Perubahan' : 'Simpan Pelajaran'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Modules & Lessons List */}
      <div className="space-y-4">
        {courseModules.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-600">
              Kursus ini belum memiliki modul. Klik "Tambah Modul" untuk memulai.
            </p>
          </div>
        ) : (
          courseModules.map((mod) => {
            const lessons = courseLessons.filter((l) => l.moduleId === mod.id);
            return (
              <section
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{mod.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateLesson(mod.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah ke Modul
                  </button>
                </div>

                {lessons.length === 0 ? (
                  <p className="px-5 py-4 text-xs text-slate-500">
                    Belum ada materi di modul ini.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {lessons.map((les) => (
                      <div
                        key={les.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {les.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {les.type === 'video'
                              ? 'Video'
                              : les.type === 'praktik'
                              ? 'Praktik'
                              : 'Artikel'}{' '}
                            · <span className="tabular-nums">{les.durationMinutes} menit</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditLesson(les)}
                            aria-label={`Edit pelajaran ${les.title}`}
                            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteLesson(les.id)}
                            aria-label={`Hapus pelajaran ${les.title}`}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
