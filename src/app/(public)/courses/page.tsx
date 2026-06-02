import type { Metadata } from "next";

import { PublicCoursesPage } from "@/features/astro/public-courses-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Kurslar",
  description: "InkluSteam.uz astronomiya kurslari katalogi.",
  path: "/courses",
});

export default function CoursesPage() {
  return <PublicCoursesPage />;
}
