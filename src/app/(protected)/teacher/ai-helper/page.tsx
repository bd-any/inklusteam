import type { Metadata } from "next";

import { TeacherAiHelper } from "@/features/ai/teacher-ai-helper";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "AI yordamchi",
  description: "O'qituvchilar uchun xulosa, test va ssenariy yaratish sahifasi.",
  path: "/teacher/ai-helper",
});

export default function TeacherAiHelperPage() {
  return <TeacherAiHelper />;
}
