import type { Metadata } from "next";

import { LandingPage } from "@/features/platform/landing-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "InkluSteam.uz",
  description:
    "Fizika modullari, virtual laboratoriyalar, AI yordamchi, personal xarita, qisqa monitoring, portfolio va hisobotlarni birlashtirgan adaptiv raqamli muhit.",
  path: "/",
});

export default function HomePage() {
  return <LandingPage />;
}
