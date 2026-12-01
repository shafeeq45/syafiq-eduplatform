import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FileText,
  Pause,
  Play,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { calculateCourseProgress } from '../../utils/lmsLogic';

interface LessonPlayerProps {
  courseId: string;
  initialLessonId?: string;
  onBackToCourse: (courseId: string) => void;
  onOpenQuiz: (quizId: string) => void;
}

export function LessonPlayer({
  courseId,
  initialLessonId,
  onBackToCourse,
  onOpenQuiz,
}: LessonPlayerProps) {
  const { state, currentUser, toggleLessonComplete, markLessonAccessed } = useLms();

  const course = state.courses.find((c) => c.id === courseId);
  const modules = state.modules
    .filter((m) => m.courseId === courseId)
    .sort((a, b) => a.order - b.order);
  const lessons = state.lessons
    .filter((l) => l.courseId === courseId)
    .sort((a, b) => a.order - b.order);
  const courseQuiz = state.quizzes.find((q) => q.courseId === courseId);

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => initialLessonId ?? lessons[0]?.id ?? ''
  );
  const [videoPlaying, setVideoPlaying] = useState(false);

  useEffect(() => {
    if (initialLessonId && lessons.some((l) => l.id === initialLessonId)) {
      setActiveLessonId(initialLessonId);
    } else if (lessons.length > 0 && !lessons.some((l) => l.id === activeLessonId)) {
      setActiveLessonId(lessons[0].id);
    }
  }, [initialLessonId, lessons, activeLessonId]);

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0];

  useEffect(() => {
    if (activeLesson) {
      markLessonAccessed(courseId, activeLesson.id);
      setVideoPlaying(false);
    }
  }, [courseId, activeLesson?.id]);

  if (!course || !activeLesson) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-sm text-slate-600">
          Materi pelajaran untuk kursus ini belum tersedia.
        </p>
        <button
          type="button"
          onClick={() => onBackToCourse(courseId)}
          className="mt-4 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold"
        >
          Kembali ke Detail Kursus
        </button>
      </div>
    );
  }

  const enrollment = currentUser
    ? state.enrollments.find(
        (e) => e.studentId === currentUser.id && e.courseId === courseId
      )
    : undefined;
  const completedSet = new Set(enrollment?.completedLessonIds ?? []);
  const isCompleted = completedSet.has(activeLesson.id);
  const progress = calculateCourseProgress(courseId, state.lessons, enrollment);

  const currentIndex = lessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const lessonTypeLabel =
    activeLesson.type === 'video'
      ? 'Materi Video'
      : activeLesson.type === 'praktik'
      ? 'Latihan Praktik'
      : 'Materi Bacaan';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onBackToCourse(course.id)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke {course.title}
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span>
            Progres Kursus:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {progress.completedCount}/{progress.totalLessons} ({progress.percentage}%)
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Lesson Stage */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {activeLesson.type === 'video' && (
            <div className="bg-slate-900 text-white p-6 sm:p-10 border-b border-slate-800">
              <div className="max-w-xl mx-auto text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-blue-600/20 border border-blue-400/40 flex items-center justify-center mx-auto">
                  <PlayCircle className="w-7 h-7 text-blue-300" />
                </div>
                <div>
                  <p className="text-xs font-mono text-slate-300">
                    Pemutar Video Pembelajaran · {activeLesson.videoDurationLabel ?? `${activeLesson.durationMinutes}:00`}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white">
                    {activeLesson.title}
                  </h3>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((p) => !p)}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    {videoPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Jeda Video
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Putar Pratinjau Video
                      </>
                    )}
                  </button>
                </div>
                {videoPlaying && (
                  <p className="text-xs text-blue-200">
                    Sedang memutar sesi materi video simulasi ({activeLesson.durationMinutes} menit).
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-200 pb-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{lessonTypeLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeLesson.durationMinutes} menit</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isCompleted ? 'Status: Selesai' : 'Status: Belum selesai'}
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                {activeLesson.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {activeLesson.summary}
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed max-w-[70ch]">
              {activeLesson.contentParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {activeLesson.codeSnippet && (
              <div className="rounded-lg bg-slate-900 text-slate-100 p-4 overflow-x-auto">
                <p className="text-xs font-mono text-slate-400 mb-2">
                  Contoh Implementasi
                </p>
                <pre className="text-xs sm:text-sm font-mono leading-relaxed">
                  <code>{activeLesson.codeSnippet}</code>
                </pre>
              </div>
            )}

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
              <h3 className="font-display text-sm font-bold text-slate-900 mb-2.5">
                Poin Kunci Pembelajaran
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {activeLesson.keyTakeaways.map((point, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Bar */}
            <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() =>
                  toggleLessonComplete(courseId, activeLesson.id, !isCompleted)
                }
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                  isCompleted
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-blue-700 hover:bg-blue-800 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Ditandai Selesai (Klik untuk Batal)' : 'Tandai Pelajaran Selesai'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Sebelumnya
                </button>
                {nextLesson ? (
                  <button
                    type="button"
                    onClick={() => setActiveLessonId(nextLesson.id)}
                    className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-900 inline-flex items-center gap-1.5"
                  >
                    Berikutnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  courseQuiz && (
                    <button
                      type="button"
                      onClick={() => onOpenQuiz(courseQuiz.id)}
                      className="px-4 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      Kerjakan Kuis Akhir
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Curriculum Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Daftar Modul & Pelajaran
            </h3>
            <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 rounded-full"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
            {modules.map((mod) => {
              const modLessons = lessons.filter((l) => l.moduleId === mod.id);
              return (
                <div key={mod.id} className="p-4 space-y-2">
                  <p className="text-xs font-bold text-slate-800">{mod.title}</p>
                  <div className="space-y-1">
                    {modLessons.map((les) => {
                      const active = les.id === activeLesson.id;
                      const done = completedSet.has(les.id);
                      return (
                        <button
                          key={les.id}
                          type="button"
                          onClick={() => setActiveLessonId(les.id)}
                          className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-start gap-2.5 transition-colors ${
                            active
                              ? 'bg-blue-50 text-blue-900 font-semibold border border-blue-200'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : les.type === 'video' ? (
                            <PlayCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          ) : les.type === 'praktik' ? (
                            <Terminal className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                          )}
                          <span className="flex-1 leading-snug">{les.title}</span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                            {les.durationMinutes}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {courseQuiz && (
              <div className="p-4 bg-slate-50">
                <button
                  type="button"
                  onClick={() => onOpenQuiz(courseQuiz.id)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-blue-600 text-xs font-semibold text-slate-900 flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-700" />
                    {courseQuiz.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
