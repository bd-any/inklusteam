export type Role =
  | "student"
  | "teacher"
  | "admin";

export type MaterialType =
  | "pdf"
  | "doc"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "h5p"
  | "scorm"
  | "file";

export type AssignmentStatus =
  | "pending"
  | "submitted"
  | "reviewed"
  | "late"
  | "draft"
  | "returned";

export type NotificationLevel = "info" | "success" | "warning" | "danger";

export interface NavigationItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  email: string;
  role: Role;
  roles?: Role[];
  avatar?: string;
  phone?: string;
  locale?: string;
  isActive?: boolean;
  inactiveRole?: boolean;
  branch?: string;
  bio?: string;
  competencyFocus?: string;
  streak?: number;
}

export interface CompetencyPoint {
  label: string;
  score: number;
}

export interface DashboardStat {
  label: string;
  value: string;
  change: string;
  tone?: "primary" | "success" | "warning" | "danger";
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  type: MaterialType;
  size: string;
  mimeType?: string;
  uploadedAt: string;
  downloadUrl?: string;
  previewUrl?: string;
  safePreview: boolean;
  downloadable?: boolean;
  courseId?: string;
  moduleId?: string;
  lessonId?: string;
  attachedTo: string;
}

export interface LessonUnit {
  id: string;
  title: string;
  duration: string;
  type: "video" | "reading" | "quiz" | "micro" | "simulator" | "assignment";
  status: "locked" | "available" | "completed" | "in-progress";
  progress: number;
}

export interface LessonTopic {
  id: string;
  title: string;
  summary: string;
  duration: string;
  order: number;
  status: "not-started" | "in-progress" | "completed";
  progressPercent: number;
  contentSections: {
    title: string;
    body: string;
  }[];
}

export interface LessonProgressSummary {
  totalTopics: number;
  completedTopics: number;
  percent: number;
  status: "not-started" | "in-progress" | "completed";
  nextTopicId?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  summary: string;
  courseTitle?: string;
  subject?: string;
  moduleSubject?: string;
  homework?: string;
  moduleTitle?: string;
  duration: string;
  videoMinutes: number;
  objectives: string[];
  contentSections: {
    title: string;
    body: string;
  }[];
  materials: Material[];
  moduleMaterials?: Material[];
  units: LessonUnit[];
  topics: LessonTopic[];
  progress: LessonProgressSummary;
  packageIds: string[];
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  progress: number;
  lessons: {
    id: string;
    title: string;
    duration: string;
    status: "completed" | "in-progress" | "upcoming";
  }[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherName: string;
  teacherId?: string;
  assignedTeacherIds?: string[];
  assignedTeachers?: Array<{
    id: string;
    fullName: string;
    email?: string;
  }>;
  category: string;
  level: string;
  duration: string;
  progress: number;
  updatedAt: string;
  publishStatus?: string;
  enrolledCount: number;
  coverTone: string;
  nextLessonId: string;
  tags: string[];
  competencies: CompetencyPoint[];
  modules: CourseModule[];
}

export interface StudentAssignedLessonGroup {
  id: string;
  title: string;
  description: string;
  subject?: string;
  modules: Array<{
    id: string;
    title: string;
    description: string;
    lessons: Array<{
      id: string;
      title: string;
      description?: string;
      duration: string;
      status: "completed" | "in-progress" | "upcoming";
      progressPercent: number;
      completedTopicsCount: number;
      topicsCount: number;
      moduleTitle: string;
    }>;
  }>;
}

export interface MicroLesson {
  id: string;
  lessonId: string;
  title: string;
  duration: string;
  summary: string;
  steps: {
    id: string;
    title: string;
    content: string;
    prompt?: string;
  }[];
}

export interface Assignment {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  status: AssignmentStatus;
  maxScore: number;
  score?: number;
  rubric: string[];
  attachments: Material[];
  submissionText?: string;
  feedback?: string;
  studentName?: string;
}

export interface Note {
  id: string;
  userId: string;
  courseId?: string;
  lessonId?: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  level: NotificationLevel;
  createdAt: string;
  read: boolean;
  role?: Role;
}

export interface NotificationFeed {
  items: NotificationItem[];
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatThread {
  chatId: string | null;
  messages: ChatMessage[];
}

export interface TeacherAiOutput {
  title: string;
  body: string;
  bullets: string[];
  rawOutput: string;
  chatId?: string | null;
}

export interface AiCourseDraftTopic {
  id: string;
  title: string;
  description: string;
  keyConcepts: string[];
  selected: boolean;
  content?: string;
  homework?: string;
  test?: AiCourseGeneratedTest | null;
  warnings?: string[];
  generationState?: "idle" | "generating" | "done" | "failed";
  generationError?: string;
}

export interface AiCoursePlan {
  courseTitle: string;
  subject?: string;
  difficultyLevel?: string;
  topics: AiCourseDraftTopic[];
}

export interface AiCourseGeneratedQuestionOption {
  key: "A" | "B" | "C" | "D";
  text: string;
}

export interface AiCourseGeneratedQuestion {
  prompt: string;
  options: AiCourseGeneratedQuestionOption[];
  correctOption: "A" | "B" | "C" | "D";
  explanation?: string;
}

export interface AiCourseGeneratedTest {
  title: string;
  description?: string;
  questions: AiCourseGeneratedQuestion[];
}

export interface AiCourseCreateResult {
  courseId: string;
  createdTopicsCount: number;
  createdTestsCount: number;
  warnings: string[];
}

export interface GroupRecord {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  studentIds: string[];
  courseIds: string[];
  isActive: boolean;
  studentCount: number;
  courseCount: number;
  averageProgress?: number;
  completedLessonsCount?: number;
  completedMicroLessonsCount?: number;
}

export interface SupportChatContact {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  email: string;
  role: Role;
  roles: Role[];
  avatar?: string;
}

export interface SupportConversation {
  id: string;
  teacherId: string;
  studentId: string;
  teacherRole?: Role;
  studentRole?: Role;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  unreadCount?: number;
  counterpart?: SupportChatContact;
}

export interface SupportChatMessage {
  id: string;
  senderId: string;
  senderRole: Role;
  content: string;
  createdAt: string;
  isOwn?: boolean;
  attachment?: {
    name: string;
    url: string;
    mimeType?: string;
    size?: number;
    previewable?: boolean;
  };
}

export interface TestQuestionOption {
  key: "A" | "B" | "C" | "D";
  text: string;
}

export interface TestQuestion {
  id: string;
  prompt: string;
  order: number;
  options: TestQuestionOption[];
  correctOption?: string;
  explanation?: string;
  selectedOption?: string | null;
  isCorrect?: boolean;
}

export interface TestAttempt {
  id: string;
  status: "in_progress" | "completed" | "expired";
  startedAt: string;
  expiresAt: string;
  submittedAt?: string;
  score?: number;
  correctAnswersCount?: number;
  totalQuestions?: number;
  durationSeconds?: number;
  answers: Array<{
    questionId: string;
    selectedOption: string;
  }>;
}

export interface TestStudentState {
  attemptsUsed: number;
  attemptsRemaining: number;
  canStart: boolean;
  canRetake: boolean;
  hasActiveAttempt: boolean;
  latestAttemptId?: string;
  latestCompletedAttemptId?: string;
  activeAttempt?: TestAttempt;
}

export interface CourseTest {
  id: string;
  courseId: string;
  moduleId?: string;
  labId?: string;
  courseTitle?: string;
  moduleTitle?: string;
  subject?: string;
  title: string;
  description: string;
  durationMinutes: number;
  attemptsLimit: number;
  showCorrectAnswers: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  isPublished: boolean;
  aiGenerated: boolean;
  questionCount: number;
  questions: TestQuestion[];
  studentState?: TestStudentState;
}

export type LabSubmissionStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "reviewed"
  | "needs_revision";

export interface LabFormula {
  label: string;
  expression: string;
  description?: string;
}

export interface LabSubmission {
  id: string;
  labId: string;
  studentId: string;
  groupId?: string;
  inputValues: Record<string, unknown>;
  calculatedValues: Record<string, unknown>;
  resultTable: unknown[];
  conclusion?: string;
  status: Exclude<LabSubmissionStatus, "not_started">;
  teacherComment?: string;
  score?: number;
  submittedAt?: string;
  checkedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VirtualLab {
  id: string;
  courseId?: string;
  moduleId?: string;
  linkedTestId?: string;
  title: string;
  slug: string;
  shortDescription: string;
  goal: string;
  equipment: string[];
  theory: string[];
  formulas: LabFormula[];
  safetyNotes: string[];
  procedureSteps: string[];
  controlQuestions: string[];
  simulationType: string;
  parametersSchema: Record<string, unknown>;
  resultSchema: Record<string, unknown>;
  defaultValues: Record<string, unknown>;
  isPublished: boolean;
  latestSubmission?: LabSubmission;
  studentStatus: LabSubmissionStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiGeneratedTestDraft {
  title: string;
  description: string;
  questions: Array<{
    id?: string;
    prompt: string;
    options: TestQuestionOption[];
    correctOption: "A" | "B" | "C" | "D";
    explanation?: string;
    order?: number;
  }>;
}

export interface StudentTestAttemptView {
  attempt: TestAttempt;
  summary: {
    score?: number;
    percentage?: number;
    correctAnswersCount?: number;
    wrongAnswersCount?: number;
    answeredQuestionsCount?: number;
    totalQuestions?: number;
    durationSeconds?: number;
    showCorrectAnswers: boolean;
    attemptsUsed?: number;
    attemptsRemaining?: number;
    canRetake?: boolean;
  };
  details: TestQuestion[];
}

export interface StudentStatisticsData {
  assignedLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  averageScore: number;
  testResults: Array<{
    id: string;
    attemptId?: string;
    testId?: string;
    courseId?: string;
    testTitle: string;
    score: number;
    totalQuestions: number;
    submittedAt?: string;
  }>;
  lessonStatusTable: Array<{
    lessonId: string;
    title: string;
    status: string;
    progressPercent: number;
    updatedAt?: string | null;
  }>;
}

export interface ScenarioStep {
  id: string;
  prompt: string;
  context: string;
  feedback: string;
  choices: {
    id: string;
    label: string;
    nextStepId?: string;
    consequence: string;
  }[];
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  progressLabel: string;
  finalSummary: string;
  steps: ScenarioStep[];
}

export interface ContentPackage {
  id: string;
  title: string;
  type: "h5p" | "scorm";
  status: "active" | "draft";
  lessonTitle: string;
  version: string;
  updatedAt: string;
  launchUrl: string;
}

export interface StudentDashboardData {
  user: User;
  stats: DashboardStat[];
  lessonCount?: number;
  inProgressLessons?: number;
  averageScore?: number | null;
  competencies: CompetencyPoint[];
  recommendations: RecommendationItem[];
  recentActivity: ActivityItem[];
  upcomingAssignments: Assignment[];
  courses: Course[];
}

export interface TeacherDashboardData {
  user: User;
  stats: DashboardStat[];
  groupsOverview?: {
    id: string;
    title: string;
    studentCount: number;
    averageProgress: number;
  }[];
  topLessons?: {
    id: string;
    title: string;
    courseTitle: string;
    progress: number;
  }[];
  recentResults?: Assignment[];
  lessonsCount?: number;
  assessmentCount?: number;
  studentCount?: number;
  aiLessonCount?: number | null;
  atRiskStudents: {
    id: string;
    name: string;
    course: string;
    reason: string;
  }[];
  materialUsage: {
    label: string;
    value: number;
  }[];
  submissionStats: {
    label: string;
    value: number;
  }[];
  aiUsage: {
    label: string;
    value: number;
  }[];
}

export interface AdminDashboardData {
  user: User;
  stats: DashboardStat[];
  totalUsers?: number;
  teacherCount?: number;
  studentCount?: number;
  groupCount?: number | null;
  lessonCount?: number | null;
  aiLessonCount?: number | null;
  usersByRole: {
    label: string;
    value: number;
  }[];
  platformActivity: {
    label: string;
    value: number;
  }[];
  storageBreakdown: {
    label: string;
    value: number;
  }[];
}

export interface RolePermission {
  id: string;
  role: Role;
  permissions: string[];
}

export interface StorageRecord {
  id: string;
  label: string;
  value: string;
  usagePercent: number;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  status: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
