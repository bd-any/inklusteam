import type { Metadata } from "next";

import { LandingPage } from "@/features/platform/landing-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "InkluSteam.uz",
  description:
    "Fizika mavzularini virtual laboratoriya, moslashtirilgan topshiriq, personal xarita, monitoring va AI-yordamchi orqali o‘rganish hamda loyihalash uchun raqamli platforma.",
  path: "/",
});

export default function HomePage() {
  return <LandingPage />;
}
