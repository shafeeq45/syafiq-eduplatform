import React, { useMemo, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import type { QuizQuestion } from '../../types/lms';

export function QuizManagement() {
  const { state, upsertQuiz, upsertQuestion, deleteQuestion } = useLms();

  const [selectedQuizId, setSelectedQuizId] = useState<string>(
    () => state.quizzes[0]?.id ?? ''
  );

  // Create Quiz form
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizCourseId, setQuizCourseId] = useState(state.courses[0]?.id ?? '');
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);

  // Question form
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const activeQuiz =
    state.quizzes.find((q) => q.id === selectedQuizId) ?? state.quizzes[0];

  const questions = useMemo(() => {
    if (!activeQuiz) return [];
    return state.questions
      .filter((qq) => qq.quizId === activeQuiz.id)
      .sort((a, b) => a.order - b.order);
  }, [state.questions, activeQuiz]);

  const handleSaveQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (quizTitle.trim().length < 3 || !quizCourseId) return;
    const saved = upsertQuiz({
      courseId: quizCourseId,
      title: quizTitle.trim(),
      description: quizDesc.trim() || 'Evaluasi pemahaman materi kursus.',
      passingScore: Number(passingScore) || 70,
      timeLimitMinutes: Number(timeLimitMinutes) || 15,
    });
    setSelectedQuizId(saved.id);
    setQuizTitle('');
    setQuizDesc('');
    setShowQuizForm(false);
  };

  const openCreateQuestion = () => {
    setEditingQuestion(null);
    setPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIndex(0);
    setExplanation('');
    setFormError(null);
    setShowQuestionForm(true);
  };

  const openEditQuestion = (q: QuizQuestion) => {
    setEditingQuestion(q);
    setPrompt(q.prompt);
    setOptA(q.options[0] ?? '');
    setOptB(q.options[1] ?? '');
    setOptC(q.options[2] ?? '');
    setOptD(q.options[3] ?? '');
    setCorrectIndex(q.correctOptionIndex);
    setExplanation(q.explanation);
    setFormError(null);
    setShowQuestionForm(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    if (prompt.trim().length < 5) {
      setFormError('Teks pertanyaan minimal 5 karakter.');
      return;
    }
    const opts = [optA.trim(), optB.trim(), optC.trim(), optD.trim()];
    if (opts.some((o) => o.length === 0)) {
      setFormError('Keempat pilihan jawaban (A, B, C, D) wajib diisi.');
      return;
    }
    upsertQuestion({
      id: editingQuestion?.id,
      quizId: activeQuiz.id,
      prompt: prompt.trim(),
      options: opts,
      correctOptionIndex: correctIndex,
      explanation: explanation.trim() || 'Pembahasan merujuk pada materi modul terkait.',
    });
    setShowQuestionForm(false);
    setEditingQuestion(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Manajemen Kuis & Pertanyaan
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Buat evaluasi kursus, atur batas nilai kelulusan, dan kelola bank soal pilihan ganda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="admin-quiz-select" className="sr-only">
            Pilih Kuis
          </label>
          <select
            id="admin-quiz-select"
            value={activeQuiz?.id ?? ''}
            onChange={(e) => {
              setSelectedQuizId(e.target.value);
              setShowQuestionForm(false);
            }}
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 max-w-xs"
          >
            {state.quizzes.map((qz) => (
              <option key={qz.id} value={qz.id}>
                {qz.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowQuizForm((s) => !s)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Buat Kuis Baru
          </button>

          {activeQuiz && (
            <button
              type="button"
              onClick={openCreateQuestion}
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Tambah Pertanyaan
            </button>
          )}
        </div>
      </section>

      {showQuizForm && (
        <form
          onSubmit={handleSaveQuiz}
          className="bg-white border border-teal-300 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="md:col-span-2 flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Buat Kuis Evaluasi Baru
            </h3>
            <button
              type="button"
              onClick={() => setShowQuizForm(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup form kuis"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label htmlFor="new-quiz-course" className="block text-xs font-medium text-slate-700 mb-1">
              Kursus Terkait
            </label>
            <select
              id="new-quiz-course"
              value={quizCourseId}
              onChange={(e) => setQuizCourseId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            >
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="new-quiz-title" className="block text-xs font-medium text-slate-700 mb-1">
              Judul Kuis
            </label>
            <input
              id="new-quiz-title"
              type="text"
              required
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              placeholder="Contoh: Kuis Pemahaman Modul 2"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label htmlFor="new-quiz-pass" className="block text-xs font-medium text-slate-700 mb-1">
              Nilai Minimal Lulus (%)
            </label>
            <input
              id="new-quiz-pass"
              type="number"
              min={10}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label htmlFor="new-quiz-time" className="block text-xs font-medium text-slate-700 mb-1">
              Batas Waktu (Menit)
            </label>
            <input
              id="new-quiz-time"
              type="number"
              min={5}
              max={120}
              value={timeLimitMinutes}
              onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="md:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowQuizForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold"
            >
              Simpan Kuis
            </button>
          </div>
        </form>
      )}

      {showQuestionForm && (
        <section className="bg-white border border-teal-300 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              {editingQuestion ? 'Edit Pertanyaan Kuis' : 'Tambah Pertanyaan Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setShowQuestionForm(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup form pertanyaan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <form onSubmit={handleSaveQuestion} className="space-y-4">
            <div>
              <label htmlFor="q-prompt" className="block text-xs font-medium text-slate-700 mb-1">
                Teks Pertanyaan
              </label>
              <textarea
                id="q-prompt"
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Tuliskan pertanyaan pilihan ganda..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-opt-a" className="block text-xs font-medium text-slate-700 mb-1">
                  Pilihan A
                </label>
                <input
                  id="q-opt-a"
                  type="text"
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label htmlFor="q-opt-b" className="block text-xs font-medium text-slate-700 mb-1">
                  Pilihan B
                </label>
                <input
                  id="q-opt-b"
                  type="text"
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label htmlFor="q-opt-c" className="block text-xs font-medium text-slate-700 mb-1">
                  Pilihan C
                </label>
                <input
                  id="q-opt-c"
                  type="text"
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label htmlFor="q-opt-d" className="block text-xs font-medium text-slate-700 mb-1">
                  Pilihan D
                </label>
                <input
                  id="q-opt-d"
                  type="text"
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="q-correct" className="block text-xs font-medium text-slate-700 mb-1">
                  Kunci Jawaban Benar
                </label>
                <select
                  id="q-correct"
                  value={correctIndex}
                  onChange={(e) => setCorrectIndex(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value={0}>Pilihan A</option>
                  <option value={1}>Pilihan B</option>
                  <option value={2}>Pilihan C</option>
                  <option value={3}>Pilihan D</option>
                </select>
              </div>

              <div>
                <label htmlFor="q-expl" className="block text-xs font-medium text-slate-700 mb-1">
                  Pembahasan Singkat
                </label>
                <input
                  id="q-expl"
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Alasan mengapa pilihan tersebut benar..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuestionForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold"
              >
                {editingQuestion ? 'Simpan Perubahan' : 'Simpan Pertanyaan'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Active Quiz Info & Question List */}
      {activeQuiz && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {activeQuiz.title}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Kursus:{' '}
                {state.courses.find((c) => c.id === activeQuiz.courseId)?.title ?? '-'} ·
                Nilai Lulus{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {activeQuiz.passingScore}%
                </span>{' '}
                ·{' '}
                <span className="font-mono tabular-nums">
                  {questions.length} soal
                </span>
              </p>
            </div>
          </div>

          {questions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada pertanyaan untuk kuis ini. Klik "Tambah Pertanyaan" untuk menambahkan soal.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditQuestion(q)}
                        aria-label={`Edit pertanyaan nomor ${idx + 1}`}
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteQuestion(q.id)}
                        aria-label={`Hapus pertanyaan nomor ${idx + 1}`}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correctOptionIndex;
                      return (
                        <div
                          key={oIdx}
                          className={`px-3 py-2 rounded-lg border flex items-center gap-2 ${
                            isCorrect
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {isCorrect && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span>
                            {String.fromCharCode(65 + oIdx)}. {opt}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
