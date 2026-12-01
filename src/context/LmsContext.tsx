import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  findDemoAccountByEmail,
  lmsRepository,
} from '../services/lmsRepository';
import { gradeQuizAttempt } from '../utils/lmsLogic';
import type {
  Course,
  CourseModule,
  Enrollment,
  Lesson,
  LmsState,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  UserProfile,
  UserRole,
} from '../types/lms';

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserProfile;
}

interface LmsContextValue {
  state: LmsState;
  currentUser: UserProfile | null;
  loginDemoUser: (email: string, role: UserRole) => AuthResult;
  loginQuickDemo: (role: UserRole) => UserProfile;
  registerDemoStudent: (name: string, email: string, bio?: string) => AuthResult;
  logout: () => void;
  resetAllDemoData: () => void;
  // Student actions
  enrollInCourse: (courseId: string) => void;
  toggleLessonComplete: (courseId: string, lessonId: string, completed: boolean) => void;
  markLessonAccessed: (courseId: string, lessonId: string) => void;
  submitQuiz: (quizId: string, answers: Record<string, number>) => QuizAttempt | null;
  // Admin actions
  upsertCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Course;
  deleteCourse: (courseId: string) => void;
  toggleCourseStatus: (courseId: string) => void;
  addModule: (courseId: string, title: string, description: string) => CourseModule;
  upsertLesson: (lesson: Omit<Lesson, 'id' | 'order'> & { id?: string; order?: number }) => Lesson;
  deleteLesson: (lessonId: string) => void;
  upsertQuiz: (quiz: Omit<Quiz, 'id'> & { id?: string }) => Quiz;
  upsertQuestion: (question: Omit<QuizQuestion, 'id' | 'order'> & { id?: string; order?: number }) => QuizQuestion;
  deleteQuestion: (questionId: string) => void;
  addDemoStudentByAdmin: (name: string, email: string, bio?: string) => AuthResult;
  toggleStudentStatus: (studentId: string) => void;
}

const LmsContext = createContext<LmsContextValue | null>(null);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function LmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LmsState>(() => lmsRepository.loadState());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const portal = params.get('portal');
        return portal === 'admin' ? 'admin-demo-1' : 'student-demo-1';
      }
    }
    return lmsRepository.loadSessionUserId();
  });

  useEffect(() => {
    lmsRepository.saveState(state);
  }, [state]);

  useEffect(() => {
    lmsRepository.saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === sessionUserId) ?? null,
    [state.users, sessionUserId]
  );

  const loginDemoUser = useCallback(
    (email: string, role: UserRole): AuthResult => {
      const found = findDemoAccountByEmail(state.users, email, role);
      if (!found) {
        return {
          ok: false,
          error:
            role === 'admin'
              ? 'Email akun demo admin tidak ditemukan. Gunakan tombol Masuk Cepat Admin Demo atau email admin.demo@eduplatform.id.'
              : 'Email akun demo siswa tidak ditemukan. Silakan daftar akun demo baru atau gunakan akun aulia.demo@eduplatform.id.',
        };
      }
      if (found.status === 'nonaktif') {
        return {
          ok: false,
          error: 'Akun demo ini berstatus nonaktif. Hubungi admin untuk mengaktifkan kembali.',
        };
      }
      setSessionUserId(found.id);
      return { ok: true, user: found };
    },
    [state.users]
  );

  const loginQuickDemo = useCallback(
    (role: UserRole): UserProfile => {
      const target =
        state.users.find((u) => u.role === role && u.status === 'aktif') ??
        state.users[0];
      setSessionUserId(target.id);
      return target;
    },
    [state.users]
  );

  const registerDemoStudent = useCallback(
    (name: string, email: string, bio?: string): AuthResult => {
      const trimmedEmail = email.trim().toLowerCase();
      const exists = state.users.some((u) => u.email.toLowerCase() === trimmedEmail);
      if (exists) {
        return {
          ok: false,
          error: 'Email tersebut sudah terdaftar pada data demo. Silakan masuk menggunakan tab Login.',
        };
      }
      const newStudent: UserProfile = {
        id: `student-demo-${Date.now()}`,
        name: name.trim(),
        email: trimmedEmail,
        role: 'student',
        status: 'aktif',
        joinedAt: todayIso(),
        bio: bio?.trim() || 'Peserta Baru EduPlatform (Mode Demo)',
        isDemoAccount: true,
      };
      setState((prev) => ({
        ...prev,
        users: [newStudent, ...prev.users],
      }));
      setSessionUserId(newStudent.id);
      return { ok: true, user: newStudent };
    },
    [state.users]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = lmsRepository.resetDemoState();
    setState(fresh);
    setSessionUserId((prev) => {
      if (!prev) return null;
      return fresh.users.some((u) => u.id === prev) ? prev : null;
    });
  }, []);

  const enrollInCourse = useCallback(
    (courseId: string) => {
      if (!currentUser || currentUser.role !== 'student') return;
      setState((prev) => {
        const already = prev.enrollments.some(
          (e) => e.studentId === currentUser.id && e.courseId === courseId
        );
        if (already) return prev;
        const firstLesson = prev.lessons
          .filter((l) => l.courseId === courseId)
          .sort((a, b) => a.order - b.order)[0];
        const newEnrollment: Enrollment = {
          id: `enr-${Date.now()}`,
          studentId: currentUser.id,
          courseId,
          enrolledAt: todayIso(),
          completedLessonIds: [],
          lastAccessedLessonId: firstLesson?.id,
          lastActivityAt: todayIso(),
        };
        return {
          ...prev,
          enrollments: [newEnrollment, ...prev.enrollments],
        };
      });
    },
    [currentUser]
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, lessonId: string, completed: boolean) => {
      if (!currentUser || currentUser.role !== 'student') return;
      setState((prev) => {
        const existingIndex = prev.enrollments.findIndex(
          (e) => e.studentId === currentUser.id && e.courseId === courseId
        );
        if (existingIndex === -1) {
          const newEnrollment: Enrollment = {
            id: `enr-${Date.now()}`,
            studentId: currentUser.id,
            courseId,
            enrolledAt: todayIso(),
            completedLessonIds: completed ? [lessonId] : [],
            lastAccessedLessonId: lessonId,
            lastActivityAt: todayIso(),
          };
          return {
            ...prev,
            enrollments: [newEnrollment, ...prev.enrollments],
          };
        }
        const nextEnrollments = [...prev.enrollments];
        const target = nextEnrollments[existingIndex];
        const setIds = new Set(target.completedLessonIds);
        if (completed) {
          setIds.add(lessonId);
        } else {
          setIds.delete(lessonId);
        }
        nextEnrollments[existingIndex] = {
          ...target,
          completedLessonIds: Array.from(setIds),
          lastAccessedLessonId: lessonId,
          lastActivityAt: todayIso(),
        };
        return {
          ...prev,
          enrollments: nextEnrollments,
        };
      });
    },
    [currentUser]
  );

  const markLessonAccessed = useCallback(
    (courseId: string, lessonId: string) => {
      if (!currentUser || currentUser.role !== 'student') return;
      setState((prev) => {
        const idx = prev.enrollments.findIndex(
          (e) => e.studentId === currentUser.id && e.courseId === courseId
        );
        if (idx === -1) return prev;
        const nextEnrollments = [...prev.enrollments];
        nextEnrollments[idx] = {
          ...nextEnrollments[idx],
          lastAccessedLessonId: lessonId,
          lastActivityAt: todayIso(),
        };
        return { ...prev, enrollments: nextEnrollments };
      });
    },
    [currentUser]
  );

  const submitQuiz = useCallback(
    (quizId: string, answers: Record<string, number>): QuizAttempt | null => {
      if (!currentUser || currentUser.role !== 'student') return null;
      const quiz = state.quizzes.find((q) => q.id === quizId);
      if (!quiz) return null;

      const attempt = gradeQuizAttempt(
        quiz,
        state.questions,
        answers,
        currentUser.id,
        todayIso()
      );
      setState((prev) => ({
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts],
      }));
      return attempt;
    },
    [currentUser, state.quizzes, state.questions]
  );

  const upsertCourse = useCallback(
    (input: Omit<Course, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Course => {
      const now = todayIso();
      const existing = input.id
        ? state.courses.find((c) => c.id === input.id)
        : undefined;

      const saved: Course = {
        ...input,
        id: existing?.id ?? `course-${Date.now()}`,
        slug: input.slug || slugify(input.title),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      setState((prev) => {
        if (existing) {
          return {
            ...prev,
            courses: prev.courses.map((c) => (c.id === existing.id ? saved : c)),
          };
        }
        const defaultModule: CourseModule = {
          id: `mod-${Date.now()}`,
          courseId: saved.id,
          title: 'Modul 1: Pengantar Materi',
          description: 'Modul pembuka untuk kursus ini.',
          order: 1,
        };
        return {
          ...prev,
          courses: [saved, ...prev.courses],
          modules: [...prev.modules, defaultModule],
        };
      });

      return saved;
    },
    [state.courses]
  );

  const deleteCourse = useCallback((courseId: string) => {
    setState((prev) => {
      const quizIds = new Set(
        prev.quizzes.filter((q) => q.courseId === courseId).map((q) => q.id)
      );
      return {
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
        modules: prev.modules.filter((m) => m.courseId !== courseId),
        lessons: prev.lessons.filter((l) => l.courseId !== courseId),
        quizzes: prev.quizzes.filter((q) => q.courseId !== courseId),
        questions: prev.questions.filter((qq) => !quizIds.has(qq.quizId)),
        enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
        quizAttempts: prev.quizAttempts.filter((a) => a.courseId !== courseId),
      };
    });
  }, []);

  const toggleCourseStatus = useCallback((courseId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId
          ? {
              ...c,
              status: c.status === 'published' ? 'draft' : 'published',
              updatedAt: todayIso(),
            }
          : c
      ),
    }));
  }, []);

  const addModule = useCallback(
    (courseId: string, title: string, description: string): CourseModule => {
      const courseModules = state.modules.filter((m) => m.courseId === courseId);
      const nextOrder = courseModules.length + 1;
      const newMod: CourseModule = {
        id: `mod-${Date.now()}`,
        courseId,
        title: title.trim(),
        description: description.trim(),
        order: nextOrder,
      };
      setState((prev) => ({
        ...prev,
        modules: [...prev.modules, newMod],
      }));
      return newMod;
    },
    [state.modules]
  );

  const upsertLesson = useCallback(
    (input: Omit<Lesson, 'id' | 'order'> & { id?: string; order?: number }): Lesson => {
      const existing = input.id
        ? state.lessons.find((l) => l.id === input.id)
        : undefined;
      const courseLessons = state.lessons.filter((l) => l.courseId === input.courseId);
      const saved: Lesson = {
        ...input,
        id: existing?.id ?? `les-${Date.now()}`,
        order: input.order ?? existing?.order ?? courseLessons.length + 1,
      };
      setState((prev) => ({
        ...prev,
        lessons: existing
          ? prev.lessons.map((l) => (l.id === existing.id ? saved : l))
          : [...prev.lessons, saved],
      }));
      return saved;
    },
    [state.lessons]
  );

  const deleteLesson = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId),
      enrollments: prev.enrollments.map((e) => ({
        ...e,
        completedLessonIds: e.completedLessonIds.filter((id) => id !== lessonId),
      })),
    }));
  }, []);

  const upsertQuiz = useCallback(
    (input: Omit<Quiz, 'id'> & { id?: string }): Quiz => {
      const existing = input.id
        ? state.quizzes.find((q) => q.id === input.id)
        : undefined;
      const saved: Quiz = {
        ...input,
        id: existing?.id ?? `quiz-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        quizzes: existing
          ? prev.quizzes.map((q) => (q.id === existing.id ? saved : q))
          : [...prev.quizzes, saved],
      }));
      return saved;
    },
    [state.quizzes]
  );

  const upsertQuestion = useCallback(
    (
      input: Omit<QuizQuestion, 'id' | 'order'> & { id?: string; order?: number }
    ): QuizQuestion => {
      const existing = input.id
        ? state.questions.find((q) => q.id === input.id)
        : undefined;
      const siblingCount = state.questions.filter((q) => q.quizId === input.quizId).length;
      const saved: QuizQuestion = {
        ...input,
        id: existing?.id ?? `qq-${Date.now()}`,
        order: input.order ?? existing?.order ?? siblingCount + 1,
      };
      setState((prev) => ({
        ...prev,
        questions: existing
          ? prev.questions.map((q) => (q.id === existing.id ? saved : q))
          : [...prev.questions, saved],
      }));
      return saved;
    },
    [state.questions]
  );

  const deleteQuestion = useCallback((questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
  }, []);

  const addDemoStudentByAdmin = useCallback(
    (name: string, email: string, bio?: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return {
          ok: false,
          error: 'Email siswa sudah terdaftar di daftar peserta.',
        };
      }
      const student: UserProfile = {
        id: `student-demo-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        role: 'student',
        status: 'aktif',
        joinedAt: todayIso(),
        bio: bio?.trim() || 'Peserta Terdaftar (Mode Demo)',
        isDemoAccount: true,
      };
      setState((prev) => ({
        ...prev,
        users: [student, ...prev.users],
      }));
      return { ok: true, user: student };
    },
    [state.users]
  );

  const toggleStudentStatus = useCallback((studentId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === studentId && u.role === 'student'
          ? { ...u, status: u.status === 'aktif' ? 'nonaktif' : 'aktif' }
          : u
      ),
    }));
  }, []);

  const value: LmsContextValue = {
    state,
    currentUser,
    loginDemoUser,
    loginQuickDemo,
    registerDemoStudent,
    logout,
    resetAllDemoData,
    enrollInCourse,
    toggleLessonComplete,
    markLessonAccessed,
    submitQuiz,
    upsertCourse,
    deleteCourse,
    toggleCourseStatus,
    addModule,
    upsertLesson,
    deleteLesson,
    upsertQuiz,
    upsertQuestion,
    deleteQuestion,
    addDemoStudentByAdmin,
    toggleStudentStatus,
  };

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
}

export function useLms() {
  const ctx = useContext(LmsContext);
  if (!ctx) {
    throw new Error('useLms harus dipanggil di dalam LmsProvider');
  }
  return ctx;
}
