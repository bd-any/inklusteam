import type { Metadata } from "next";

export const siteConfig = {
  name: "InkluSteam.uz",
  shortName: "InkluSteam",
  description:
    "InkluSteam.uz fizika ta'limi, virtual laboratoriyalar, AI yordamchi, inklyuziv moslashtirish, monitoring, portfolio va hisobotlar uchun raqamli STEAM platformasi.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://inklusteam.uz",
  locale: "uz_UZ",
  keywords: [
    "inklusteam",
    "inklusteam.uz",
    "fizika modullari",
    "ta'lim platformasi",
    "virtual laboratoriya",
    "inkluziv ta'lim",
    "AI yordamchi",
  ],
} as const;

export function buildPageMetadata({
  title,
  description,
  path = "",
  keywords = [],
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
}): Metadata {
  const canonical = new URL(path || "/", siteConfig.url).toString();

  return {
    title,
    description,
    keywords: [...siteConfig.keywords, ...keywords],
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: canonical,
      siteName: siteConfig.name,
      title,
      description,
      images: [
        {
          url: new URL("/opengraph-image", siteConfig.url).toString(),
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} ko'rinishi`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [new URL("/twitter-image", siteConfig.url).toString()],
    },
  };
}
