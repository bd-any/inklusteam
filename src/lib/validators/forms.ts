import { z } from "zod";

export const roleSchema = z.enum(["student", "teacher", "admin"]);

export const loginSchema = z.object({
  email: z.string().email("Email manzili noto'g'ri"),
  password: z.string().min(8, "Parol kamida 8 ta belgidan iborat bo'lsin"),
  role: roleSchema.optional(),
});

export const registerSchema = z
  .object({
    firstName: z.string().min(2, "Ism kiriting"),
    lastName: z.string().min(2, "Familiya kiriting"),
    email: z.string().email("Email manzili noto'g'ri"),
    password: z.string().min(8, "Parol kamida 8 ta belgidan iborat bo'lsin"),
    confirmPassword: z.string().min(8),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Parollar mos emas",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Email manzili noto'g'ri"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(6, "Token talab qilinadi"),
    password: z.string().min(8, "Parol kamida 8 ta belgidan iborat bo'lsin"),
    confirmPassword: z.string().min(8),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Parollar mos emas",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  firstName: z.string().min(2, "Ism kiriting"),
  lastName: z.string().min(2, "Familiya kiriting"),
  phone: z.string().min(7, "Telefon raqami talab qilinadi").optional().or(z.literal("")),
});

export const courseSchema = z.object({
  title: z.string().min(4, "Kurs nomi qisqa"),
  category: z.string().min(2, "Kategoriya tanlang"),
  level: z.string().min(2, "Darajani belgilang"),
  duration: z.string().min(2, "Davomiylikni kiriting"),
  description: z.string().min(30, "Kurs tavsifi yetarli emas"),
});

export const materialSchema = z.object({
  title: z.string().min(3, "Material nomi kiriting"),
  description: z.string(),
  type: z.enum([
    "pdf",
    "doc",
    "image",
    "video",
    "audio",
    "archive",
    "h5p",
    "scorm",
  ]),
  courseId: z.string().min(1, "Kursni tanlang"),
  lessonId: z.string(),
  moduleId: z.string(),
});

export const assignmentSchema = z.object({
  title: z.string().min(3, "Topshiriq nomi kiriting"),
  courseId: z.string().min(1, "Kursni tanlang"),
  dueDate: z.string().min(1, "Muddatni belgilang"),
  description: z.string().min(20, "Izoh kiriting"),
});

export const assignmentSubmissionSchema = z.object({
  textContent: z.string().min(20, "Kamida 20 belgilik javob kiriting"),
});

export const noteSchema = z.object({
  title: z.string().min(3, "Sarlavha kiriting"),
  body: z.string().min(10, "Izoh yetarli emas"),
  courseId: z.string(),
  lessonId: z.string(),
});

export const teacherAiSchema = z.object({
  mode: z.enum(["summary", "quiz", "assignment", "scenario"]),
  title: z.string(),
  sourceText: z.string().min(20, "Matn yoki kontekst kiriting"),
  additionalInstructions: z.string(),
  difficultyLevel: z.string(),
  questionCount: z.coerce.number().int().min(1).max(20).optional(),
});

export const aiCourseBuilderSchema = z.object({
  courseTitle: z.string().min(4, "Kurs nomini kiriting"),
  subject: z.string().optional(),
  lessonCount: z.number().int().min(1, "Kamida 1 ta dars bo'lsin").max(20),
  topics: z.string().optional(),
  difficultyLevel: z.string().min(2, "Murakkablikni tanlang"),
  includeTest: z.boolean(),
  questionCount: z.number().int().min(1).max(20),
});

export const moduleCreateSchema = z.object({
  title: z.string().min(3, "Mavzu nomini kiriting"),
  description: z.string().optional(),
});

export const lessonCreateSchema = z.object({
  title: z.string().min(3, "Dars nomini kiriting"),
  description: z.string().optional(),
  content: z.string().min(20, "Kontentni kiriting"),
  homework: z.string().optional(),
});

export const adminUserSchema = z.object({
  firstName: z.string().min(2, "Ism kiriting"),
  lastName: z.string().min(2, "Familiya kiriting"),
  email: z.string().email("Email manzili noto'g'ri"),
  role: z.enum(["student", "teacher", "methodist", "expert", "moderator", "researcher"]),
  password: z.string().min(8, "Parol kamida 8 ta belgidan iborat bo'lsin"),
  phone: z.string().optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8, "Joriy parolni kiriting"),
    newPassword: z.string().min(8, "Yangi parol kamida 8 ta belgidan iborat bo'lsin"),
    confirmPassword: z.string().min(8, "Parol tasdig'ini kiriting"),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Parollar mos emas",
    path: ["confirmPassword"],
  });

export const topicEditorSchema = z.object({
  title: z.string().min(3, "Mavzu sarlavhasini kiriting"),
  summary: z.string().min(10, "Qisqacha mazmun kiriting"),
  content: z.string().min(20, "Kontent kiriting"),
  homework: z.string().optional(),
});

export const testQuestionSchema = z.object({
  prompt: z.string().min(5, "Savol matnini kiriting"),
  optionA: z.string().min(1, "A variantini kiriting"),
  optionB: z.string().min(1, "B variantini kiriting"),
  optionC: z.string().min(1, "C variantini kiriting"),
  optionD: z.string().min(1, "D variantini kiriting"),
  correctOption: z.enum(["A", "B", "C", "D"]),
  explanation: z.string().optional(),
});

export const testBuilderSchema = z.object({
  courseId: z.string().min(1, "Kursni tanlang"),
  moduleId: z.string().optional(),
  title: z.string().min(3, "Test nomini kiriting"),
  description: z.string().optional(),
  durationMinutes: z.number().int().min(1).max(240),
  attemptsLimit: z.number().int().min(1).max(10),
  showCorrectAnswers: z.boolean(),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  isPublished: z.boolean(),
  questions: z.array(testQuestionSchema).min(1, "Kamida bitta savol kiriting"),
});

export const groupSchema = z.object({
  name: z.string().min(3, "Guruh nomini kiriting"),
  description: z.string().optional(),
  studentIds: z.array(z.string()),
  courseIds: z.array(z.string()),
  isActive: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type CourseValues = z.infer<typeof courseSchema>;
export type MaterialValues = z.infer<typeof materialSchema>;
export type AssignmentValues = z.infer<typeof assignmentSchema>;
export type AssignmentSubmissionValues = z.infer<
  typeof assignmentSubmissionSchema
>;
export type NoteValues = z.infer<typeof noteSchema>;
export type TeacherAiValues = z.infer<typeof teacherAiSchema>;
export type AiCourseBuilderValues = z.infer<typeof aiCourseBuilderSchema>;
export type AdminUserValues = z.infer<typeof adminUserSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type TopicEditorValues = z.infer<typeof topicEditorSchema>;
export type TestQuestionValues = z.infer<typeof testQuestionSchema>;
export type TestBuilderValues = z.infer<typeof testBuilderSchema>;
export type GroupValues = z.infer<typeof groupSchema>;
export type ModuleCreateValues = z.infer<typeof moduleCreateSchema>;
export type LessonCreateValues = z.infer<typeof lessonCreateSchema>;
