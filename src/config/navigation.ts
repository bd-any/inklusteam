import {
  Accessibility,
  Activity,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  ClipboardCheck,
  Database,
  FileText,
  FolderKanban,
  Home,
  Layers3,
  Map,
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
  methodist: "/methodologist/dashboard",
  expert: "/expert/dashboard",
  moderator: "/moderator/dashboard",
  admin: "/admin/dashboard",
};

export const publicLinks = [
  { title: "Modullar", href: "/courses" },
  { title: "Virtual laboratoriya", href: "/virtual-lab" },
  { title: "Inklyuziv yondashuv", href: "/resources" },
  { title: "Kirish", href: "/login" },
];

export const studentNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/student/dashboard", icon: Home },
  { title: "Modullar", href: "/student/courses", icon: BookOpen },
  { title: "Virtual laboratoriya", href: "/student/virtual-lab", icon: Microscope },
  { title: "Topshiriqlar", href: "/student/assignments", icon: ClipboardCheck },
  { title: "Mikro-quizlar", href: "/student/tests", icon: Activity },
  { title: "Personal xarita", href: "/student/personal-map", icon: Map },
  { title: "Monitoring", href: "/student/statistics", icon: Radar },
  { title: "Portfolio", href: "/student/portfolio", icon: FolderKanban },
  { title: "AI yordamchi", href: "/student/ai", icon: Bot },
  { title: "Xabarlar", href: "/student/chat", icon: MessageSquare },
  { title: "Sozlamalar", href: "/student/profile", icon: Settings },
];

export const teacherNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/teacher/dashboard", icon: Home },
  { title: "Modullar", href: "/teacher/courses", icon: FolderKanban },
  { title: "Fizika mavzulari", href: "/teacher/topics", icon: Layers3 },
  { title: "Virtual lablar", href: "/teacher/labs", icon: Microscope },
  { title: "Topshiriqlar", href: "/teacher/assignments", icon: ClipboardCheck },
  { title: "Mikro-quizlar", href: "/teacher/tests", icon: Activity },
  { title: "Portfolio", href: "/teacher/portfolio", icon: FileText },
  { title: "AI generator", href: "/teacher/ai-helper", icon: Bot },
  { title: "Guruhlar", href: "/teacher/groups", icon: Users },
  { title: "Monitoring", href: "/teacher/statistics", icon: Radar },
  { title: "Xabarlar", href: "/teacher/chat", icon: MessageSquare },
];

export const adminNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/admin/dashboard", icon: Home },
  { title: "Foydalanuvchilar", href: "/admin/users", icon: Users },
  { title: "Modullar", href: "/admin/courses", icon: BookOpen },
  { title: "AI nazorati", href: "/admin/ai-settings", icon: Bot },
  { title: "Moderatsiya", href: "/admin/moderation", icon: ShieldCheck },
  { title: "Audit", href: "/admin/audit", icon: Database },
  { title: "Sozlamalar", href: "/admin/settings", icon: Settings },
];

export const moderatorNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/moderator/dashboard", icon: Home },
  { title: "AI navbati", href: "/moderator/queue", icon: ShieldCheck },
  { title: "Kontent tekshiruvi", href: "/moderator/complaints", icon: MessageSquare },
  { title: "Xavfsizlik filtrlari", href: "/moderator/restrictions", icon: Users },
];

export const expertNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/expert/dashboard", icon: Home },
  { title: "Kontent auditi", href: "/expert/audit", icon: ShieldCheck },
  { title: "Rubrikalar", href: "/expert/rubrics", icon: ClipboardCheck },
  { title: "AI tavsiyalar", href: "/expert/templates", icon: Bot },
  { title: "Hisobotlar", href: "/expert/pilot", icon: BarChart3 },
];

export const methodologistNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/methodologist/dashboard", icon: Home },
  { title: "Learner profillar", href: "/methodologist/profiles", icon: Accessibility },
  { title: "Moslashtirish", href: "/methodologist/adaptations", icon: BookMarked },
  { title: "Personal xaritalar", href: "/methodologist/personal-maps", icon: Map },
  { title: "Xavfsizlik", href: "/methodologist/safety", icon: ShieldCheck },
];
