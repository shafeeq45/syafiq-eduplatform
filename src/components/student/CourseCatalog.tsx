import { useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { calculateCourseProgress, filterCourses } from '../../utils/lmsLogic';
import type { CourseLevel } from '../../types/lms';
import { CourseThumbnail } from '../common/CourseThumbnail';

interface CourseCatalogProps {
  onOpenCourseDetail: (courseId: string) => void;
  onOpenLesson: (courseId: string, lessonId?: string) => void;
}

export function CourseCatalog({
  onOpenCourseDetail,
  onOpenLesson,
}: CourseCatalogProps) {
  const { state, currentUser, enrollInCourse } = useLms();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [level, setLevel] = useState<CourseLevel | 'Semua'>('Semua');

  const publishedCourses = useMemo(
    () => state.courses.filter((c) => c.status === 'published'),
    [state.courses]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedCourses.map((c) => c.category)));
    return ['Semua', ...unique];
  }, [publishedCourses]);

  const filtered = useMemo(
    () =>
      filterCourses(publishedCourses, {
        search,
        category,
        level,
        publishedOnly: true,
      }),
    [publishedCourses, search, category, level]
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('Semua');
    setLevel('Semua');
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Katalog Kursus EduPlatform
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Pilih program belajar terstruktur sesuai minat dan tingkat keahlian Anda.
            </p>
          </div>
          <p className="text-xs font-mono text-slate-500 tabular-nums">
            Menampilkan {filtered.length} dari {publishedCourses.length} kursus
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="catalog-search" className="sr-only">
              Cari kursus
            </label>
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul kursus, topik, atau instruktur..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="catalog-level" className="sr-only">
              Filter tingkat kesulitan
            </label>
            <select
              id="catalog-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as CourseLevel | 'Semua')}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Semua">Semua Tingkat Kesulitan</option>
              <option value="Pemula">Pemula</option>
              <option value="Menengah">Menengah</option>
              <option value="Lanjutan">Lanjutan</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center gap-1.5"
            >
              <X className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="group" aria-label="Filter kategori kursus">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h3 className="font-display text-base font-bold text-slate-900">
            Tidak ada kursus yang sesuai filter
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
          >
            Tampilkan Semua Kursus
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const lessonCount = state.lessons.filter(
              (l) => l.courseId === course.id
            ).length;
            const enrollment = currentUser
              ? state.enrollments.find(
                  (e) => e.studentId === currentUser.id && e.courseId === course.id
                )
              : undefined;
            const progress = calculateCourseProgress(
              course.id,
              state.lessons,
              enrollment
            );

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
                    <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
                      <span>{course.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.estimatedHours} jam</span>
                    </div>

                    <h3 className="mt-2 font-display font-bold text-base text-slate-900 leading-snug">
                      {course.title}
                    </h3>

                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <p className="mt-3 text-xs text-slate-500">
                      {course.instructor} · <span className="tabular-nums">{lessonCount} pelajaran</span>
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 space-y-3">
                  {enrollment && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
                          Terdaftar
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {progress.percentage}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-700 rounded-full"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCourseDetail(course.id)}
                      className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Lihat Detail
                    </button>
                    {enrollment ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLesson(course.id, enrollment.lastAccessedLessonId)
                        }
                        className="flex-1 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Lanjutkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          enrollInCourse(course.id);
                          onOpenCourseDetail(course.id);
                        }}
                        className="flex-1 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Daftar Kursus
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
