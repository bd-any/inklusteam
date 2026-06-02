import type { Metadata } from "next";

import { KnowledgeBasePage } from "@/features/platform/knowledge-base-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Resurslar",
  description: "Fizika materiallari, inkluziv metodika, rubrikalar, xavfsizlik va AI prompt shablonlari.",
  path: "/resources",
});

export default function ResourcesRoute() {
  return <KnowledgeBasePage />;
}
