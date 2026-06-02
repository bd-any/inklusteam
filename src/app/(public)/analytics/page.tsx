import type { Metadata } from "next";

import { PublicAnalyticsPage } from "@/features/astro/static-public-pages";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Tahlillar",
  description: "Astronomiya ta'limining yig'ma tahlillari.",
  path: "/analytics",
});

export default function AnalyticsRoute() {
  return <PublicAnalyticsPage />;
}
