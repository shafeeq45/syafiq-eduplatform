export type UserRole = 'admin' | 'student';

export type CourseStatus = 'published' | 'draft';

export type CourseLevel = 'Pemula' | 'Menengah' | 'Lanjutan';

export type LessonType = 'artikel' | 'video' | 'praktik';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'aktif' | 'nonaktif';
  joinedAt: string;
  bio?: string;
  isDemoAccount: boolean;
}

export interface Lesson {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  type: LessonType;
  durationMinutes: number;
  order: number;
  summary: string;
  contentParagraphs: string[];
  keyTakeaways: string[];
  codeSnippet?: string;
  videoDurationLabel?: string;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  category: string;
  level: CourseLevel;
  instructor: string;
  instructorRole: string;
  description: string;
  objectives: string[];
  prerequisites: string[];
  thumbnailUrl: string;
  status: CourseStatus;
  estimatedHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  order: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  passingScore: number;
  timeLimitMinutes: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  lastAccessedLessonId?: string;
  lastActivityAt: string;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  quizId: string;
  courseId: string;
  answers: Record<string, number>;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  submittedAt: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  category: 'progres' | 'kuis' | 'kelulusan';
}

export interface UnlockedAchievement {
  definition: AchievementDefinition;
  unlocked: boolean;
  progressText: string;
  unlockedAt?: string;
}

export interface LmsState {
  courses: Course[];
  modules: CourseModule[];
  lessons: Lesson[];
  quizzes: Quiz[];
  questions: QuizQuestion[];
  users: UserProfile[];
  enrollments: Enrollment[];
  quizAttempts: QuizAttempt[];
}

export type PortalInterface = 'student' | 'admin';

export type StudentView =
  | 'dashboard'
  | 'catalog'
  | 'course-detail'
  | 'lesson-player'
  | 'quiz'
  | 'achievements';

export type AdminView =
  | 'dashboard'
  | 'courses'
  | 'lessons'
  | 'quizzes'
  | 'students'
  | 'analytics';
