import { apiDownload, apiRequest, apiUpload, resolveFileUrl } from "@/lib/api/http";
import { readRefreshToken, type AuthSession } from "@/lib/api/session";
import type {
  AiCourseCreateResult,
  AiCourseDraftTopic,
  AiGeneratedTestDraft,
  AiCoursePlan,
  AdminDashboardData,
  Assignment,
  AuditEvent,
  ChatMessage,
  ChatThread,
  ContentPackage,
  Course,
  CourseTest,
  GroupRecord,
  Lesson,
  Material,
  MicroLesson,
  Note,
  NotificationFeed,
  NotificationItem,
  Role,
  RolePermission,
  Scenario,
  StorageRecord,
  StudentAssignedLessonGroup,
  StudentDashboardData,
  StudentStatisticsData,
  StudentTestAttemptView,
  SupportChatContact,
  SupportChatMessage,
  SupportConversation,
  TestAttempt,
  TeacherAiOutput,
  TeacherDashboardData,
  User,
  LabSubmission,
  VirtualLab,
} from "@/types";
import type {
  AiCourseBuilderValues,
  AdminUserValues,
  AssignmentSubmissionValues,
  AssignmentValues,
  ChangePasswordValues,
  CourseValues,
  GroupValues,
  LoginValues,
  MaterialValues,
  ModuleCreateValues,
  NoteValues,
  ProfileValues,
  RegisterValues,
  TestBuilderValues,
  TeacherAiValues,
  LessonCreateValues,
  TopicEditorValues,
} from "@/lib/validators/forms";

interface RawUser {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  roles: Role[];
  phone?: string;
  avatarUrl?: string;
  locale?: string;
  language?: string;
  isActive?: boolean;
  inactiveRole?: boolean;
}

interface RawCourse {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  slug?: string;
  tags?: string[];
  difficultyLevel?: string;
  estimatedDurationMinutes?: number;
  teacherId?: string;
  assignedTeacherIds?: string[];
  assignedTeachers?: Array<{
    _id?: string;
    id?: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
  }>;
  publishStatus?: string;
  updatedAt?: string;
  createdAt?: string;
}

interface RawCourseDetail extends RawCourse {
  modules?: Array<{
    _id?: string;
    id?: string;
    title: string;
    description?: string;
    content?: string;
    homework?: string;
    estimatedDurationMinutes?: number;
    lessons: Array<{
      _id?: string;
      id?: string;
      title: string;
      description?: string;
      content?: string;
      homework?: string;
      tags?: string[];
      difficultyLevel?: string;
      estimatedDurationMinutes?: number;
      publishStatus?: string;
      microLessons?: Array<{
        _id?: string;
        id?: string;
        title: string;
        description?: string;
        content?: string;
        estimatedDurationMinutes?: number;
      }>;
    }>;
  }>;
  topics?: RawCourseDetail["modules"];
}

interface RawLessonProgress {
  _id?: string;
  id?: string;
  studentId?: string;
  courseId?: string;
  lessonId?: string;
  microLessonId?: string;
  status?: string;
  progressPercent?: number;
  updatedAt?: string;
}

interface RawStudentAssignedLessonGroup {
  id: string;
  title: string;
  description: string;
  subject?: string;
  modules: Array<{
    id: string;
    title: string;
    description?: string;
    lessons: Array<{
      id: string;
      title: string;
      description?: string;
      duration?: number;
      status: "completed" | "in-progress" | "upcoming";
      progressPercent?: number;
      completedTopicsCount?: number;
      topicsCount?: number;
    }>;
  }>;
}

interface RawAssignment {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  dueAt?: string;
  maxScore?: number;
  rubric?: Array<{ title: string }>;
  allowedSubmissionTypes?: string[];
}

interface RawSubmission {
  _id?: string;
  id?: string;
  assignmentId: string;
  studentId: string;
  textContent?: string;
  status?: string;
  score?: number;
  teacherFeedback?: string;
  updatedAt?: string;
}

interface RawMaterial {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  fileType?: string;
  fileSize?: number;
  mimeType?: string;
  fileUrl?: string;
  previewable?: boolean;
  downloadable?: boolean;
  lessonId?: string;
  moduleId?: string;
  createdAt?: string;
  updatedAt?: string;
  order?: number;
}

interface RawNote {
  _id?: string;
  id?: string;
  userId: string;
  courseId?: string;
  lessonId?: string;
  title: string;
  body: string;
  pinned?: boolean;
  updatedAt?: string;
}

interface RawNotification {
  _id?: string;
  id?: string;
  type?: string;
  title: string;
  message: string;
  readAt?: string | null;
  createdAt?: string;
}

interface RawPackage {
  _id?: string;
  id?: string;
  title: string;
  packageType: "h5p" | "scorm" | "generic";
  version?: string;
  lessonId?: string;
  createdAt?: string;
  updatedAt?: string;
  fileUrl?: string;
}

interface RawScenario {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  isPublished?: boolean;
}

interface RawGroup {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  teacherId: string;
  studentIds: string[];
  courseIds: string[];
  isActive: boolean;
  studentCount?: number;
  courseCount?: number;
}

interface RawGroupStatistics {
  groupId: string;
  groupName: string;
  isActive: boolean;
  studentsCount: number;
  assignedCoursesCount: number;
  averageProgress: number;
  completedLessonsCount: number;
  completedMicroLessonsCount: number;
  recentActivity: RawLessonProgress[];
}

interface RawSupportConversation {
  _id?: string;
  id?: string;
  teacherId: string;
  studentId: string;
  teacherRole?: Role;
  studentRole?: Role;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  unreadCount?: number;
  counterpart?: RawUser;
}

interface RawSupportMessage {
  _id?: string;
  id?: string;
  senderId: string;
  senderRole: Role;
  content: string;
  createdAt?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentMimeType?: string;
  attachmentSize?: number;
  attachmentPreviewable?: boolean;
}

interface RawTestQuestionOption {
  key: "A" | "B" | "C" | "D";
  text: string;
}

interface RawTestQuestion {
  _id?: string;
  id?: string;
  prompt: string;
  order: number;
  options: RawTestQuestionOption[];
  correctOption?: string;
  explanation?: string;
}

interface RawCourseTest {
  _id?: string;
  id?: string;
  courseId: string;
  moduleId?: string;
  labId?: string;
  title: string;
  description?: string;
  durationMinutes?: number;
  attemptsLimit?: number;
  showCorrectAnswers?: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  isPublished?: boolean;
  aiGenerated?: boolean;
  questions?: RawTestQuestion[];
  studentState?: {
    attemptsUsed?: number;
    attemptsRemaining?: number;
    canStart?: boolean;
    canRetake?: boolean;
    hasActiveAttempt?: boolean;
    latestAttemptId?: string;
    latestCompletedAttemptId?: string;
    activeAttempt?: RawTestAttempt;
  };
}

interface RawTestAttempt {
  _id?: string;
  id?: string;
  testId?: string;
  courseId?: string;
  moduleId?: string;
  status: "in_progress" | "completed" | "expired";
  startedAt?: string;
  expiresAt?: string;
  submittedAt?: string;
  score?: number;
  correctAnswersCount?: number;
  totalQuestions?: number;
  durationSeconds?: number;
  answers?: Array<{
    questionId: string;
    selectedOption: string;
  }>;
}

const rolePriority: Role[] = [
  "admin",
  "teacher",
  "student",
];

const rolePermissions: RolePermission[] = [
  {
    id: "student",
    role: "student",
    permissions: [
      "Kurslarni ko'rish",
      "Materiallarni yuklab olish",
      "AI tavsiyalarni ko'rish",
      "Lab va portfolio topshirish",
      "Personal xarita va monitoringni yuritish",
    ],
  },
  {
    id: "teacher",
    role: "teacher",
    permissions: [
      "Kurs va modullarni boshqarish",
      "Dars, test va topshiriqlarni yaratish",
      "Talaba topshiriqlarini ko'rib chiqish",
      "Guruh faollik xaritasi va xavf ro'yxatlarini ko'rish",
    ],
  },
  {
    id: "admin",
    role: "admin",
    permissions: [
      "Foydalanuvchilar boshqaruvi",
      "Platforma tahlillari va audit",
      "Moderatsiya boshqaruvi",
      "Integratsiya holati",
      "Kurslar ustidan nazorat",
    ],
  },
];

function extractId(value: { _id?: string; id?: string }) {
  return value.id ?? value._id ?? "";
}

function getPrimaryRole(roles: Role[]) {
  return rolePriority.find((role) => roles.includes(role)) ?? "student";
}

function mapUser(raw: RawUser): User {
  const roles: Role[] = (raw.roles ?? []).filter((role) => rolePriority.includes(role));
  const inactiveRole = Boolean(raw.inactiveRole) || roles.length === 0;

  return {
    id: extractId(raw),
    firstName: raw.firstName,
    lastName: raw.lastName,
    fullName: `${raw.firstName} ${raw.lastName}`.trim(),
    email: raw.email,
    role: inactiveRole ? "student" : getPrimaryRole(roles),
    roles,
    avatar: raw.avatarUrl,
    phone: raw.phone,
    locale: raw.locale ?? raw.language,
    isActive: raw.isActive,
    inactiveRole,
  };
}

interface RawLabFormula {
  label: string;
  expression: string;
  description?: string;
}

interface RawLabSubmission {
  _id?: string;
  id?: string;
  labId: string;
  studentId: string;
  groupId?: string;
  inputValues?: Record<string, unknown>;
  calculatedValues?: Record<string, unknown>;
  resultTable?: unknown[];
  conclusion?: string;
  status: LabSubmission["status"];
  teacherComment?: string;
  score?: number;
  submittedAt?: string;
  checkedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface RawVirtualLab {
  _id?: string;
  id?: string;
  courseId?: string;
  moduleId?: string;
  linkedTestId?: string;
  title: string;
  slug: string;
  shortDescription: string;
  goal: string;
  equipment?: string[];
  theory?: string[];
  formulas?: RawLabFormula[];
  safetyNotes?: string[];
  procedureSteps?: string[];
  controlQuestions?: string[];
  simulationType: string;
  parametersSchema?: Record<string, unknown>;
  resultSchema?: Record<string, unknown>;
  defaultValues?: Record<string, unknown>;
  isPublished?: boolean;
  latestSubmission?: RawLabSubmission;
  studentStatus?: VirtualLab["studentStatus"];
  createdAt?: string;
  updatedAt?: string;
}

function formatBytes(size = 0) {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (size >= 1024) {
    return `${Math.round(size / 1024)} KB`;
  }

  return `${size} B`;
}

function formatDuration(minutes?: number) {
  if (!minutes || minutes <= 0) {
    return "";
  }

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest > 0 ? `${hours} soat ${rest} daqiqa` : `${hours} soat`;
  }

  return `${minutes} daqiqa`;
}

function parseDurationToMinutes(duration: string) {
  const match = duration.match(/\d+/);
  if (!match) {
    return 0;
  }

  const numeric = Number(match[0]);
  if (duration.toLowerCase().includes("hafta")) {
    return numeric * 7 * 45;
  }
  if (duration.toLowerCase().includes("soat")) {
    return numeric * 60;
  }
  return numeric;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseTopicLines(value?: string) {
  if (!value?.trim()) {
    return [];
  }

  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeMaterialType(rawType?: string): Material["type"] {
  switch (rawType) {
    case "document":
    case "spreadsheet":
    case "presentation":
      return "doc";
    case "pdf":
    case "image":
    case "video":
    case "audio":
    case "archive":
    case "h5p":
    case "scorm":
      return rawType;
    default:
      return "file";
  }
}

function buildCourseTone(index: number) {
  const tones = [
    "from-slate-950 via-blue-900 to-sky-500",
    "from-blue-950 via-slate-800 to-cyan-600",
    "from-slate-900 via-[#4f7fa8] to-blue-300",
  ];

  return tones[index % tones.length];
}

function splitContent(content?: string) {
  if (!content?.trim()) {
    return [];
  }

  return content
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk, index) => ({
      title: index === 0 ? "Asosiy mazmun" : `Bo'lim ${index + 1}`,
      body: chunk,
    }));
}

function getCourseModules(raw: RawCourseDetail) {
  return raw.modules ?? raw.topics ?? [];
}

function mapCourse(raw: RawCourse, index = 0, progress = 0, modules: Course["modules"] = []): Course {
  const tags = raw.tags?.length ? raw.tags : [];
  const firstLessonId = modules.flatMap((moduleItem) => moduleItem.lessons)[0]?.id ?? "";
  const assignedTeachers = (raw.assignedTeachers ?? []).map((teacher) => {
    const fullName =
      teacher.fullName?.trim() ||
      [teacher.firstName, teacher.lastName].filter(Boolean).join(" ").trim() ||
      teacher.name?.trim() ||
      teacher.email ||
      "";

    return {
      id: extractId(teacher),
      fullName,
      email: teacher.email,
    };
  }).filter((teacher) => teacher.id && teacher.fullName);

  return {
    id: extractId(raw),
    title: raw.title,
    description: raw.description,
    teacherName: assignedTeachers.map((teacher) => teacher.fullName).join(", "),
    teacherId: raw.teacherId,
    assignedTeacherIds: raw.assignedTeacherIds ?? [],
    assignedTeachers,
    category: tags[0] ?? "",
    level: raw.difficultyLevel || "",
    duration: formatDuration(raw.estimatedDurationMinutes),
    progress,
    updatedAt: raw.updatedAt ?? raw.createdAt ?? new Date().toISOString(),
    publishStatus: raw.publishStatus,
    enrolledCount: 0,
    coverTone: buildCourseTone(index),
    nextLessonId: firstLessonId,
    tags,
    competencies: [],
    modules,
  };
}

function mapCourseDetail(raw: RawCourseDetail, index = 0): Course {
  const modules = getCourseModules(raw).map((moduleItem, moduleIndex) => ({
    id: extractId(moduleItem),
    title: moduleItem.title,
    description: moduleItem.description ?? "",
    progress: 0,
    lessons: moduleItem.lessons.map((lesson, lessonIndex) => ({
      id: extractId(lesson),
      title: lesson.title,
      duration: formatDuration(lesson.estimatedDurationMinutes),
      status:
        lessonIndex === 0 && moduleIndex === 0
          ? ("in-progress" as const)
          : lesson.publishStatus === "published"
            ? ("upcoming" as const)
            : ("upcoming" as const),
    })),
  }));

  return mapCourse(raw, index, 0, modules);
}

function mapMaterial(
  raw: RawMaterial,
  relationLabel: string,
  relation: { courseId?: string; moduleId?: string; lessonId?: string } = {},
): Material {
  const resolvedFileUrl = resolveFileUrl(raw.fileUrl);

  return {
    id: extractId(raw),
    title: raw.title,
    description: raw.description ?? "",
    type: normalizeMaterialType(raw.fileType),
    size: formatBytes(raw.fileSize),
    mimeType: raw.mimeType,
    uploadedAt: raw.updatedAt ?? raw.createdAt ?? new Date().toISOString(),
    downloadUrl: resolvedFileUrl,
    previewUrl: raw.previewable ? resolvedFileUrl : undefined,
    safePreview: Boolean(raw.previewable),
    downloadable: raw.downloadable,
    attachedTo: relationLabel,
    courseId: relation.courseId,
    moduleId: relation.moduleId ?? raw.moduleId,
    lessonId: relation.lessonId ?? raw.lessonId,
  };
}

function mapNotificationLevel(type?: string): NotificationItem["level"] {
  switch (type) {
    case "assignment_due":
      return "warning";
    case "feedback_posted":
      return "success";
    case "system":
      return "danger";
    default:
      return "info";
  }
}

function mapNotification(raw: RawNotification): NotificationItem {
  return {
    id: extractId(raw),
    title: raw.title,
    body: raw.message,
    level: mapNotificationLevel(raw.type),
    createdAt: raw.createdAt ?? new Date().toISOString(),
    read: Boolean(raw.readAt),
  };
}

function mapNotificationFeed(payload: {
  items?: RawNotification[];
  unreadCount?: number;
}): NotificationFeed {
  return {
    items: (payload.items ?? []).map(mapNotification),
    unreadCount: payload.unreadCount ?? 0,
  };
}

function mapGroup(raw: RawGroup, statistics?: RawGroupStatistics): GroupRecord {
  return {
    id: extractId(raw),
    name: raw.name,
    description: raw.description ?? "",
    teacherId: raw.teacherId,
    studentIds: raw.studentIds ?? [],
    courseIds: raw.courseIds ?? [],
    isActive: raw.isActive,
    studentCount: raw.studentCount ?? statistics?.studentsCount ?? raw.studentIds.length,
    courseCount: raw.courseCount ?? statistics?.assignedCoursesCount ?? raw.courseIds.length,
    averageProgress: statistics?.averageProgress,
    completedLessonsCount: statistics?.completedLessonsCount,
    completedMicroLessonsCount: statistics?.completedMicroLessonsCount,
  };
}

function mapSupportContact(raw: RawUser): SupportChatContact {
  const user = mapUser(raw);
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    roles: user.roles ?? [user.role],
    avatar: user.avatar,
  };
}

function mapSupportConversation(
  raw: RawSupportConversation,
  currentUserId: string,
  contacts: SupportChatContact[],
): SupportConversation {
  const counterpartId = raw.teacherId === currentUserId ? raw.studentId : raw.teacherId;
  const fallbackRole: Role =
    raw.teacherId === currentUserId
      ? raw.studentRole ?? "student"
      : raw.teacherRole ?? "teacher";
  const counterpartFromPayload = raw.counterpart ? mapSupportContact(raw.counterpart) : undefined;
  return {
    id: extractId(raw),
    teacherId: raw.teacherId,
    studentId: raw.studentId,
    teacherRole: raw.teacherRole,
    studentRole: raw.studentRole,
    lastMessageAt: raw.lastMessageAt,
    lastMessagePreview: raw.lastMessagePreview,
    unreadCount: raw.unreadCount ?? 0,
    counterpart:
      counterpartFromPayload ??
      contacts.find((contact) => contact.id === counterpartId) ??
      ({
        id: counterpartId,
        fullName:
          fallbackRole === "admin"
            ? "Admin"
            : fallbackRole === "student"
              ? "Talaba"
              : "O'qituvchi",
        email: "",
        role: fallbackRole,
        roles: [fallbackRole],
      } satisfies SupportChatContact),
  };
}

function mapSupportMessage(raw: RawSupportMessage, currentUserId: string): SupportChatMessage {
  return {
    id: extractId(raw),
    senderId: raw.senderId,
    senderRole: raw.senderRole,
    content: raw.content,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    isOwn: raw.senderId === currentUserId,
    attachment: raw.attachmentUrl
      ? {
          name: raw.attachmentName ?? "Biriktirma",
          url: resolveFileUrl(raw.attachmentUrl) ?? raw.attachmentUrl,
          mimeType: raw.attachmentMimeType,
          size: raw.attachmentSize,
          previewable: raw.attachmentPreviewable,
        }
      : undefined,
  };
}

function mapTestQuestion(raw: RawTestQuestion): CourseTest["questions"][number] {
  return {
    id: extractId(raw),
    prompt: raw.prompt,
    order: raw.order,
    options: raw.options,
    correctOption: raw.correctOption,
    explanation: raw.explanation,
  };
}

function mapCourseTest(raw: RawCourseTest): CourseTest {
  return {
    id: extractId(raw),
    courseId: raw.courseId,
    moduleId: raw.moduleId,
    labId: raw.labId,
    title: raw.title,
    description: raw.description ?? "",
    durationMinutes: raw.durationMinutes ?? 20,
    attemptsLimit: raw.attemptsLimit ?? 1,
    showCorrectAnswers: Boolean(raw.showCorrectAnswers),
    shuffleQuestions: Boolean(raw.shuffleQuestions),
    shuffleOptions: Boolean(raw.shuffleOptions),
    isPublished: raw.isPublished ?? true,
    aiGenerated: Boolean(raw.aiGenerated),
    questionCount: raw.questions?.length ?? 0,
    questions: (raw.questions ?? []).map(mapTestQuestion),
    studentState: raw.studentState
      ? {
          attemptsUsed: raw.studentState.attemptsUsed ?? 0,
          attemptsRemaining: raw.studentState.attemptsRemaining ?? Math.max((raw.attemptsLimit ?? 1), 0),
          canStart: raw.studentState.canStart ?? true,
          canRetake: raw.studentState.canRetake ?? false,
          hasActiveAttempt: raw.studentState.hasActiveAttempt ?? false,
          latestAttemptId: raw.studentState.latestAttemptId,
          latestCompletedAttemptId: raw.studentState.latestCompletedAttemptId,
          activeAttempt: raw.studentState.activeAttempt
            ? mapTestAttempt(raw.studentState.activeAttempt)
            : undefined,
        }
      : undefined,
  };
}

function mapLabSubmission(raw: RawLabSubmission): LabSubmission {
  return {
    id: extractId(raw),
    labId: raw.labId,
    studentId: raw.studentId,
    groupId: raw.groupId,
    inputValues: raw.inputValues ?? {},
    calculatedValues: raw.calculatedValues ?? {},
    resultTable: raw.resultTable ?? [],
    conclusion: raw.conclusion,
    status: raw.status,
    teacherComment: raw.teacherComment,
    score: raw.score,
    submittedAt: raw.submittedAt,
    checkedAt: raw.checkedAt,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function mapVirtualLab(raw: RawVirtualLab): VirtualLab {
  return {
    id: extractId(raw),
    courseId: raw.courseId,
    moduleId: raw.moduleId,
    linkedTestId: raw.linkedTestId,
    title: raw.title,
    slug: raw.slug,
    shortDescription: raw.shortDescription,
    goal: raw.goal,
    equipment: raw.equipment ?? [],
    theory: raw.theory ?? [],
    formulas: raw.formulas ?? [],
    safetyNotes: raw.safetyNotes ?? [],
    procedureSteps: raw.procedureSteps ?? [],
    controlQuestions: raw.controlQuestions ?? [],
    simulationType: raw.simulationType,
    parametersSchema: raw.parametersSchema ?? {},
    resultSchema: raw.resultSchema ?? {},
    defaultValues: raw.defaultValues ?? {},
    isPublished: raw.isPublished ?? true,
    latestSubmission: raw.latestSubmission ? mapLabSubmission(raw.latestSubmission) : undefined,
    studentStatus: raw.studentStatus ?? raw.latestSubmission?.status ?? "not_started",
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function mapTestAttempt(raw: RawTestAttempt): TestAttempt {
  return {
    id: extractId(raw),
    status: raw.status,
    startedAt: raw.startedAt ?? new Date().toISOString(),
    expiresAt: raw.expiresAt ?? new Date().toISOString(),
    submittedAt: raw.submittedAt,
    score: raw.score,
    correctAnswersCount: raw.correctAnswersCount,
    totalQuestions: raw.totalQuestions,
    durationSeconds: raw.durationSeconds,
    answers: (raw.answers ?? []).map((answer) => ({
      questionId: answer.questionId,
      selectedOption: answer.selectedOption,
    })),
  };
}

function parseTeacherAiOutput(values: TeacherAiValues, output: string, chatId?: string | null): TeacherAiOutput {
  const lines = output
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

  return {
    title:
      values.title?.trim() ||
      {
        summary: "AI xulosa",
        quiz: "AI testi",
        assignment: "AI topshiriq loyihasi",
        scenario: "AI ssenariy loyihasi",
      }[values.mode],
    body: lines.slice(0, 2).join(" "),
    bullets: lines.slice(0, 6),
    rawOutput: output,
    chatId,
  };
}

const CURRENT_USER_CACHE_TTL_MS = 2 * 60_000;
let currentUserCache:
  | {
      expiresAt: number;
      user: User;
    }
  | null = null;
let currentUserPromise: Promise<User> | null = null;

function primeCurrentUserCache(user: User) {
  currentUserCache = {
    user,
    expiresAt: Date.now() + CURRENT_USER_CACHE_TTL_MS,
  };
}

function clearCurrentUserCache() {
  currentUserCache = null;
  currentUserPromise = null;
}

async function getCurrentUserSafe(options?: { force?: boolean }) {
  if (!options?.force && currentUserCache && currentUserCache.expiresAt > Date.now()) {
    return currentUserCache.user;
  }

  if (!options?.force && currentUserPromise) {
    return currentUserPromise;
  }

  currentUserPromise = apiRequest<RawUser>("/users/me")
    .then((rawUser) => {
      const nextUser = mapUser(rawUser);
      primeCurrentUserCache(nextUser);
      return nextUser;
    })
    .catch((error) => {
      clearCurrentUserCache();
      throw error;
    })
    .finally(() => {
      currentUserPromise = null;
    });

  return currentUserPromise;
}

async function getCoursesRaw() {
  const payload = await apiRequest<{ items: RawCourse[] }>("/courses?page=1&limit=100");
  return payload.items ?? [];
}

async function getCourseDetailsById(courseId: string) {
  return apiRequest<RawCourseDetail>(`/courses/${courseId}`);
}

async function getAllCourseDetails() {
  const courses = await getCoursesRaw();
  return Promise.all(courses.map((course) => getCourseDetailsById(extractId(course))));
}

async function getCoursesLookup() {
  const courses = await getCoursesRaw();
  return new Map(courses.map((course) => [extractId(course), course]));
}

async function enrichTestsWithCourseContext(rawTests: RawCourseTest[]) {
  const [courses, courseDetails] = await Promise.all([
    getCoursesRaw().catch(() => []),
    getAllCourseDetails().catch(() => []),
  ]);
  const courseLookup = new Map(courses.map((course) => [extractId(course), course]));
  const moduleLookup = new Map<string, { title: string; subject?: string }>();

  courseDetails.forEach((course) => {
    const subject = course.tags?.[0] ?? undefined;

    getCourseModules(course).forEach((moduleItem) => {
      moduleLookup.set(extractId(moduleItem), {
        title: moduleItem.title,
        subject,
      });
    });
  });

  return rawTests.map((test) => {
    const mapped = mapCourseTest(test);
    const course = courseLookup.get(test.courseId);
    const moduleMeta = test.moduleId ? moduleLookup.get(test.moduleId) : undefined;

    return {
      ...mapped,
      courseTitle: course?.title ?? mapped.courseId,
      moduleTitle: moduleMeta?.title ?? "",
      subject: course?.tags?.[0] ?? moduleMeta?.subject ?? "",
    } satisfies CourseTest;
  });
}

function mapAssignmentStatus(
  assignment: RawAssignment,
  submission?: RawSubmission,
): Assignment["status"] {
  if (submission?.status === "reviewed") {
    return "reviewed";
  }

  if (submission?.status === "returned") {
    return "returned";
  }

  if (submission?.status === "submitted") {
    return "submitted";
  }

  if (assignment.dueAt && new Date(assignment.dueAt).getTime() < Date.now()) {
    return "late";
  }

  return "pending";
}

function mapAssignment(
  raw: RawAssignment,
  courseTitle: string,
  submission?: RawSubmission,
): Assignment {
  return {
    id: extractId(raw),
    courseId: raw.courseId,
    courseTitle,
    title: raw.title,
    description: raw.description,
    dueDate: raw.dueAt ?? new Date().toISOString(),
    status: mapAssignmentStatus(raw, submission),
    maxScore: raw.maxScore ?? 100,
    score: submission?.score,
    rubric: raw.rubric?.map((item) => item.title) ?? [],
    attachments: [],
    submissionText: submission?.textContent,
    feedback: submission?.teacherFeedback,
  };
}

export const authService = {
  async signIn(values: LoginValues): Promise<AuthSession> {
    const payload = await apiRequest<AuthSession>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        email: values.email,
        password: values.password,
      }),
    });

    const session = {
      ...payload,
      user: mapUser((payload as unknown as { user: RawUser }).user),
    };
    primeCurrentUserCache(session.user);
    return session;
  },

  async register(values: RegisterValues, requestedRole: Role = "student"): Promise<AuthSession> {
    const payload = await apiRequest<AuthSession>("/auth/register", {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        role: requestedRole,
      }),
    });

    const session = {
      ...payload,
      user: mapUser((payload as unknown as { user: RawUser }).user),
    };
    primeCurrentUserCache(session.user);
    return session;
  },

  async requestPasswordReset(email: string) {
    return apiRequest<{ message: string; resetToken?: string }>("/auth/forgot-password", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, password: string) {
    return apiRequest<{ message: string }>("/auth/reset-password", {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        token,
        newPassword: password,
      }),
    });
  },

  async changePassword(values: ChangePasswordValues) {
    return apiRequest<{ success?: boolean; message?: string }>("/users/me/password", {
      method: "PATCH",
      body: JSON.stringify({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    });
  },

  async logout() {
    const refreshToken = readRefreshToken();
    clearCurrentUserCache();

    if (!refreshToken) {
      return { message: "Sessiya yopildi" };
    }

    return apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ refreshToken }),
    });
  },

  async getCurrentUser(options?: { force?: boolean }) {
    return getCurrentUserSafe(options);
  },

  async updateProfile(values: ProfileValues) {
    const payload = await apiRequest<RawUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone || undefined,
      }),
    });

    const user = mapUser(payload);
    primeCurrentUserCache(user);
    return user;
  },
};

function mapStudentAssignedLessonGroups(
  payload: RawStudentAssignedLessonGroup[],
): StudentAssignedLessonGroup[] {
  return payload.map((course) => ({
    id: course.id,
    title: course.title,
    description: course.description,
    subject: (course as RawStudentAssignedLessonGroup & { subject?: string }).subject ?? "",
    modules: (course.modules ?? []).map((moduleItem) => ({
      id: moduleItem.id,
      title: moduleItem.title,
      description: moduleItem.description ?? "",
      lessons: (moduleItem.lessons ?? []).map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description ?? "",
        duration: formatDuration(lesson.duration),
        status: lesson.status,
        progressPercent: lesson.progressPercent ?? 0,
        completedTopicsCount: lesson.completedTopicsCount ?? 0,
        topicsCount: lesson.topicsCount ?? 1,
        moduleTitle: moduleItem.title,
      })),
    })),
  }));
}

async function findMicroLessonInCourses(microId: string) {
  const courseDetails = await getAllCourseDetails();

  for (const course of courseDetails) {
    for (const moduleItem of getCourseModules(course)) {
      for (const lesson of moduleItem.lessons) {
        const microLesson = lesson.microLessons?.find((item) => extractId(item) === microId);
        if (microLesson) {
          return { course, moduleItem, lesson, microLesson };
        }
      }
    }
  }

  return null;
}

async function getAllMaterialsForAccessibleCourses() {
  const courseDetails = await getAllCourseDetails();
  const requests = courseDetails.flatMap((course) =>
    getCourseModules(course).flatMap((moduleItem) => [
      apiRequest<RawMaterial[]>(`/materials?moduleId=${extractId(moduleItem)}`)
        .then((items) =>
          items.map((item) =>
            mapMaterial(item, `${moduleItem.title} / Modul materiali`, {
              courseId: extractId(course),
              moduleId: extractId(moduleItem),
            }),
          ),
        )
        .catch(() => []),
      ...moduleItem.lessons.map((lesson) =>
        apiRequest<RawMaterial[]>(`/materials?lessonId=${extractId(lesson)}`)
          .then((items) =>
            items.map((item) =>
              mapMaterial(item, `${moduleItem.title} / ${lesson.title}`, {
                courseId: extractId(course),
                moduleId: extractId(moduleItem),
                lessonId: extractId(lesson),
              }),
            ),
          )
          .catch(() => []),
      ),
    ]),
  );

  const materialGroups = await Promise.all(requests);
  const seen = new Map<string, Material>();

  materialGroups.flat().forEach((material) => {
    seen.set(material.id, material);
  });

  return [...seen.values()].sort((left, right) =>
    new Date(right.uploadedAt).getTime() - new Date(left.uploadedAt).getTime(),
  );
}

type RawAssistantMessage = {
  _id?: string;
  id?: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

function mapAssistantMessage(message: RawAssistantMessage): ChatMessage {
  return {
    id: extractId(message),
    role: message.role,
    content: message.content,
    createdAt: message.createdAt ?? new Date().toISOString(),
  };
}

async function listAssistantChats() {
  const chats = await apiRequest<Array<{ _id?: string; id?: string; title?: string }>>("/ai/chats", {
    signal: AbortSignal.timeout(15_000),
  });
  return chats.map((chat) => ({ id: extractId(chat), title: chat.title || "AI suhbati" }));
}

async function getAssistantThread(chatId?: string): Promise<ChatThread> {
  const resolvedChatId = chatId ?? (await listAssistantChats())[0]?.id;
  if (!resolvedChatId) return { chatId: null, messages: [] };

  const messages = await apiRequest<RawAssistantMessage[]>(`/ai/chats/${resolvedChatId}/messages`, {
    signal: AbortSignal.timeout(15_000),
  });
  return { chatId: resolvedChatId, messages: messages.map(mapAssistantMessage) };
}

async function createAssistantChat() {
  const chat = await apiRequest<{ _id?: string; id?: string }>("/ai/chats", {
    method: "POST",
    body: JSON.stringify({ contextType: "student_assistant" }),
    signal: AbortSignal.timeout(15_000),
  });
  const id = extractId(chat);
  if (!id) throw new Error("Suhbatni ochib bo‘lmadi.");
  return id;
}

async function postAssistantMessage(prompt: string, chatId: string) {
  const response = await apiRequest<{
    userMessage: RawAssistantMessage;
    assistantMessage: RawAssistantMessage;
  }>(`/ai/chats/${chatId}/messages`, {
    method: "POST",
    body: JSON.stringify({ message: prompt }),
    signal: AbortSignal.timeout(135_000),
  });
  return [mapAssistantMessage(response.userMessage), mapAssistantMessage(response.assistantMessage)];
}

async function sendAssistantMessage(prompt: string, chatId?: string | null): Promise<ChatThread> {
  const resolvedChatId = chatId ?? await createAssistantChat();
  await postAssistantMessage(prompt, resolvedChatId);
  return getAssistantThread(resolvedChatId);
}

export const sharedService = {
  async getCourses() {
    const items = await getCoursesRaw();
    return items.map((course, index) => mapCourse(course, index));
  },

  async getCourse(courseId: string) {
    const course = await getCourseDetailsById(courseId);
    return mapCourseDetail(course);
  },

  async getStudentAssignedLessons() {
    const payload = await apiRequest<RawStudentAssignedLessonGroup[]>("/courses/student/lessons");
    return mapStudentAssignedLessonGroups(payload);
  },

  async getLesson(lessonId: string) {
    const result = await apiRequest<{
      course: {
        id: string;
        title: string;
        description?: string;
        subject?: string;
      };
      module: {
        id: string;
        title: string;
        subject?: string;
        description?: string;
        content?: string;
        homework?: string;
      };
      lesson: {
        id: string;
        title: string;
        description?: string;
        content?: string;
        homework?: string;
        tags?: string[];
        estimatedDurationMinutes?: number;
        progressPercent?: number;
        status?: string;
      };
      microLessons: Array<{
        id: string;
        title: string;
        description?: string;
        content?: string;
        order?: number;
        estimatedDurationMinutes?: number;
        status?: string;
        progressPercent?: number;
      }>;
      progressSummary?: {
        totalTopics?: number;
        completedTopics?: number;
        progressPercent?: number;
        nextTopicId?: string;
      };
    }>(`/courses/lessons/${lessonId}`);
    const { course, module: moduleItem, lesson } = result;
    const [lessonMaterials, moduleMaterials, packages] = await Promise.all([
      apiRequest<RawMaterial[]>(`/materials?lessonId=${lessonId}`).catch(() => []),
      apiRequest<RawMaterial[]>(`/materials?moduleId=${moduleItem.id}`).catch(() => []),
      apiRequest<RawPackage[]>(`/interactive/packages?lessonId=${lessonId}`).catch(() => []),
    ]);

    const lessonStatus =
      lesson.status === "completed"
        ? ("completed" as const)
        : lesson.status === "in_progress"
          ? ("in-progress" as const)
          : ("not-started" as const);

    return {
      id: lesson.id,
      courseId: course.id,
      moduleId: moduleItem.id,
      courseTitle: course.title,
      subject: course.subject ?? "",
      moduleSubject: moduleItem.subject ?? course.subject ?? "",
      moduleTitle: moduleItem.title,
      title: lesson.title,
      summary: lesson.description ?? moduleItem.description ?? "",
      homework: lesson.homework ?? moduleItem.homework ?? "",
      duration: formatDuration(lesson.estimatedDurationMinutes),
      videoMinutes: lesson.estimatedDurationMinutes ?? 0,
      objectives: lesson.tags?.length ? lesson.tags : [],
      contentSections: splitContent(lesson.content ?? moduleItem.content),
      materials: lessonMaterials.map((item) =>
        mapMaterial(item, `${moduleItem.title} / ${lesson.title}`, {
          courseId: course.id,
          moduleId: moduleItem.id,
          lessonId,
        }),
      ),
      moduleMaterials: moduleMaterials
        .filter((item) => !item.lessonId)
        .map((item) =>
          mapMaterial(item, `${moduleItem.title} / Mavzu materiali`, {
            courseId: course.id,
            moduleId: moduleItem.id,
          }),
        ),
      units:
        (result.microLessons ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          duration: formatDuration(item.estimatedDurationMinutes),
          type: "micro" as const,
          status:
            item.status === "completed"
              ? ("completed" as const)
              : item.status === "in_progress"
                ? ("in-progress" as const)
                : ("available" as const),
          progress: item.progressPercent ?? 0,
        })),
      topics:
        (result.microLessons ?? []).map((item, index) => ({
          id: item.id,
          title: item.title,
          summary: item.description ?? "",
          duration: formatDuration(item.estimatedDurationMinutes),
          order: item.order ?? index + 1,
          status:
            item.status === "completed"
              ? ("completed" as const)
              : item.status === "in_progress"
                ? ("in-progress" as const)
                : ("not-started" as const),
          progressPercent: item.progressPercent ?? 0,
          contentSections: splitContent(item.content ?? item.description),
        })),
      progress: {
        totalTopics: result.progressSummary?.totalTopics ?? 1,
        completedTopics: result.progressSummary?.completedTopics ?? 0,
        percent: result.progressSummary?.progressPercent ?? lesson.progressPercent ?? 0,
        status: lessonStatus,
        nextTopicId: result.progressSummary?.nextTopicId,
      },
      packageIds: packages.map((item) => extractId(item)),
    } satisfies Lesson;
  },

  async updateLessonProgress(payload: {
    courseId: string;
    moduleId: string;
    lessonId: string;
    microLessonId?: string;
    status: "not_started" | "in_progress" | "completed";
    progressPercent?: number;
    timeSpentSeconds?: number;
  }) {
    return apiRequest<{ success: boolean }>("/courses/progress", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getMicroLesson(microId: string) {
    const result = await findMicroLessonInCourses(microId);

    if (!result) {
      throw new Error("Micro-dars topilmadi");
    }

    const { lesson, microLesson } = result;
    const sections = splitContent(microLesson.content);

    return {
      id: extractId(microLesson),
      lessonId: extractId(lesson),
      title: microLesson.title,
      duration: formatDuration(microLesson.estimatedDurationMinutes),
      summary: microLesson.description ?? "",
      steps: sections.map((section, index) => ({
        id: `${extractId(microLesson)}-${index + 1}`,
        title: section.title,
        content: section.body,
        prompt:
          index === sections.length - 1
            ? "AI yordamchidan shu qadam bo'yicha qisqa xulosa so'rang."
            : undefined,
      })),
    } satisfies MicroLesson;
  },

  async getMaterials() {
    return getAllMaterialsForAccessibleCourses();
  },

  listAssistantChats,
  getAssistantThread,
  createAssistantChat,
  postAssistantMessage,
  getAssistantUsage() {
    return apiRequest<{ date: string; timezone: string; used: number; limit: number; remaining: number }>("/ai/usage", {
      signal: AbortSignal.timeout(15_000),
    });
  },

  async sendAssistantMessage(prompt: string, chatId?: string | null) {
    return sendAssistantMessage(prompt, chatId);
  },

  async getSupportContacts() {
    const payload = await apiRequest<RawUser[]>("/support-chat/contacts");
    return payload.map(mapSupportContact);
  },

  async getSupportConversations() {
    const [user, contacts, payload] = await Promise.all([
      getCurrentUserSafe(),
      sharedService.getSupportContacts(),
      apiRequest<RawSupportConversation[]>("/support-chat/conversations"),
    ]);

    return payload.map((item) => mapSupportConversation(item, user.id, contacts));
  },

  async openSupportConversation(counterpartId: string) {
    const [user, contacts, payload] = await Promise.all([
      getCurrentUserSafe(),
      sharedService.getSupportContacts(),
      apiRequest<RawSupportConversation>("/support-chat/conversations", {
        method: "POST",
        body: JSON.stringify({ counterpartId }),
      }),
    ]);

    return mapSupportConversation(payload, user.id, contacts);
  },

  async getSupportMessages(conversationId: string) {
    const user = await getCurrentUserSafe();
    const payload = await apiRequest<RawSupportMessage[]>(
      `/support-chat/conversations/${conversationId}/messages`,
    );

    return payload.map((item) => mapSupportMessage(item, user.id));
  },

  async sendSupportMessage(conversationId: string, content: string, file?: File | null) {
    const user = await getCurrentUserSafe();
    const body =
      file instanceof File
        ? (() => {
            const formData = new FormData();
            if (content.trim()) {
              formData.append("content", content.trim());
            }
            formData.append("file", file);
            return formData;
          })()
        : JSON.stringify({ content });
    const payload = await apiRequest<RawSupportMessage>(`/support-chat/conversations/${conversationId}/messages`, {
      method: "POST",
      body,
    });

    return mapSupportMessage(payload, user.id);
  },

  async previewMaterial(materialId: string) {
    const payload = await apiRequest<{
      previewUrl: string;
      title: string;
      previewable: boolean;
      fileType?: string;
      mimeType?: string;
    }>(`/materials/${materialId}/preview`);

    return {
      ...payload,
      previewUrl: resolveFileUrl(payload.previewUrl),
    };
  },

  async downloadMaterial(materialId: string, fileName?: string) {
    await apiDownload(`/materials/${materialId}/download`, fileName);
  },

  async getPackages() {
    const packages = await apiRequest<RawPackage[]>("/interactive/packages").catch(() => []);

    return packages
      .filter((item) => item.packageType === "h5p" || item.packageType === "scorm")
      .map((item) => ({
        id: extractId(item),
        title: item.title,
        type: item.packageType === "h5p" ? "h5p" : "scorm",
        status: "active" as const,
        lessonTitle: item.lessonId ?? "",
        version: item.version ?? "v1",
        updatedAt: item.updatedAt ?? item.createdAt ?? new Date().toISOString(),
        launchUrl: resolveFileUrl(item.fileUrl) ?? "#",
      })) satisfies ContentPackage[];
  },

  async getPackage(packageId: string) {
    const packages = await sharedService.getPackages();
    const item = packages.find((entry) => entry.id === packageId);

    if (!item) {
      throw new Error("Paket topilmadi");
    }

    return item;
  },

  async getNotifications() {
    const payload = await apiRequest<{ items: RawNotification[]; unreadCount: number }>(
      "/notifications?page=1&limit=100",
    );

    return mapNotificationFeed(payload).items;
  },

  async getNotificationFeed() {
    const payload = await apiRequest<{ items: RawNotification[]; unreadCount: number }>(
      "/notifications?page=1&limit=100",
    );

    return mapNotificationFeed(payload);
  },

  async markNotificationRead(notificationId: string) {
    await apiRequest(`/notifications/${notificationId}/read`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async markAllNotificationsRead() {
    await apiRequest("/notifications/read-all", {
      method: "POST",
      body: JSON.stringify({}),
    });
  },
};

export const studentService = {
  async getDashboard() {
    const [payload, user, courses, courseDetails, tests] = await Promise.all([
      apiRequest<{
        groupCount: number;
        assignedLessonsCount: number;
        progressPercentage: number;
        inProgressLessonsCount: number;
        averageScore: number;
        recentActivity: RawLessonProgress[];
        quickLinks: Array<{ key: string; path: string }>;
      }>("/dashboard/student"),
      getCurrentUserSafe(),
      sharedService.getCourses().catch(() => []),
      getAllCourseDetails().catch(() => []),
      apiRequest<RawCourseTest[]>("/tests").catch(() => []),
    ]);
    const lessonLookup = new Map<
      string,
      { lessonTitle: string; moduleTitle: string; courseTitle: string }
    >();

    courseDetails.forEach((course) => {
      getCourseModules(course).forEach((moduleItem) => {
        moduleItem.lessons.forEach((lesson) => {
          lessonLookup.set(extractId(lesson), {
            lessonTitle: lesson.title,
            moduleTitle: moduleItem.title,
            courseTitle: course.title,
          });
        });
      });
    });

    const upcomingAssignments = tests.slice(0, 5).map((test) => ({
      id: extractId(test),
      courseId: test.courseId,
      courseTitle: courses.find((course) => course.id === test.courseId)?.title ?? test.courseId,
      title: test.title,
      description: test.description ?? "",
      dueDate: new Date().toISOString(),
      status: "pending" as const,
      maxScore: 100,
      rubric: [`${test.questions?.length ?? 0} ta savol`],
      attachments: [],
    }));
    const averageScore = payload.averageScore > 0 ? payload.averageScore : null;

    return {
      user,
      stats: [
        {
          label: "Mening guruhlarim",
          value: `${payload.groupCount}`,
          change: "Biriktirilgan o'quv oqimlari",
          tone: "primary",
        },
        {
          label: "Biriktirilgan darslar",
          value: `${payload.assignedLessonsCount}`,
          change: "Mavjud darslar",
          tone: "success",
        },
        {
          label: "O'rtacha o'zlashtirish",
          value: `${payload.progressPercentage}%`,
          change: "Joriy kurslar bo'yicha natija",
          tone: "primary",
        },
        {
          label: "Jarayondagi darslar",
          value: `${payload.inProgressLessonsCount}`,
          change: payload.inProgressLessonsCount > 0 ? "Davom etayotgan mavzular" : "Faol dars yo'q",
          tone: payload.inProgressLessonsCount > 0 ? "warning" : "success",
        },
        {
          label: "O'rtacha ball",
          value: averageScore === null ? "—" : `${averageScore}%`,
          change:
            averageScore === null
              ? "Hali baholangan test yo'q"
              : "Yakunlangan testlar bo'yicha",
          tone: averageScore !== null && averageScore >= 70 ? "success" : "primary",
        },
      ],
      lessonCount: payload.assignedLessonsCount,
      inProgressLessons: payload.inProgressLessonsCount,
      averageScore,
      competencies: [],
      recommendations: payload.quickLinks.map((item, index) => ({
        id: `${item.key}-${index + 1}`,
        title: item.key.replace(/_/g, " "),
        description: "",
        href: item.path,
        cta: "Ochish",
      })),
      recentActivity: payload.recentActivity.map((item) => ({
        id: extractId(item),
        title:
          lessonLookup.get(item.lessonId ?? "")?.lessonTitle ??
          `Dars ${(item.lessonId ?? extractId(item)).slice(-6)}`,
        description:
          lessonLookup.get(item.lessonId ?? "")?.courseTitle ??
          item.status ??
          "Faollik qayd etildi",
        timestamp: item.updatedAt ?? new Date().toISOString(),
        status: item.status,
      })),
      upcomingAssignments,
      courses,
    } satisfies StudentDashboardData;
  },

  async getStatistics() {
    const [payload, tests] = await Promise.all([
      apiRequest<{
        assignedLessons: number;
        completedLessons: number;
        inProgressLessons: number;
        averageScore: number;
        testResults: RawTestAttempt[];
        lessonStatusTable: Array<{
          lessonId: string;
          title: string;
          status: string;
          progressPercent: number;
          updatedAt?: string | null;
        }>;
      }>("/dashboard/student/statistics"),
      apiRequest<RawCourseTest[]>("/tests").catch(() => []),
    ]);
    const testLookup = new Map(tests.map((test) => [extractId(test), test]));

    return {
      assignedLessons: payload.assignedLessons,
      completedLessons: payload.completedLessons,
      inProgressLessons: payload.inProgressLessons,
      averageScore: payload.averageScore,
      testResults: payload.testResults.map((item) => ({
        id: extractId(item),
        attemptId: extractId(item),
        testId: item.testId,
        courseId: item.courseId,
        testTitle:
          testLookup.get(item.testId ?? "")?.title ??
          `Test ${extractId(item).slice(-6)}`,
        score: item.score ?? 0,
        totalQuestions: item.totalQuestions ?? 0,
        submittedAt: item.submittedAt,
      })),
      lessonStatusTable: payload.lessonStatusTable,
    } satisfies StudentStatisticsData;
  },

  async getTests() {
    const payload = await apiRequest<RawCourseTest[]>("/tests");
    return enrichTestsWithCourseContext(payload);
  },

  async getTest(testId: string) {
    const payload = await apiRequest<RawCourseTest>(`/tests/${testId}`);
    const tests = await enrichTestsWithCourseContext([payload]);
    return tests[0] ?? mapCourseTest(payload);
  },

  async startTest(testId: string) {
    const payload = await apiRequest<
      | RawTestAttempt
      | {
          attempt: RawTestAttempt;
          test: RawCourseTest;
        }
    >(`/tests/${testId}/start`, {
      method: "POST",
      body: JSON.stringify({}),
    });

    if ("attempt" in payload) {
      return {
        attempt: mapTestAttempt(payload.attempt),
        test: mapCourseTest(payload.test),
      };
    }

    return {
      attempt: mapTestAttempt(payload),
      test: await studentService.getTest(testId),
    };
  },

  async saveTestAnswer(attemptId: string, questionId: string, selectedOption: string) {
    const payload = await apiRequest<RawTestAttempt>(`/tests/attempts/${attemptId}/answer`, {
      method: "POST",
      body: JSON.stringify({
        questionId,
        selectedOption,
      }),
    });

    return mapTestAttempt(payload);
  },

  async finishTest(attemptId: string) {
    const payload = await apiRequest<{
      attempt: RawTestAttempt;
      summary: StudentTestAttemptView["summary"];
      details: Array<{
        questionId: string;
        prompt: string;
        selectedOption?: string | null;
        correctOption?: string;
        isCorrect?: boolean;
        explanation?: string;
      }>;
    }>(`/tests/attempts/${attemptId}/finish`, {
      method: "POST",
      body: JSON.stringify({}),
    });

    return {
      attempt: mapTestAttempt(payload.attempt),
      summary: payload.summary,
      details: payload.details.map((item, index) => ({
        id: item.questionId,
        prompt: item.prompt,
        order: index + 1,
        options: [],
        correctOption: item.correctOption,
        explanation: item.explanation,
        selectedOption: item.selectedOption,
        isCorrect: item.isCorrect,
      })),
    } satisfies StudentTestAttemptView;
  },

  async getAttempt(attemptId: string) {
    const payload = await apiRequest<{
      attempt: RawTestAttempt;
      summary: StudentTestAttemptView["summary"];
      details: Array<{
        questionId: string;
        prompt: string;
        selectedOption?: string | null;
        correctOption?: string;
        isCorrect?: boolean;
        explanation?: string;
      }>;
    }>(`/tests/attempts/${attemptId}`);

    return {
      attempt: mapTestAttempt(payload.attempt),
      summary: payload.summary,
      details: payload.details.map((item, index) => ({
        id: item.questionId,
        prompt: item.prompt,
        order: index + 1,
        options: [],
        correctOption: item.correctOption,
        explanation: item.explanation,
        selectedOption: item.selectedOption,
        isCorrect: item.isCorrect,
      })),
    } satisfies StudentTestAttemptView;
  },

  async getAssignments() {
    const [assignments, courses] = await Promise.all([
      apiRequest<RawAssignment[]>("/assignments"),
      getCoursesLookup(),
    ]);

    const submissions = await Promise.all(
      assignments.map((assignment) =>
        apiRequest<RawSubmission[]>(
          `/assignments/${extractId(assignment)}/submissions`,
        ).then((items) => items[0]),
      ),
    );

    return assignments.map((assignment, index) =>
      mapAssignment(
        assignment,
        courses.get(assignment.courseId)?.title ?? assignment.courseId,
        submissions[index],
      ),
    );
  },

  async getAssignment(assignmentId: string) {
    const assignments = await studentService.getAssignments();
    const assignment = assignments.find((item) => item.id === assignmentId);

    if (!assignment) {
      throw new Error("Topshiriq topilmadi");
    }

    return assignment;
  },

  async submitAssignment(
    assignmentId: string,
    values: AssignmentSubmissionValues,
  ) {
    await apiRequest(`/assignments/${assignmentId}/submissions`, {
      method: "POST",
      body: JSON.stringify({
        textContent: values.textContent,
        links: [],
        fileIds: [],
        status: "submitted",
      }),
    });

    return studentService.getAssignment(assignmentId);
  },

  async getNotes() {
    const payload = await apiRequest<{ items: RawNote[] }>("/notes?page=1&limit=100");
    return (payload.items ?? []).map((item) => ({
      id: extractId(item),
      userId: item.userId,
      courseId: item.courseId,
      lessonId: item.lessonId,
      title: item.title,
      body: item.body,
      pinned: Boolean(item.pinned),
      updatedAt: item.updatedAt ?? new Date().toISOString(),
    })) satisfies Note[];
  },

  async saveNote(values: NoteValues) {
    const payload = await apiRequest<RawNote>("/notes", {
      method: "POST",
      body: JSON.stringify({
        title: values.title,
        body: values.body,
        courseId: values.courseId || undefined,
        lessonId: values.lessonId || undefined,
        pinned: false,
      }),
    });

    return {
      id: extractId(payload),
      userId: payload.userId,
      courseId: payload.courseId,
      lessonId: payload.lessonId,
      title: payload.title,
      body: payload.body,
      pinned: Boolean(payload.pinned),
      updatedAt: payload.updatedAt ?? new Date().toISOString(),
    } satisfies Note;
  },

  async toggleNotePin(noteId: string) {
    const notes = await studentService.getNotes();
    const note = notes.find((item) => item.id === noteId);

    if (!note) {
      throw new Error("Eslatma topilmadi");
    }

    const payload = await apiRequest<RawNote>(`/notes/${noteId}`, {
      method: "PATCH",
      body: JSON.stringify({
        pinned: !note.pinned,
      }),
    });

    return {
      id: extractId(payload),
      userId: payload.userId,
      courseId: payload.courseId,
      lessonId: payload.lessonId,
      title: payload.title,
      body: payload.body,
      pinned: Boolean(payload.pinned),
      updatedAt: payload.updatedAt ?? new Date().toISOString(),
    } satisfies Note;
  },

  async getChatThread(): Promise<ChatThread> {
    return sharedService.getAssistantThread();
  },

  async sendChatMessage(prompt: string, chatId?: string | null): Promise<ChatThread> {
    return sharedService.sendAssistantMessage(prompt, chatId);
  },

  async getScenario(scenarioId: string) {
    const scenarios = await apiRequest<RawScenario[]>("/scenarios");
    const scenario = scenarios.find((item) => extractId(item) === scenarioId);

    if (!scenario) {
      throw new Error("Ssenariy topilmadi");
    }

    return {
      id: extractId(scenario),
      title: scenario.title,
      description: scenario.description,
      progressLabel: "Ssenariy",
      finalSummary: "",
      steps: [],
    } satisfies Scenario;
  },
};

export const teacherService = {
  async getDashboard() {
    const [payload, user, groups, tests, contacts, courseDetails, courseLookup] = await Promise.all([
      apiRequest<{
        groupsCount: number;
        uniqueStudentsCount: number;
        lessonsCount: number;
        aiGeneratedLessonsCount: number;
        testsCount: number;
        recentStudentActivity: RawLessonProgress[];
        topLessonsByCompletion: Array<{
          lessonId?: string;
          _id?: string;
          completions: number;
          lesson?: {
            _id?: string;
            id?: string;
            title: string;
            courseId?: string;
          };
        }>;
        recentTestResults: RawTestAttempt[];
      }>("/dashboard/teacher"),
      getCurrentUserSafe(),
      apiRequest<RawGroup[]>("/groups").catch(() => []),
      apiRequest<RawCourseTest[]>("/tests").catch(() => []),
      sharedService.getSupportContacts().catch(() => []),
      getAllCourseDetails().catch(() => []),
      getCoursesLookup().catch(() => new Map<string, RawCourse>()),
    ]);
    const groupStats = await Promise.all(
      groups.map((group) =>
        apiRequest<RawGroupStatistics>(`/groups/${extractId(group)}/statistics`).catch(() => null),
      ),
    );
    const groupsOverview = groups.map((group, index) => {
      const statistics = groupStats[index];
      return {
        id: extractId(group),
        title: group.name,
        studentCount: statistics?.studentsCount ?? group.studentCount ?? group.studentIds.length,
        averageProgress: statistics?.averageProgress ?? 0,
      };
    });
    const lessonLookup = new Map<string, { title: string; courseTitle: string }>();
    courseDetails.forEach((course) => {
      getCourseModules(course).forEach((moduleItem) => {
        moduleItem.lessons.forEach((lesson) => {
          lessonLookup.set(extractId(lesson), {
            title: lesson.title,
            courseTitle: course.title,
          });
        });
      });
    });
    const testLookup = new Map(tests.map((test) => [extractId(test), test]));
    const contactLookup = new Map(contacts.map((contact) => [contact.id, contact]));
    const topLessons = payload.topLessonsByCompletion.map((item, index) => {
      const lessonId = item.lessonId ?? item.lesson?._id ?? item.lesson?.id ?? item._id ?? `top-${index + 1}`;
      const resolved = lessonLookup.get(lessonId);
      return {
        id: lessonId,
        title: item.lesson?.title ?? resolved?.title ?? `Dars ${lessonId.slice(-6)}`,
        courseTitle:
          courseLookup.get(item.lesson?.courseId ?? "")?.title ??
          resolved?.courseTitle ??
          "Kurs",
        progress: item.completions,
      };
    });
    const recentResults = payload.recentTestResults.map((attempt) => {
      const linkedTest = testLookup.get(attempt.testId ?? "");
      return {
        id: extractId(attempt),
        courseId: attempt.courseId ?? linkedTest?.courseId ?? "",
        courseTitle:
          courseLookup.get(attempt.courseId ?? linkedTest?.courseId ?? "")?.title ??
          "Test",
        title: linkedTest?.title ?? `Test ${extractId(attempt).slice(-6)}`,
        description: linkedTest?.description ?? "Talaba test natijasi",
        dueDate: attempt.submittedAt ?? new Date().toISOString(),
        status: "reviewed" as const,
        maxScore: 100,
        score: attempt.score,
        rubric: [`${attempt.correctAnswersCount ?? 0}/${attempt.totalQuestions ?? 0} to'g'ri`],
        attachments: [],
      } satisfies Assignment;
    });
    const atRiskStudents = payload.recentStudentActivity
      .filter(
        (item) => typeof item.progressPercent === "number" && item.progressPercent < 50,
      )
      .slice(0, 5)
      .map((item) => ({
        id: extractId(item),
        name:
          contactLookup.get(item.studentId ?? "")?.fullName ??
          `Talaba ${(item.studentId ?? extractId(item)).slice(-6)}`,
        course:
          courseLookup.get(item.courseId ?? "")?.title ??
          `Kurs ${(item.courseId ?? "").slice(-6)}`,
        reason: `O'zlashtirish ${(item.progressPercent ?? 0)}% darajada qolgan.`,
      }));

    return {
      user,
      stats: [
        {
          label: "Guruhlar",
          value: `${payload.groupsCount}`,
          change: "Faol o'quv oqimlari",
          tone: "primary",
        },
        {
          label: "Talabalar",
          value: `${payload.uniqueStudentsCount}`,
          change: "Faol qatnashuvchilar",
          tone: "success",
        },
        {
          label: "Darslar",
          value: `${payload.lessonsCount}`,
          change: "Biriktirilgan kurslar ichida",
          tone: "primary",
        },
        {
          label: "AI darslar",
          value: `${payload.aiGeneratedLessonsCount}`,
          change: "AI yordamida yaratilgan birliklar",
          tone: "warning",
        },
        {
          label: "Testlar",
          value: `${payload.testsCount}`,
          change: `${recentResults.length} so'nggi natija`,
          tone: "warning",
        },
      ],
      groupsOverview,
      topLessons,
      recentResults,
      lessonsCount: payload.lessonsCount,
      assessmentCount: payload.testsCount,
      studentCount: payload.uniqueStudentsCount,
      aiLessonCount: payload.aiGeneratedLessonsCount,
      atRiskStudents,
      materialUsage: [],
      submissionStats: [],
      aiUsage: [],
    } satisfies TeacherDashboardData;
  },

  async getCourses() {
    const courses = await getCoursesRaw();
    return courses.map((course, index) => mapCourse(course, index));
  },

  async deleteCourse(courseId: string) {
    return apiRequest<{ success?: boolean }>(`/courses/${courseId}`, {
      method: "DELETE",
      body: JSON.stringify({}),
    });
  },

  async updateTopic(lessonId: string, values: TopicEditorValues) {
    return apiRequest<{ success?: boolean }>(`/courses/lessons/${lessonId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: values.title,
        description: values.summary,
        content: values.content,
        homework: values.homework || undefined,
      }),
    });
  },

  async createModule(courseId: string, values: ModuleCreateValues, order: number) {
    return apiRequest<{ _id?: string; id?: string }>("/courses/topics", {
      method: "POST",
      body: JSON.stringify({
        courseId,
        title: values.title,
        description: values.description || undefined,
        order,
      }),
    });
  },

  async deleteModule(moduleId: string) {
    return apiRequest<{ success?: boolean }>(`/courses/topics/${moduleId}`, {
      method: "DELETE",
    });
  },

  async createLesson(
    courseId: string,
    moduleId: string,
    values: LessonCreateValues,
    order: number,
  ) {
    return apiRequest<{ _id?: string; id?: string }>("/courses/lessons", {
      method: "POST",
      body: JSON.stringify({
        courseId,
        moduleId,
        title: values.title,
        description: values.description || undefined,
        content: values.content,
        homework: values.homework || undefined,
        order,
      }),
    });
  },

  async deleteLesson(lessonId: string) {
    return apiRequest<{ success?: boolean }>(`/courses/lessons/${lessonId}`, {
      method: "DELETE",
    });
  },

  async getGroupsOverview() {
    const [groups, statistics] = await Promise.all([
      apiRequest<RawGroup[]>("/groups").catch(() => []),
      apiRequest<RawGroup[]>("/groups")
        .catch(() => [])
        .then((items) =>
          Promise.all(
            items.map((item) =>
              apiRequest<RawGroupStatistics>(`/groups/${extractId(item)}/statistics`).catch(
                () => null,
              ),
            ),
          ),
        ),
    ]);

    return groups.map((group, index) => ({
      id: extractId(group),
      title: group.name,
      studentCount: statistics[index]?.studentsCount ?? group.studentCount ?? group.studentIds.length,
      averageProgress: statistics[index]?.averageProgress ?? 0,
    }));
  },

  async getStudentDirectory() {
    const payload = await apiRequest<RawUser[]>("/users/directory/students");
    return payload.map(mapUser);
  },

  async getGroups() {
    const groups = await apiRequest<RawGroup[]>("/groups");
    const statistics = await Promise.all(
      groups.map((item) =>
        apiRequest<RawGroupStatistics>(`/groups/${extractId(item)}/statistics`).catch(
          () => null,
        ),
      ),
    );

    return groups.map((group, index) => mapGroup(group, statistics[index] ?? undefined));
  },

  async createGroup(values: GroupValues) {
    const payload = await apiRequest<RawGroup>("/groups", {
      method: "POST",
      body: JSON.stringify(values),
    });

    return mapGroup(payload);
  },

  async updateGroup(groupId: string, values: GroupValues) {
    const payload = await apiRequest<RawGroup>(`/groups/${groupId}`, {
      method: "PATCH",
      body: JSON.stringify(values),
    });

    return mapGroup(payload);
  },

  async setGroupStatus(groupId: string, isActive: boolean) {
    const payload = await apiRequest<RawGroup>(
      `/groups/${groupId}/${isActive ? "activate" : "block"}`,
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    );

    return mapGroup(payload);
  },

  async deleteGroup(groupId: string) {
    return apiRequest<{ success: boolean }>(`/groups/${groupId}`, {
      method: "DELETE",
    });
  },

  async addStudentsToGroup(groupId: string, studentIds: string[]) {
    const payload = await apiRequest<RawGroup>(`/groups/${groupId}/students`, {
      method: "POST",
      body: JSON.stringify({ studentIds }),
    });

    return mapGroup(payload);
  },

  async removeStudentFromGroup(groupId: string, studentId: string) {
    return apiRequest<{ success: boolean }>(`/groups/${groupId}/students/${studentId}`, {
      method: "DELETE",
    });
  },

  async assignCoursesToGroup(groupId: string, courseIds: string[]) {
    const payload = await apiRequest<RawGroup>(`/groups/${groupId}/courses`, {
      method: "POST",
      body: JSON.stringify({ courseIds }),
    });

    return mapGroup(payload);
  },

  async removeCourseFromGroup(groupId: string, courseId: string) {
    return apiRequest<{ success: boolean }>(`/groups/${groupId}/courses/${courseId}`, {
      method: "DELETE",
    });
  },

  async getGroupStatistics(groupId: string) {
    return apiRequest<RawGroupStatistics>(`/groups/${groupId}/statistics`);
  },

  async getTests() {
    const payload = await apiRequest<RawCourseTest[]>("/tests");
    return enrichTestsWithCourseContext(payload);
  },

  async getTest(testId: string) {
    const payload = await apiRequest<RawCourseTest>(`/tests/${testId}`);
    const tests = await enrichTestsWithCourseContext([payload]);
    return tests[0] ?? mapCourseTest(payload);
  },

  async createTest(values: TestBuilderValues, options?: { aiGenerated?: boolean }) {
    const payload = await apiRequest<RawCourseTest>("/tests", {
      method: "POST",
      body: JSON.stringify({
        courseId: values.courseId,
        moduleId: values.moduleId || undefined,
        title: values.title,
        description: values.description || undefined,
        durationMinutes: values.durationMinutes,
        attemptsLimit: values.attemptsLimit,
        showCorrectAnswers: values.showCorrectAnswers,
        shuffleQuestions: values.shuffleQuestions,
        shuffleOptions: values.shuffleOptions,
        isPublished: values.isPublished,
        aiGenerated: options?.aiGenerated ?? false,
        questions: values.questions.map((question) => ({
          prompt: question.prompt,
          options: [
            { key: "A", text: question.optionA },
            { key: "B", text: question.optionB },
            { key: "C", text: question.optionC },
            { key: "D", text: question.optionD },
          ],
          correctOption: question.correctOption,
          explanation: question.explanation || undefined,
        })),
      }),
    });

    return mapCourseTest(payload);
  },

  async generateAiTestDraft(input: {
    courseId: string;
    moduleId?: string;
    title: string;
    description?: string;
    sourceText: string;
    difficultyLevel?: string;
    questionCount: number;
  }) {
    const payload = await apiRequest<{
      title: string;
      description?: string;
      questions: Array<{
        prompt: string;
        options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
        correctOption: "A" | "B" | "C" | "D";
        explanation?: string;
      }>;
    }>("/ai/teacher/tests/generate", {
      signal: AbortSignal.timeout(250_000),
      method: "POST",
      body: JSON.stringify(input),
    });

    if (
      payload.questions?.length !== input.questionCount ||
      payload.questions.some((question) =>
        !question.prompt?.trim() ||
        question.options?.length !== 4 ||
        !["A", "B", "C", "D"].every((key) =>
          question.options.some((option) => option.key === key && option.text?.trim())) ||
        !question.options.some((option) => option.key === question.correctOption),
      )
    ) {
      throw new Error("AI testi to‘liq tayyorlanmadi. Qayta urining.");
    }

    return {
      title: payload.title,
      description: payload.description ?? input.description ?? "",
      questions: payload.questions.map((question, index) => ({
        prompt: question.prompt,
        options: question.options,
        correctOption: question.correctOption,
        explanation: question.explanation,
        order: index + 1,
        id: `generated-${index + 1}`,
      })),
    } satisfies AiGeneratedTestDraft;
  },

  async updateTest(testId: string, values: TestBuilderValues) {
    const payload = await apiRequest<RawCourseTest>(`/tests/${testId}`, {
      method: "PATCH",
      body: JSON.stringify({
        courseId: values.courseId,
        moduleId: values.moduleId || undefined,
        title: values.title,
        description: values.description || undefined,
        durationMinutes: values.durationMinutes,
        attemptsLimit: values.attemptsLimit,
        showCorrectAnswers: values.showCorrectAnswers,
        shuffleQuestions: values.shuffleQuestions,
        shuffleOptions: values.shuffleOptions,
        isPublished: values.isPublished,
        questions: values.questions.map((question) => ({
          prompt: question.prompt,
          options: [
            { key: "A", text: question.optionA },
            { key: "B", text: question.optionB },
            { key: "C", text: question.optionC },
            { key: "D", text: question.optionD },
          ],
          correctOption: question.correctOption,
          explanation: question.explanation || undefined,
        })),
      }),
    });

    return mapCourseTest(payload);
  },

  async deleteTest(testId: string) {
    return apiRequest<{ success: boolean }>(`/tests/${testId}`, {
      method: "DELETE",
    });
  },

  async createCourse(values: CourseValues) {
    const payload = await apiRequest<RawCourse>("/courses", {
      method: "POST",
      body: JSON.stringify({
        title: values.title,
        slug: slugify(values.title),
        description: values.description,
        tags: [values.category, values.level],
        difficultyLevel: values.level,
        estimatedDurationMinutes: parseDurationToMinutes(values.duration),
        locale: "uz",
        aiGenerated: false,
      }),
    });

    return mapCourse(payload);
  },

  async updateCourse(courseId: string, values: CourseValues) {
    const payload = await apiRequest<RawCourse>(`/courses/${courseId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: values.title,
        slug: slugify(values.title),
        description: values.description,
        tags: [values.category, values.level],
        difficultyLevel: values.level,
        estimatedDurationMinutes: parseDurationToMinutes(values.duration),
      }),
    });

    return mapCourse(payload);
  },

  async generateAiCoursePlan(values: AiCourseBuilderValues): Promise<AiCoursePlan> {
    const payload = await apiRequest<{
      courseTitle: string;
      subject?: string;
      difficultyLevel?: string;
      topics: Array<{
        title: string;
        description?: string;
        keyConcepts?: string[];
      }>;
    }>("/ai/teacher/courses/plan", {
      signal: AbortSignal.timeout(250_000),
      method: "POST",
      body: JSON.stringify({
        courseTitle: values.courseTitle,
        subject: values.subject || undefined,
        lessonCount: values.lessonCount,
        topics: parseTopicLines(values.topics),
        difficultyLevel: values.difficultyLevel,
        includeTest: values.includeTest,
        questionCount: values.includeTest ? values.questionCount : undefined,
      }),
    });

    return {
      courseTitle: payload.courseTitle,
      subject: payload.subject,
      difficultyLevel: payload.difficultyLevel,
      topics: (payload.topics ?? []).map((topic, index) => ({
        id: `draft-topic-${index + 1}`,
        title: topic.title,
        description: topic.description ?? "",
        keyConcepts: topic.keyConcepts ?? [],
        selected: true,
        warnings: [],
        generationState: "idle",
      })),
    };
  },

  async generateAiCourseTopicContent(
    values: AiCourseBuilderValues,
    topic: AiCourseDraftTopic,
  ): Promise<AiCourseDraftTopic> {
    const payload = await apiRequest<{
      topic: {
        title: string;
        description?: string;
        keyConcepts?: string[];
        content?: string;
        homework?: string;
        warnings?: string[];
        test?: {
          title: string;
          description?: string;
          questions?: Array<{
            prompt: string;
            options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
            correctOption: "A" | "B" | "C" | "D";
            explanation?: string;
          }>;
        } | null;
      };
      warnings?: string[];
    }>("/ai/teacher/courses/topics/generate", {
      signal: AbortSignal.timeout(250_000),
      method: "POST",
      body: JSON.stringify({
        courseTitle: values.courseTitle,
        subject: values.subject || undefined,
        lessonCount: values.lessonCount,
        difficultyLevel: values.difficultyLevel,
        includeTest: values.includeTest,
        questionCount: values.includeTest ? values.questionCount : undefined,
        topic: {
          title: topic.title,
          description: topic.description || undefined,
          keyConcepts: topic.keyConcepts,
        },
      }),
    });

    return {
      ...topic,
      title: payload.topic.title,
      description: payload.topic.description ?? topic.description,
      keyConcepts: payload.topic.keyConcepts ?? topic.keyConcepts,
      content: payload.topic.content ?? "",
      homework: payload.topic.homework ?? "",
      test: payload.topic.test
        ? {
            title: payload.topic.test.title,
            description: payload.topic.test.description ?? "",
            questions: (payload.topic.test.questions ?? []).map((question) => ({
              prompt: question.prompt,
              options: question.options,
              correctOption: question.correctOption,
              explanation: question.explanation,
            })),
          }
        : null,
      warnings: [...(payload.topic.warnings ?? []), ...(payload.warnings ?? [])],
      generationState: "done",
      generationError: undefined,
    };
  },

  async saveAiCourse(
    values: AiCourseBuilderValues,
    topics: AiCourseDraftTopic[],
    requestId?: string,
  ): Promise<AiCourseCreateResult> {
    const payload = await apiRequest<{
      courseId: string;
      createdTopicsCount: number;
      createdTestsCount: number;
      warnings?: string[];
    }>("/ai/teacher/courses/create", {
      signal: AbortSignal.timeout(25_000),
      method: "POST",
      body: JSON.stringify({
        courseTitle: values.courseTitle,
        subject: values.subject || undefined,
        lessonCount: values.lessonCount,
        difficultyLevel: values.difficultyLevel,
        includeTest: values.includeTest,
        questionCount: values.includeTest ? values.questionCount : undefined,
        requestId,
        selectedTopics: topics.map((topic) => ({
          title: topic.title,
          description: topic.description || undefined,
          keyConcepts: topic.keyConcepts,
          content: topic.content || undefined,
          homework: topic.homework || undefined,
          warnings: topic.warnings?.length ? topic.warnings : undefined,
          generationError: topic.generationError || undefined,
          test: values.includeTest
            ? topic.test
              ? {
                  title: topic.test.title,
                  description: topic.test.description || undefined,
                  questions: topic.test.questions.map((question) => ({
                    prompt: question.prompt,
                    options: question.options,
                    correctOption: question.correctOption,
                    explanation: question.explanation || undefined,
                  })),
                }
              : null
            : null,
        })),
      }),
    });

    return {
      courseId: payload.courseId,
      createdTopicsCount: payload.createdTopicsCount,
      createdTestsCount: payload.createdTestsCount,
      warnings: payload.warnings ?? [],
    };
  },

  async createAiCourse(
    values: AiCourseBuilderValues,
    topics: AiCourseDraftTopic[],
  ): Promise<AiCourseCreateResult> {
    return this.saveAiCourse(values, topics);
  },

  async createAssignment(values: AssignmentValues) {
    const payload = await apiRequest<RawAssignment>("/assignments", {
      method: "POST",
      body: JSON.stringify({
        title: values.title,
        description: values.description,
        courseId: values.courseId,
        dueAt: new Date(values.dueDate).toISOString(),
        isPublished: true,
      }),
    });

    const courses = await getCoursesLookup();
    return mapAssignment(payload, courses.get(values.courseId)?.title ?? values.courseId);
  },

  async getAssignments() {
    const [assignments, courses] = await Promise.all([
      apiRequest<RawAssignment[]>("/assignments"),
      getCoursesLookup(),
    ]);

    return assignments.map((assignment) =>
      mapAssignment(
        assignment,
        courses.get(assignment.courseId)?.title ?? assignment.courseId,
      ),
    );
  },

  async getSubmissions() {
    const assignments = await apiRequest<RawAssignment[]>("/assignments");
    const courses = await getCoursesLookup();
    const submissionGroups = await Promise.all(
      assignments.map((assignment) =>
        apiRequest<RawSubmission[]>(
          `/assignments/${extractId(assignment)}/submissions`,
        ).then((items) =>
          items.map((submission) =>
            mapAssignment(
              assignment,
              courses.get(assignment.courseId)?.title ?? assignment.courseId,
              submission,
            ),
          ),
        ),
      ),
    );

    return submissionGroups.flat();
  },

  async uploadMaterial(
    values: MaterialValues,
    file: File,
    options?: { onProgress?: (percent: number) => void },
  ) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", values.title);
    if (values.description) {
      formData.append("description", values.description);
    }
    if (values.lessonId) {
      formData.append("lessonId", values.lessonId);
    } else if (values.moduleId) {
      formData.append("moduleId", values.moduleId);
    }

    const payload = await apiUpload<RawMaterial>("/materials/upload", formData, {
      onProgress: options?.onProgress,
    });

    return mapMaterial(payload, "Yangi material", {
      courseId: values.courseId,
      lessonId: values.lessonId,
      moduleId: values.moduleId,
    });
  },

  async reorderMaterials(orderedIds: string[]) {
    return apiRequest<{ success: boolean }>("/materials/reorder", {
      method: "POST",
      body: JSON.stringify({
        items: orderedIds.map((materialId, index) => ({
          materialId,
          order: index + 1,
        })),
      }),
    });
  },

  async deleteMaterial(materialId: string) {
    return apiRequest<{ success: boolean }>(`/materials/${materialId}`, {
      method: "DELETE",
    });
  },

  async updateMaterial(
    materialId: string,
    payload: Pick<Material, "title" | "description">,
  ) {
    const updated = await apiRequest<RawMaterial>(`/materials/${materialId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: payload.title,
        description: payload.description,
      }),
    });

    return mapMaterial(updated, "Material");
  },

  async replaceMaterial(
    materialId: string,
    file: File,
    payload?: Partial<Pick<Material, "title" | "description">>,
    options?: { onProgress?: (percent: number) => void },
  ) {
    const formData = new FormData();
    formData.append("file", file);
    if (payload?.title) {
      formData.append("title", payload.title);
    }
    if (payload?.description) {
      formData.append("description", payload.description);
    }

    const updated = await apiUpload<RawMaterial>(`/materials/${materialId}/replace`, formData, {
      onProgress: options?.onProgress,
    });

    return mapMaterial(updated, "Material");
  },

  async getPackages() {
    return sharedService.getPackages();
  },

  async getPackage(packageId: string) {
    return sharedService.getPackage(packageId);
  },

  async generateAi(values: TeacherAiValues) {
    const promptType = {
      summary: "lesson_summary",
      quiz: "quiz",
      assignment: "assignment_draft",
      scenario: "scenario_draft",
    }[values.mode];

    const payload = await apiRequest<{
      chatId?: string;
      output: string;
    }>("/ai/generate", {
      signal: AbortSignal.timeout(250_000),
      method: "POST",
      body: JSON.stringify({
        type: promptType,
        title: values.title || undefined,
        sourceText: values.sourceText,
        additionalInstructions: values.additionalInstructions || undefined,
        language: "uz",
        difficultyLevel: values.difficultyLevel || undefined,
        questionCount: values.mode === "quiz" ? values.questionCount ?? 5 : undefined,
      }),
    });

    return parseTeacherAiOutput(values, payload.output, payload.chatId);
  },

  async getAnalytics() {
    const dashboard = await teacherService.getDashboard();

    return {
      engagement: dashboard.submissionStats,
      courseHealth: dashboard.materialUsage,
      lastUpdated: new Date().toLocaleDateString("uz-UZ"),
    };
  },

  async getScenarios() {
    const payload = await apiRequest<RawScenario[]>("/scenarios");
    return payload.map((item) => ({
      id: extractId(item),
      title: item.title,
      description: item.description,
      progressLabel: item.isPublished ? "Faol" : "Qoralama",
      finalSummary: "",
      steps: [],
    })) satisfies Scenario[];
  },
};

export const adminService = {
  async getDashboard() {
    const [payload, user] = await Promise.all([
      apiRequest<{
        totalUsers: number;
        teachersCount: number;
        studentsCount: number;
        groupsCount: number;
        coursesCount: number;
        lessonsCount: number;
        aiGeneratedLessonsCount: number;
      }>("/dashboard/admin"),
      getCurrentUserSafe(),
    ]);
    const teacherCount = payload.teachersCount ?? 0;
    const studentCount = payload.studentsCount ?? 0;
    const totalUsers = payload.totalUsers ?? teacherCount + studentCount;
    const adminCount = Math.max(0, totalUsers - teacherCount - studentCount);
    const lessonCount = payload.lessonsCount ?? 0;

    return {
      user,
      stats: [
        {
          label: "Jami foydalanuvchilar",
          value: `${totalUsers}`,
          change: "Platforma bo'ylab",
          tone: "primary",
        },
        {
          label: "O'qituvchilar",
          value: `${teacherCount}`,
          change: "Faol o'qituvchi hisoblari",
          tone: "success",
        },
        {
          label: "Talabalar",
          value: `${studentCount}`,
          change: "Faol talaba hisoblari",
          tone: "primary",
        },
        {
          label: "Guruhlar",
          value: `${payload.groupsCount}`,
          change: "Faol guruhlar",
          tone: "warning",
        },
        {
          label: "Darslar",
          value: `${lessonCount}`,
          change: `${payload.coursesCount} faol kurs ichida`,
          tone: "primary",
        },
        {
          label: "AI darslar",
          value: `${payload.aiGeneratedLessonsCount}`,
          change: "AI yordamida yaratilgan birliklar",
          tone: "warning",
        },
      ],
      totalUsers,
      teacherCount,
      studentCount,
      groupCount: payload.groupsCount,
      lessonCount,
      aiLessonCount: payload.aiGeneratedLessonsCount,
      usersByRole: [
        { label: "Talaba", value: studentCount },
        { label: "O'qituvchi", value: teacherCount },
        { label: "Admin", value: adminCount },
      ],
      platformActivity: [
        { label: "Kurslar", value: payload.coursesCount },
        { label: "Guruhlar", value: payload.groupsCount },
        { label: "Darslar", value: payload.lessonsCount },
      ],
      storageBreakdown: [],
    } satisfies AdminDashboardData;
  },

  async getUsers() {
    const payload = await apiRequest<{ items: RawUser[] }>("/users?page=1&limit=100");
    return (payload.items ?? [])
      .filter((user) => !(user.roles ?? []).includes("admin"))
      .map(mapUser);
  },

  async getTeachers() {
    const payload = await apiRequest<{ items: RawUser[] }>("/users?page=1&limit=100&role=teacher");
    return (payload.items ?? [])
      .filter((user) => (user.roles ?? []).includes("teacher") && !(user.roles ?? []).includes("admin"))
      .map(mapUser);
  },

  async createUser(values: AdminUserValues) {
    const payload = await apiRequest<{ user: RawUser; generatedPassword?: string }>("/users", {
      method: "POST",
      body: JSON.stringify({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
        roles: [values.role],
      }),
    });

    return {
      user: mapUser(payload.user),
      generatedPassword: payload.generatedPassword,
    };
  },

  async updateUserStatus(userId: string, isActive: boolean) {
    const payload = await apiRequest<RawUser>(`/users/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });

    return mapUser(payload);
  },

  async resetUserPassword(userId: string, password: string) {
    return apiRequest<{ success?: boolean; message?: string }>(`/users/${userId}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword: password }),
    });
  },

  async deleteUser(userId: string) {
    return apiRequest<{ success?: boolean }>(`/users/${userId}`, {
      method: "DELETE",
      body: JSON.stringify({}),
    });
  },

  async getRoles() {
    return rolePermissions;
  },

  async getCourses() {
    return sharedService.getCourses();
  },

  async createCourse(
    values: CourseValues & { teacherId?: string; assignedTeacherIds?: string[] },
  ) {
    const payload = await apiRequest<RawCourse>("/courses", {
      method: "POST",
      body: JSON.stringify({
        title: values.title,
        slug: slugify(values.title),
        description: values.description,
        tags: [values.category, values.level],
        difficultyLevel: values.level,
        estimatedDurationMinutes: parseDurationToMinutes(values.duration),
        locale: "uz",
        teacherId: values.teacherId || undefined,
        assignedTeacherIds: values.assignedTeacherIds?.length
          ? values.assignedTeacherIds
          : undefined,
      }),
    });

    return mapCourse(payload);
  },

  async updateCourse(
    courseId: string,
    values: CourseValues & { teacherId?: string; assignedTeacherIds?: string[] },
  ) {
    const payload = await apiRequest<RawCourse>(`/courses/${courseId}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: values.title,
        slug: slugify(values.title),
        description: values.description,
        tags: [values.category, values.level],
        difficultyLevel: values.level,
        estimatedDurationMinutes: parseDurationToMinutes(values.duration),
        teacherId: values.teacherId || undefined,
        assignedTeacherIds: values.assignedTeacherIds?.length
          ? values.assignedTeacherIds
          : undefined,
      }),
    });

    return mapCourse(payload);
  },

  async publishCourse(courseId: string) {
    return apiRequest<{ success?: boolean }>(`/courses/${courseId}/publish`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async archiveCourse(courseId: string) {
    return apiRequest<{ success?: boolean }>(`/courses/${courseId}/archive`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async getStorage() {
    const overview = await apiRequest<{
      totalUsers: number;
      groupsCount: number;
      coursesCount: number;
      lessonsCount: number;
      aiGeneratedLessonsCount: number;
    }>("/admin/overview");

    return [
      {
        id: "users",
        label: "Foydalanuvchilar",
        value: `${overview.totalUsers}`,
        usagePercent: Math.min(100, overview.totalUsers),
      },
      {
        id: "courses",
        label: "Kurslar",
        value: `${overview.coursesCount}`,
        usagePercent: Math.min(100, overview.coursesCount),
      },
      {
        id: "lessons",
        label: "Darslar",
        value: `${overview.lessonsCount}`,
        usagePercent: Math.min(100, overview.lessonsCount),
      },
    ] satisfies StorageRecord[];
  },

  async getAudit() {
    const payload = await apiRequest<{
      items: Array<{
        _id?: string;
        id?: string;
        actorId?: string;
        action: string;
        entity?: string;
        entityId?: string;
        createdAt?: string;
      }>;
    }>("/admin/audit-logs?limit=100");

    return (payload.items ?? []).map((item) => ({
      id: extractId(item),
      actor: item.actorId?.slice(-6) ?? "tizim",
      action: item.action,
      target: [item.entity, item.entityId].filter(Boolean).join(" / "),
      timestamp: item.createdAt ?? new Date().toISOString(),
      status: "Qayd etilgan",
    })) satisfies AuditEvent[];
  },

  async getNotifications() {
    return sharedService.getNotifications();
  },

  async getNotificationFeed() {
    return sharedService.getNotificationFeed();
  },

  async getAiSettings() {
    return apiRequest<{
      provider: string;
      activeProvider?: string;
      model: string;
      baseUrl: string;
      timeoutMs: number;
      configured: boolean;
    }>("/ai/settings");
  },

  async testAiPrompt(prompt: string) {
    const payload = await apiRequest<{
      text: string;
    }>("/ai/settings/test", {
      signal: AbortSignal.timeout(130_000),
      method: "POST",
      body: JSON.stringify({
        prompt,
      }),
    });

    return payload.text;
  },
};

export const publicService = {
  async getCourses() {
    const payload = await apiRequest<{ items: RawCourse[] }>("/courses/catalog?page=1&limit=100", {
      auth: false,
    });
    return (payload.items ?? []).map((course, index) => mapCourse(course, index));
  },

  async getCourse(slugOrId: string) {
    const payload = await apiRequest<RawCourseDetail>(`/courses/catalog/${slugOrId}`, {
      auth: false,
    });
    return mapCourseDetail(payload);
  },
};

export const labsService = {
  async getLabs() {
    const payload = await apiRequest<RawVirtualLab[]>("/labs");
    return payload.map(mapVirtualLab);
  },

  async getLab(slugOrId: string) {
    const payload = await apiRequest<RawVirtualLab>(`/labs/${slugOrId}`);
    return mapVirtualLab(payload);
  },

  async saveSubmission(
    slugOrId: string,
    values: {
      inputValues: Record<string, unknown>;
      calculatedValues: Record<string, unknown>;
      resultTable: unknown[];
      conclusion?: string;
    },
  ) {
    const payload = await apiRequest<RawLabSubmission>(`/labs/${slugOrId}/submissions`, {
      method: "POST",
      body: JSON.stringify({
        ...values,
        status: "in_progress",
      }),
    });

    return mapLabSubmission(payload);
  },

  async submitVirtualLab(
    slugOrId: string,
    values: {
      inputValues: Record<string, unknown>;
      calculatedValues: Record<string, unknown>;
      resultTable: unknown[];
      conclusion: string;
    },
  ) {
    const payload = await apiRequest<RawLabSubmission>(`/labs/${slugOrId}/submissions`, {
      method: "POST",
      body: JSON.stringify({
        ...values,
        status: "submitted",
      }),
    });

    return mapLabSubmission(payload);
  },

  async listMySubmissions() {
    const payload = await apiRequest<RawLabSubmission[]>("/labs/my/submissions");
    return payload.map(mapLabSubmission);
  },

  async listLabSubmissions(slugOrId: string) {
    const payload = await apiRequest<RawLabSubmission[]>(`/labs/${slugOrId}/submissions`);
    return payload.map(mapLabSubmission);
  },

  async reviewSubmission(
    id: string,
    values: { score?: number; teacherComment?: string; status?: string },
  ) {
    const payload = await apiRequest<RawLabSubmission>(`/labs/submissions/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify(values),
    });

    return mapLabSubmission(payload);
  },

  async linkTest(slugOrId: string, linkedTestId?: string) {
    const payload = await apiRequest<RawVirtualLab>(`/labs/${slugOrId}/link-test`, {
      method: "PATCH",
      body: JSON.stringify({ linkedTestId }),
    });

    return mapVirtualLab(payload);
  },

  async submit(values: {
    title: string;
    labType: string;
    courseId?: string;
    hypothesis?: string;
    notes?: string;
    file?: File | null;
  }) {
    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("labType", values.labType);
    if (values.courseId) formData.set("courseId", values.courseId);
    if (values.hypothesis) formData.set("hypothesis", values.hypothesis);
    if (values.notes) formData.set("notes", values.notes);
    if (values.file) formData.set("file", values.file);
    return apiUpload<Record<string, unknown>>("/labs/reports", formData);
  },

  async listMine() {
    return apiRequest<Array<Record<string, unknown>>>("/labs/my");
  },

  async listSubmissions() {
    return apiRequest<Array<Record<string, unknown>>>("/labs/submissions");
  },

  async review(id: string, values: { score?: number; teacherFeedback?: string; status?: string }) {
    return apiRequest<Record<string, unknown>>(`/labs/reports/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify(values),
    });
  },
};

export const portfolioService = {
  async upload(values: {
    title: string;
    itemType: string;
    courseId?: string;
    description?: string;
    tags?: string;
    file?: File | null;
  }) {
    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("itemType", values.itemType);
    if (values.courseId) formData.set("courseId", values.courseId);
    if (values.description) formData.set("description", values.description);
    if (values.tags) formData.set("tags", values.tags);
    if (values.file) formData.set("file", values.file);
    return apiUpload<Record<string, unknown>>("/portfolio/items", formData);
  },

  async listMine() {
    return apiRequest<Array<Record<string, unknown>>>("/portfolio/my");
  },

  async listAll() {
    return apiRequest<Array<Record<string, unknown>>>("/portfolio/items");
  },

  async exportPlaceholder() {
    return apiRequest<{ exportReady: boolean; message: string }>("/portfolio/export");
  },
};

export const monitoringService = {
  async getProfile() {
    return apiRequest<{
      riskScore: number;
      weakTopics: string[];
      heatmap: Record<string, number>;
      summary?: string;
    }>("/monitoring/me/profile");
  },

  async getRiskScore() {
    return apiRequest<{ riskScore: number; level: "low" | "medium" | "high" }>(
      "/monitoring/me/risk-score",
    );
  },

  async getRecommendations() {
    return apiRequest<
      Array<{
        _id?: string;
        id?: string;
        title: string;
        description: string;
        topic?: string;
      }>
    >("/monitoring/me/recommendations");
  },
};

export const roleDashboardService = {
  async getReportsDashboard() {
    return apiRequest<Record<string, unknown>>("/dashboard/reports");
  },

  async getAnalytics() {
    return apiRequest<Record<string, unknown>>("/analytics");
  },
};

export interface PlatformTopic {
  number: number;
  title: string;
  description: string;
  steamActivity?: string;
  virtualLab?: string;
  inclusiveNotes?: string;
}

export interface PlatformVirtualLab {
  id: string;
  title: string;
  purpose: string;
  tools: string[];
  adjustableParameters: string[];
  instruction: string[];
  safetyNote: string;
  inclusiveOptions: string[];
}

export const platformService = {
  async getPhysicsTopics() {
    return apiRequest<PlatformTopic[]>("/platform/physics-topics", { auth: false });
  },

  async getVirtualLabs() {
    return apiRequest<PlatformVirtualLab[]>("/platform/virtual-labs", { auth: false });
  },

  async getInclusiveAdaptations() {
    return apiRequest<
      Array<{
        need: string;
        title: string;
        controls: string[];
      }>
    >("/platform/inclusive-adaptations", { auth: false });
  },

  async getKnowledgeBase() {
    return apiRequest<
      Array<{
        category: string;
        items: string[];
      }>
    >("/platform/knowledge-base", { auth: false });
  },

  async getReports() {
    return apiRequest<Record<string, unknown>>("/platform/reports", { auth: false });
  },
};
