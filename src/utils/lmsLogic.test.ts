import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnalyticsCsv,
  calculateCourseProgress,
  computeAdminMetrics,
  evaluateStudentAchievements,
  filterCourses,
  gradeQuizAttempt,
} from './lmsLogic';
import type { AchievementDefinition, LmsState } from '../types/lms';

const sampleState: LmsState = {
  courses: [
    {
      id: 'c1',
      title: 'Pengembangan Web Modern',
      slug: 'web-modern',
      category: 'Pemrograman',
      level: 'Pemula',
      instructor: 'Budi Santoso',
      instructorRole: 'Senior Engineer',
      description: 'Belajar React dan TypeScript.',
      objectives: ['Memahami React'],
      prerequisites: ['HTML dasar'],
      thumbnailUrl: '/img.jpg',
      status: 'published',
      estimatedHours: 8,
      createdAt: '2026-10-01',
      updatedAt: '2026-10-02',
    },
    {
      id: 'c2',
      title: 'Desain Produk Lanjutan',
      slug: 'desain-lanjutan',
      category: 'Desain',
      level: 'Lanjutan',
      instructor: 'Sari Dewi',
      instructorRole: 'Lead Designer',
      description: 'Sistem desain dan riset.',
      objectives: ['Design system'],
      prerequisites: ['Dasar Figma'],
      thumbnailUrl: '/img2.jpg',
      status: 'draft',
      estimatedHours: 6,
      createdAt: '2026-10-03',
      updatedAt: '2026-10-04',
    },
  ],
  modules: [
    { id: 'm1', courseId: 'c1', title: 'Modul 1', description: 'Dasar', order: 1 },
  ],
  lessons: [
    {
      id: 'l1',
      moduleId: 'm1',
      courseId: 'c1',
      title: 'Pelajaran 1',
      type: 'artikel',
      durationMinutes: 15,
      order: 1,
      summary: 'Ringkasan 1',
      contentParagraphs: ['Paragraf 1'],
      keyTakeaways: ['Poin 1'],
    },
    {
      id: 'l2',
      moduleId: 'm1',
      courseId: 'c1',
      title: 'Pelajaran 2',
      type: 'video',
      durationMinutes: 20,
      order: 2,
      summary: 'Ringkasan 2',
      contentParagraphs: ['Paragraf 2'],
      keyTakeaways: ['Poin 2'],
    },
  ],
  quizzes: [
    {
      id: 'q1',
      courseId: 'c1',
      title: 'Kuis Web',
      description: 'Uji pemahaman',
      passingScore: 70,
      timeLimitMinutes: 15,
    },
  ],
  questions: [
    {
      id: 'qq1',
      quizId: 'q1',
      prompt: 'Apa itu JSX?',
      options: ['Sintaks UI React', 'Database', 'Protokol jaringan', 'Server HTTP'],
      correctOptionIndex: 0,
      explanation: 'JSX adalah ekstensi sintaks untuk React.',
      order: 1,
    },
    {
      id: 'qq2',
      quizId: 'q1',
      prompt: 'Apa fungsi TypeScript?',
      options: ['Styling CSS', 'Pengecekan tipe statis', 'Kompresi gambar', 'Routing DNS'],
      correctOptionIndex: 1,
      explanation: 'TypeScript menambahkan sistem tipe statis pada JavaScript.',
      order: 2,
    },
  ],
  users: [
    {
      id: 'u-admin',
      name: 'Admin Demo',
      email: 'admin@eduplatform.id',
      role: 'admin',
      status: 'aktif',
      joinedAt: '2026-09-01',
      isDemoAccount: true,
    },
    {
      id: 'u-stu-1',
      name: 'Raka Pratama',
      email: 'raka@eduplatform.id',
      role: 'student',
      status: 'aktif',
      joinedAt: '2026-10-05',
      isDemoAccount: true,
    },
  ],
  enrollments: [
    {
      id: 'e1',
      studentId: 'u-stu-1',
      courseId: 'c1',
      enrolledAt: '2026-10-06',
      completedLessonIds: ['l1'],
      lastAccessedLessonId: 'l1',
      lastActivityAt: '2026-10-07',
    },
  ],
  quizAttempts: [
    {
      id: 'a1',
      studentId: 'u-stu-1',
      quizId: 'q1',
      courseId: 'c1',
      answers: { qq1: 0, qq2: 1 },
      score: 100,
      correctCount: 2,
      totalQuestions: 2,
      passed: true,
      submittedAt: '2026-10-08',
    },
  ],
};

test('calculateCourseProgress computes partial and full progress accurately', () => {
  const partial = calculateCourseProgress('c1', sampleState.lessons, sampleState.enrollments[0]);
  assert.equal(partial.totalLessons, 2);
  assert.equal(partial.completedCount, 1);
  assert.equal(partial.percentage, 50);
  assert.equal(partial.isCompleted, false);

  const complete = calculateCourseProgress('c1', sampleState.lessons, {
    ...sampleState.enrollments[0],
    completedLessonIds: ['l1', 'l2', 'deleted-lesson-id'],
  });
  assert.equal(complete.completedCount, 2);
  assert.equal(complete.percentage, 100);
  assert.equal(complete.isCompleted, true);
});

test('gradeQuizAttempt scores answers and evaluates passing threshold', () => {
  const passAttempt = gradeQuizAttempt(
    sampleState.quizzes[0],
    sampleState.questions,
    { qq1: 0, qq2: 1 },
    'u-stu-1',
    '2026-11-01'
  );
  assert.equal(passAttempt.score, 100);
  assert.equal(passAttempt.correctCount, 2);
  assert.equal(passAttempt.passed, true);

  const failAttempt = gradeQuizAttempt(
    sampleState.quizzes[0],
    sampleState.questions,
    { qq1: 0, qq2: 3 },
    'u-stu-1',
    '2026-11-01'
  );
  assert.equal(failAttempt.score, 50);
  assert.equal(failAttempt.correctCount, 1);
  assert.equal(failAttempt.passed, false);
});

test('filterCourses filters by publishedOnly, category, level, and search text', () => {
  const pubOnly = filterCourses(sampleState.courses, { publishedOnly: true });
  assert.equal(pubOnly.length, 1);
  assert.equal(pubOnly[0].id, 'c1');

  const searchDesign = filterCourses(sampleState.courses, { search: 'figma' });
  assert.equal(searchDesign.length, 0);

  const searchTitle = filterCourses(sampleState.courses, { search: 'produk' });
  assert.equal(searchTitle.length, 1);
  assert.equal(searchTitle[0].id, 'c2');
});

test('evaluateStudentAchievements unlocks eligible badges', () => {
  const defs: AchievementDefinition[] = [
    { id: 'ach-first-enroll', title: 'Langkah Awal', description: 'Daftar 1 kursus', criteriaLabel: '1 Kursus', category: 'progres' },
    { id: 'ach-perfect-quiz', title: 'Nilai Gemilang', description: 'Skor >= 90', criteriaLabel: 'Skor 90+', category: 'kuis' },
    { id: 'ach-course-graduate', title: 'Lulusan Kursus', description: '100% tuntas', criteriaLabel: '100%', category: 'kelulusan' },
  ];
  const result = evaluateStudentAchievements('u-stu-1', sampleState, defs);
  assert.equal(result[0].unlocked, true);
  assert.equal(result[1].unlocked, true);
  assert.equal(result[2].unlocked, false);
});

test('computeAdminMetrics and buildAnalyticsCsv produce consistent figures', () => {
  const metrics = computeAdminMetrics(sampleState);
  assert.equal(metrics.totalCourses, 2);
  assert.equal(metrics.publishedCourses, 1);
  assert.equal(metrics.totalStudents, 1);
  assert.equal(metrics.averageCompletionRate, 50);
  assert.equal(metrics.averageQuizScore, 100);
  assert.equal(metrics.quizPassRate, 100);

  const csv = buildAnalyticsCsv([
    {
      courseId: 'c1',
      title: 'Pengembangan Web Modern',
      category: 'Pemrograman',
      enrolledCount: 1,
      completedCount: 0,
      avgProgress: 50,
      avgQuizScore: 100,
      lessonCount: 2,
    },
  ]);
  assert.ok(csv.includes('Pengembangan Web Modern'));
  assert.ok(csv.includes('50'));
});
