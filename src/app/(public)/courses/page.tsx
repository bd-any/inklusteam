import type { Metadata } from "next";

import { PublicCoursesPage } from "@/features/platform/public-courses-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Kurslar",
  description: "InkluSteam.uz fizika modullari va virtual laboratoriya katalogi.",
  path: "/courses",
});

export default function CoursesPage() {
  return <PublicCoursesPage />;
}
