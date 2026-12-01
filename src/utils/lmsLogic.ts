import type {
  AchievementDefinition,
  Course,
  CourseLevel,
  Enrollment,
  Lesson,
  LmsState,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  UnlockedAchievement,
  UserProfile,
} from '../types/lms';

export function calculateCourseProgress(
  courseId: string,
  lessons: Lesson[],
  enrollment?: Enrollment
): {
  totalLessons: number;
  completedCount: number;
  percentage: number;
  isCompleted: boolean;
} {
  const courseLessons = lessons.filter((l) => l.courseId === courseId);
  const totalLessons = courseLessons.length;
  if (totalLessons === 0 || !enrollment) {
    return { totalLessons, completedCount: 0, percentage: 0, isCompleted: false };
  }

  const validLessonIds = new Set(courseLessons.map((l) => l.id));
  const completedCount = enrollment.completedLessonIds.filter((id) =>
    validLessonIds.has(id)
  ).length;
  const percentage = Math.round((completedCount / totalLessons) * 100);

  return {
    totalLessons,
    completedCount,
    percentage,
    isCompleted: percentage === 100 && totalLessons > 0,
  };
}

export function gradeQuizAttempt(
  quiz: Quiz,
  questions: QuizQuestion[],
  answers: Record<string, number>,
  studentId: string,
  submittedAt: string
): QuizAttempt {
  const quizQuestions = questions
    .filter((q) => q.quizId === quiz.id)
    .sort((a, b) => a.order - b.order);

  const totalQuestions = quizQuestions.length;
  let correctCount = 0;

  for (const question of quizQuestions) {
    const selected = answers[question.id];
    if (selected !== undefined && selected === question.correctOptionIndex) {
      correctCount += 1;
    }
  }

  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = score >= quiz.passingScore;

  return {
    id: `attempt-${quiz.id}-${Date.now()}`,
    studentId,
    quizId: quiz.id,
    courseId: quiz.courseId,
    answers,
    score,
    correctCount,
    totalQuestions,
    passed,
    submittedAt,
  };
}

export function filterCourses(
  courses: Course[],
  options: {
    search?: string;
    category?: string;
    level?: CourseLevel | 'Semua';
    publishedOnly?: boolean;
  }
): Course[] {
  const query = (options.search ?? '').trim().toLowerCase();
  const category = options.category ?? 'Semua';
  const level = options.level ?? 'Semua';

  return courses.filter((course) => {
    if (options.publishedOnly && course.status !== 'published') return false;
    if (category !== 'Semua' && course.category !== category) return false;
    if (level !== 'Semua' && course.level !== level) return false;
    if (query.length > 0) {
      const hay = `${course.title} ${course.description} ${course.instructor} ${course.category}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function evaluateStudentAchievements(
  studentId: string,
  state: LmsState,
  definitions: AchievementDefinition[]
): UnlockedAchievement[] {
  const studentEnrollments = state.enrollments.filter((e) => e.studentId === studentId);
  const studentAttempts = state.quizAttempts.filter((a) => a.studentId === studentId);

  const totalCompletedLessons = studentEnrollments.reduce((sum, enrollment) => {
    const courseLessonIds = new Set(
      state.lessons.filter((l) => l.courseId === enrollment.courseId).map((l) => l.id)
    );
    return (
      sum +
      enrollment.completedLessonIds.filter((id) => courseLessonIds.has(id)).length
    );
  }, 0);

  const completedCoursesCount = studentEnrollments.filter((enrollment) => {
    return calculateCourseProgress(enrollment.courseId, state.lessons, enrollment).isCompleted;
  }).length;

  const passedQuizIds = new Set(
    studentAttempts.filter((a) => a.passed).map((a) => a.quizId)
  );
  const highestQuizScore = studentAttempts.reduce(
    (max, a) => (a.score > max ? a.score : max),
    0
  );

  return definitions.map((def) => {
    let unlocked = false;
    let progressText = '';
    let unlockedAt: string | undefined;

    switch (def.id) {
      case 'ach-first-enroll': {
        unlocked = studentEnrollments.length >= 1;
        progressText = `${Math.min(studentEnrollments.length, 1)}/1 kursus terdaftar`;
        unlockedAt = studentEnrollments[0]?.enrolledAt;
        break;
      }
      case 'ach-five-lessons': {
        unlocked = totalCompletedLessons >= 5;
        progressText = `${Math.min(totalCompletedLessons, 5)}/5 pelajaran selesai`;
        break;
      }
      case 'ach-first-quiz': {
        unlocked = passedQuizIds.size >= 1;
        progressText = `${Math.min(passedQuizIds.size, 1)}/1 kuis lulus`;
        unlockedAt = studentAttempts.find((a) => a.passed)?.submittedAt;
        break;
      }
      case 'ach-perfect-quiz': {
        unlocked = highestQuizScore >= 90;
        progressText = `Skor tertinggi: ${highestQuizScore}/90`;
        unlockedAt = studentAttempts.find((a) => a.score >= 90)?.submittedAt;
        break;
      }
      case 'ach-course-graduate': {
        unlocked = completedCoursesCount >= 1;
        progressText = `${Math.min(completedCoursesCount, 1)}/1 kursus tuntas 100%`;
        break;
      }
      case 'ach-multi-learner': {
        unlocked = studentEnrollments.length >= 3;
        progressText = `${Math.min(studentEnrollments.length, 3)}/3 kursus diikuti`;
        break;
      }
      default: {
        unlocked = false;
        progressText = '0/1';
      }
    }

    return {
      definition: def,
      unlocked,
      progressText,
      unlockedAt,
    };
  });
}

export interface AdminOverviewMetrics {
  totalCourses: number;
  publishedCourses: number;
  totalStudents: number;
  activeStudents: number;
  totalEnrollments: number;
  averageCompletionRate: number;
  averageQuizScore: number;
  quizPassRate: number;
}

export function computeAdminMetrics(state: LmsState): AdminOverviewMetrics {
  const students = state.users.filter((u) => u.role === 'student');
  const activeStudents = students.filter((s) => s.status === 'aktif').length;
  const publishedCourses = state.courses.filter((c) => c.status === 'published').length;

  let completionSum = 0;
  for (const enrollment of state.enrollments) {
    completionSum += calculateCourseProgress(
      enrollment.courseId,
      state.lessons,
      enrollment
    ).percentage;
  }
  const averageCompletionRate =
    state.enrollments.length > 0
      ? Math.round(completionSum / state.enrollments.length)
      : 0;

  const totalAttempts = state.quizAttempts.length;
  const scoreSum = state.quizAttempts.reduce((sum, a) => sum + a.score, 0);
  const passedAttempts = state.quizAttempts.filter((a) => a.passed).length;

  const averageQuizScore =
    totalAttempts > 0 ? Math.round(scoreSum / totalAttempts) : 0;
  const quizPassRate =
    totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

  return {
    totalCourses: state.courses.length,
    publishedCourses,
    totalStudents: students.length,
    activeStudents,
    totalEnrollments: state.enrollments.length,
    averageCompletionRate,
    averageQuizScore,
    quizPassRate,
  };
}

export interface CourseAnalyticsRow {
  courseId: string;
  title: string;
  category: string;
  enrolledCount: number;
  completedCount: number;
  avgProgress: number;
  avgQuizScore: number | null;
  lessonCount: number;
}

export function computeCourseAnalytics(state: LmsState): CourseAnalyticsRow[] {
  return state.courses.map((course) => {
    const enrollments = state.enrollments.filter((e) => e.courseId === course.id);
    const lessonCount = state.lessons.filter((l) => l.courseId === course.id).length;

    let progressSum = 0;
    let completedCount = 0;

    for (const enrollment of enrollments) {
      const prog = calculateCourseProgress(course.id, state.lessons, enrollment);
      progressSum += prog.percentage;
      if (prog.isCompleted) completedCount += 1;
    }

    const avgProgress =
      enrollments.length > 0 ? Math.round(progressSum / enrollments.length) : 0;

    const attempts = state.quizAttempts.filter((a) => a.courseId === course.id);
    const avgQuizScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
        : null;

    return {
      courseId: course.id,
      title: course.title,
      category: course.category,
      enrolledCount: enrollments.length,
      completedCount,
      avgProgress,
      avgQuizScore,
      lessonCount,
    };
  });
}

export function getStudentSummary(student: UserProfile, state: LmsState) {
  const enrollments = state.enrollments.filter((e) => e.studentId === student.id);
  const attempts = state.quizAttempts.filter((a) => a.studentId === student.id);
  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce(
            (sum, e) => sum + calculateCourseProgress(e.courseId, state.lessons, e).percentage,
            0
          ) / enrollments.length
        )
      : 0;
  const avgQuizScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
      : null;

  return {
    enrolledCourses: enrollments.length,
    completedCourses: enrollments.filter(
      (e) => calculateCourseProgress(e.courseId, state.lessons, e).isCompleted
    ).length,
    avgProgress,
    avgQuizScore,
    attemptsCount: attempts.length,
  };
}

export function buildAnalyticsCsv(rows: CourseAnalyticsRow[]): string {
  const header = 'ID Kursus,Judul Kursus,Kategori,Jumlah Siswa,Tuntas 100%,Rata-rata Progres (%),Rata-rata Nilai Kuis,Jumlah Pelajaran';
  const lines = rows.map((row) => {
    const escapedTitle = `"${row.title.replace(/"/g, '""')}"`;
    const escapedCat = `"${row.category.replace(/"/g, '""')}"`;
    return [
      row.courseId,
      escapedTitle,
      escapedCat,
      row.enrolledCount,
      row.completedCount,
      row.avgProgress,
      row.avgQuizScore ?? '-',
      row.lessonCount,
    ].join(',');
  });
  return [header, ...lines].join('\n');
}
