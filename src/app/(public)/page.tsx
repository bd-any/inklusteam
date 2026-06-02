import type { Metadata } from "next";

import { LandingPage } from "@/features/platform/landing-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "InkluSteam.uz",
  description:
    "Inklyuziv STEAM fizika modullari, virtual laboratoriya, AI yordamchi, monitoring, portfolio va hisobotlar platformasi.",
  path: "/",
});

export default function HomePage() {
  return <LandingPage />;
}
