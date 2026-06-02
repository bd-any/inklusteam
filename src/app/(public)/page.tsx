import type { Metadata } from "next";

import { LandingPage } from "@/features/astro/landing-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "InkluSteam.uz",
  description:
    "Onlayn astronomiya kurslari, VirtualLab, diagnostika, portfolio va sertifikatlar platformasi.",
  path: "/",
});

export default function HomePage() {
  return <LandingPage />;
}
