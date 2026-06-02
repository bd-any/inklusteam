import {
  BarChart3,
  BookOpen,
  Bot,
  ClipboardCheck,
  Database,
  FileCheck2,
  FolderKanban,
  Home,
  Layers3,
  MessageSquare,
  Microscope,
  Radar,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

import type { NavigationItem, Role } from "@/types";

export const dashboardHomeByRole: Record<Role, string> = {
  guest: "/",
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  methodist: "/expert/dashboard",
  expert: "/expert/dashboard",
  moderator: "/moderator/dashboard",
  admin: "/admin/dashboard",
  researcher: "/researcher/dashboard",
};

export const publicLinks = [
  { title: "Kurslar", href: "/courses" },
  { title: "VirtualLab", href: "/virtual-lab" },
  { title: "Diagnostika", href: "/diagnostics" },
  { title: "Portfolio", href: "/portfolio" },
  { title: "Resurslar", href: "/resources" },
];

export const studentNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/student/dashboard", icon: Home },
  { title: "Kurslar", href: "/student/courses", icon: BookOpen },
  { title: "VirtualLab", href: "/virtual-lab", icon: Microscope },
  { title: "Diagnostika", href: "/student/tests", icon: ClipboardCheck },
  { title: "Portfolio", href: "/portfolio", icon: FolderKanban },
  { title: "Sertifikatlar", href: "/certificate", icon: FileCheck2 },
  { title: "AI yordamchi", href: "/student/ai", icon: Bot },
  { title: "Statistika", href: "/student/statistics", icon: Radar },
  { title: "Xabarlar", href: "/student/chat", icon: MessageSquare },
  { title: "Sozlamalar", href: "/student/profile", icon: Settings },
];

export const teacherNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/teacher/dashboard", icon: Home },
  { title: "Kurslar", href: "/teacher/courses", icon: FolderKanban },
  { title: "Modullar", href: "/teacher/topics", icon: Layers3 },
  { title: "Quizlar", href: "/teacher/tests", icon: ClipboardCheck },
  { title: "Lab topshiriqlar", href: "/teacher/labs", icon: Microscope },
  { title: "Portfolio", href: "/teacher/portfolio", icon: FileCheck2 },
  { title: "Guruhlar", href: "/teacher/groups", icon: Users },
  { title: "Statistika", href: "/teacher/statistics", icon: Radar },
  { title: "Xabarlar", href: "/teacher/chat", icon: MessageSquare },
];

export const adminNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/admin/dashboard", icon: Home },
  { title: "Foydalanuvchilar", href: "/admin/users", icon: Users },
  { title: "Kurslar", href: "/admin/courses", icon: BookOpen },
  { title: "Moderatsiya", href: "/admin/moderation", icon: ShieldCheck },
  { title: "Integratsiyalar", href: "/admin/ai-settings", icon: Database },
  { title: "Xabarlar", href: "/admin/chat", icon: MessageSquare },
  { title: "Sozlamalar", href: "/admin/settings", icon: Settings },
];

export const moderatorNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/moderator/dashboard", icon: Home },
  { title: "Navbat", href: "/moderator/queue", icon: ShieldCheck },
  { title: "Shikoyatlar", href: "/moderator/complaints", icon: MessageSquare },
  { title: "Cheklovlar", href: "/moderator/restrictions", icon: Users },
];

export const expertNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/expert/dashboard", icon: Home },
  { title: "Sifat auditi", href: "/expert/audit", icon: ShieldCheck },
  { title: "Rubrikalar", href: "/expert/rubrics", icon: ClipboardCheck },
  { title: "Shablonlar", href: "/expert/templates", icon: Layers3 },
  { title: "Pilot tahlil", href: "/expert/pilot", icon: BarChart3 },
];

export const researcherNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/researcher/dashboard", icon: Home },
  { title: "Yig'ma tahlillar", href: "/researcher/analytics", icon: BarChart3 },
  { title: "Eksport", href: "/researcher/exports", icon: Database },
  { title: "A/B statistika", href: "/researcher/experiments", icon: Radar },
];
