import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import type { QuizAttempt } from '../../types/lms';

interface QuizInterfaceProps {
  initialQuizId?: string;
  onBackToCourse: (courseId: string) => void;
}

export function QuizInterface({
  initialQuizId,
  onBackToCourse,
}: QuizInterfaceProps) {
  const { state, currentUser, submitQuiz } = useLms();

  const publishedCourses = useMemo(
    () => new Set(state.courses.filter((c) => c.status === 'published').map((c) => c.id)),
    [state.courses]
  );

  const availableQuizzes = useMemo(
    () => state.quizzes.filter((q) => publishedCourses.has(q.courseId)),
    [state.quizzes, publishedCourses]
  );

  const [selectedQuizId, setSelectedQuizId] = useState<string>(
    () => initialQuizId ?? availableQuizzes[0]?.id ?? ''
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  const activeQuiz =
    availableQuizzes.find((q) => q.id === selectedQuizId) ?? availableQuizzes[0];

  const questions = useMemo(() => {
    if (!activeQuiz) return [];
    return state.questions
      .filter((qq) => qq.quizId === activeQuiz.id)
      .sort((a, b) => a.order - b.order);
  }, [state.questions, activeQuiz]);

  const handleSelectQuiz = (quizId: string) => {
    setSelectedQuizId(quizId);
    setAnswers({});
    setCurrentQuestionIdx(0);
    setValidationError(null);
    setSubmittedAttempt(null);
  };

  if (!activeQuiz) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Belum ada kuis yang tersedia
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Admin belum mempublikasikan kuis evaluasi untuk kursus saat ini.
        </p>
      </div>
    );
  }

  const course = state.courses.find((c) => c.id === activeQuiz.courseId);
  const studentAttempts = currentUser
    ? state.quizAttempts.filter(
        (a) => a.studentId === currentUser.id && a.quizId === activeQuiz.id
      )
    : [];

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
    setValidationError(null);
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (questions.length === 0) return;
    const unanswered = questions.filter((q) => answers[q.id] === undefined);
    if (unanswered.length > 0) {
      setValidationError(
        `Masih ada ${unanswered.length} pertanyaan yang belum dijawab. Lengkapi semua jawaban sebelum mengirim.`
      );
      return;
    }
    const result = submitQuiz(activeQuiz.id, answers);
    if (result) {
      setSubmittedAttempt(result);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentQuestionIdx(0);
    setValidationError(null);
    setSubmittedAttempt(null);
  };

  const activeQuestion = questions[currentQuestionIdx];

  return (
    <div className="space-y-6">
      {/* Quiz Selector Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            {course?.title ?? 'Kursus'} · Nilai minimal lulus{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {activeQuiz.passingScore}%
            </span>
          </p>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            {activeQuiz.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="quiz-selector" className="sr-only">
            Pilih Kuis Evaluasi
          </label>
          <select
            id="quiz-selector"
            value={activeQuiz.id}
            onChange={(e) => handleSelectQuiz(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {availableQuizzes.map((qz) => (
              <option key={qz.id} value={qz.id}>
                {qz.title}
              </option>
            ))}
          </select>
          {course && (
            <button
              type="button"
              onClick={() => onBackToCourse(course.id)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Ke Kursus
            </button>
          )}
        </div>
      </section>

      {questions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600">
            Kuis ini belum memiliki daftar pertanyaan.
          </p>
        </div>
      ) : submittedAttempt ? (
        /* Results & Review View */
        <section className="space-y-6">
          <div
            className={`bg-white border rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
              submittedAttempt.passed ? 'border-emerald-300' : 'border-red-300'
            }`}
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-bold">
                {submittedAttempt.passed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-800">STATUS: LULUS EVALUASI</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-800">STATUS: BELUM LULUS</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                Skor Akhir Anda:{' '}
                <span className="font-mono tabular-nums">{submittedAttempt.score}%</span>
              </h3>
              <p className="text-sm text-slate-600">
                Jawaban benar:{' '}
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {submittedAttempt.correctCount} dari {submittedAttempt.totalQuestions}
                </span>{' '}
                soal · Batas lulus {activeQuiz.passingScore}%
              </p>
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Kuis
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h4 className="font-display text-base font-bold text-slate-900">
              Pembahasan Jawaban
            </h4>
            <div className="divide-y divide-slate-200">
              {questions.map((q, idx) => {
                const userAnswer = submittedAttempt.answers[q.id];
                const isCorrect = userAnswer === q.correctOptionIndex;
                return (
                  <div key={q.id} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {idx + 1}. {q.prompt}
                      </p>
                      <span
                        className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Benar
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" /> Salah
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Jawaban Anda:{' '}
                      <strong className="text-slate-900">
                        {q.options[userAnswer] ?? '-'}
                      </strong>
                    </p>
                    {!isCorrect && (
                      <p className="text-xs text-emerald-800">
                        Kunci Jawaban:{' '}
                        <strong>{q.options[q.correctOptionIndex]}</strong>
                      </p>
                    )}
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Active Quiz Answering Interface */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-4">
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                Pertanyaan {currentQuestionIdx + 1} dari {questions.length}
              </span>
              <span className="font-mono tabular-nums">
                Batas waktu referensi: {activeQuiz.timeLimitMinutes} menit
              </span>
            </div>

            {validationError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {activeQuestion && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  {activeQuestion.prompt}
                </h3>

                <fieldset className="space-y-2.5">
                  <legend className="sr-only">Pilihan jawaban</legend>
                  {activeQuestion.options.map((opt, idx) => {
                    const selected = answers[activeQuestion.id] === idx;
                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50/60 text-slate-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${activeQuestion.id}`}
                          checked={selected}
                          onChange={() => handleOptionSelect(activeQuestion.id, idx)}
                          className="mt-0.5 accent-blue-700"
                        />
                        <span className="text-sm leading-relaxed">{opt}</span>
                      </label>
                    );
                  })}
                </fieldset>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
              >
                Soal Sebelumnya
              </button>

              {currentQuestionIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentQuestionIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  Soal Berikutnya
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Kirim & Lihat Nilai
                </button>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h4 className="font-display text-sm font-bold text-slate-900">
              Navigasi Nomor Soal
            </h4>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                const isCurrent = idx === currentQuestionIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentQuestionIdx(idx)}
                    aria-label={`Soal nomor ${idx + 1}`}
                    className={`h-10 rounded-lg text-xs font-mono font-semibold tabular-nums border transition-colors ${
                      isCurrent
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : answered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              Terjawab:{' '}
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {Object.keys(answers).length}/{questions.length}
              </span>
            </p>
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              Selesaikan Kuis Sekarang
            </button>

            {studentAttempts.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  Riwayat Skor Sebelumnya
                </p>
                {studentAttempts.slice(0, 3).map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between text-xs text-slate-600"
                  >
                    <span>{att.submittedAt}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {att.score}% ({att.passed ? 'Lulus' : 'Belum lulus'})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
