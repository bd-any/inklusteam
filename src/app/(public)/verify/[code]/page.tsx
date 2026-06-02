import type { Metadata } from "next";

import { VerifyCertificatePage } from "@/features/astro/verify-certificate-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Sertifikatni tekshirish",
  description: "InkluSteam.uz sertifikat kodini tekshirish.",
  path: "/verify",
});

export default async function VerifyRoute({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <VerifyCertificatePage code={code} />;
}
