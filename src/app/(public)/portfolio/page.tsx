import type { Metadata } from "next";

import { PortfolioPage } from "@/features/astro/portfolio-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Portfolio",
  description: "Talaba laboratoriya hisobotlari, taqdimotlar, posterlar va mini-loyihalar portfolioci.",
  path: "/portfolio",
});

export default function PortfolioRoute() {
  return <PortfolioPage />;
}
