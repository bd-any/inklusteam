import type { Metadata } from "next";

import { StudentDashboard } from "@/features/dashboard/student-dashboard";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Talaba paneli",
  description: "Talaba uchun darslar, testlar, o'zlashtirish va yordamchi suhbat paneli.",
  path: "/student/dashboard",
});

export default function StudentDashboardPage() {
  return <StudentDashboard />;
}
