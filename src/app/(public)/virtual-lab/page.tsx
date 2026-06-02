import type { Metadata } from "next";

import { VirtualLabPage } from "@/features/platform/virtual-lab-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Virtual laboratoriya",
  description: "Om qonuni, linza optik kuchi, quyosh batareyasi va radiatsiya dozasi virtual fizika laboratoriyalari.",
  path: "/virtual-lab",
});

export default function VirtualLabRoute() {
  return <VirtualLabPage />;
}
