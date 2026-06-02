import type { Metadata } from "next";

import { AdminDashboard } from "@/features/dashboard/admin-dashboard";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Administrator paneli",
  description: "Administrator uchun foydalanuvchilar, AI sozlamalari va tizim nazorati paneli.",
  path: "/admin/dashboard",
});

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
