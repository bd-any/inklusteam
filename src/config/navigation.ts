import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  ClipboardCheck,
  Database,
  FileText,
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
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  admin: "/admin/dashboard",
};

export const publicLinks = [
  { title: "Fizika modullari", href: "/courses" },
];

export const studentNavigation: NavigationItem[] = [
  { title: "Bosh sahifa", href: "/student/dashboard", icon: Home },
  { title: "Modullar", href: "/student/courses", icon: BookOpen },
  { title: "Virtual laboratoriya", href: "/student/labs", icon: Microscope },
  { title: "Topshiriqlar", href: "/student/assignments", icon: ClipboardCheck },
  { title: "Mikro-quizlar", href: "/student/tests", icon: Activity },
  { title: "Kompetensiya xaritasi", href: "/student/personal-map", icon: BarChart3 },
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
  { title: "Hisobotlar", href: "/admin/reports", icon: BarChart3 },
  { title: "AI sozlamalari", href: "/admin/ai-settings", icon: Bot },
  { title: "Moderatsiya", href: "/admin/moderation", icon: ShieldCheck },
  { title: "Audit", href: "/admin/audit", icon: Database },
  { title: "Sozlamalar", href: "/admin/settings", icon: Settings },
];
