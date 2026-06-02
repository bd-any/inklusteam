import type { Metadata } from "next";

import { VirtualLabPage } from "@/features/astro/virtual-lab-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "VirtualLab",
  description: "Kepler qonunlari, Oy fazalari, tutilishlar, yulduz kattaligi va tranzit egri chizig'i laboratoriyalari.",
  path: "/virtual-lab",
});

export default function VirtualLabRoute() {
  return <VirtualLabPage />;
}
