import type { Metadata } from "next";

import { TeacherDashboard } from "@/features/dashboard/teacher-dashboard";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "O'qituvchi paneli",
  description: "O'qituvchi uchun darslar, mavzular, testlar va guruhlar bo'yicha boshqaruv paneli.",
  path: "/teacher/dashboard",
});

export default function TeacherDashboardPage() {
  return <TeacherDashboard />;
}
