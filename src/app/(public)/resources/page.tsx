import type { Metadata } from "next";

import { ResourcesPage } from "@/features/astro/static-public-pages";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Resurslar",
  description: "Astronomiya o'quv resurslari va laboratoriya shablonlari.",
  path: "/resources",
});

export default function ResourcesRoute() {
  return <ResourcesPage />;
}
