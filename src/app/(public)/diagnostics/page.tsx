import type { Metadata } from "next";

import { DiagnosticsPage } from "@/features/astro/diagnostics-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Diagnostika",
  description: "Astronomiya bo'yicha kirish testi, zaif mavzular va bilim profili.",
  path: "/diagnostics",
});

export default function DiagnosticsRoute() {
  return <DiagnosticsPage />;
}
