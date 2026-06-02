import type { Metadata } from "next";

import { StudentAiChat } from "@/features/ai/student-ai-chat";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "AI yordamchi",
  description: "Talabalar uchun joriy AI agent yordamchi chat oynasi.",
  path: "/student/ai",
});

export default function StudentAiPage() {
  return (
    <StudentAiChat
      eyebrow="AI agent"
      title="AI yordamchi"
      description="Darslar, uy vazifalari va natijalar bo'yicha tezkor yordam oling."
    />
  );
}
