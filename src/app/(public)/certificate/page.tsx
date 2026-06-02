import type { Metadata } from "next";

import { CertificatePage } from "@/features/astro/certificate-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Sertifikat",
  description: "Kurs yakuni sertifikati, PDF hujjat va QR tekshiruv.",
  path: "/certificate",
});

export default function CertificateRoute() {
  return <CertificatePage />;
}
