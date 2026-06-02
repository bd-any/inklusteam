# InkluSteam.uz Frontend

Next.js frontend for the InkluSteam.uz digital education platform.

## Scope

- Public landing page and course/module catalog
- Authenticated dashboards for only three active roles: admin, teacher, student
- Admin-owned users, courses, reports, AI settings, moderation, audit, notifications and chat surfaces
- Teacher course, group, lesson, assignment, test, material and AI helper workflows
- Student course, lesson, assignment, test, portfolio, chat and AI helper workflows
- Uzbek UI labels with responsive light/dark layouts

## Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/courses` | Public module catalog |
| `/courses/[courseId]` | Public module detail |
| `/login` | User login |
| `/student/dashboard` | Student dashboard |
| `/teacher/dashboard` | Teacher dashboard |
| `/admin/dashboard` | Administrator dashboard |
| `/admin/reports` | Administrator reports |
| `/admin/ai-settings` | Administrator AI settings |
| `/admin/moderation` | Administrator moderation |

## Commands

```bash
npm install
npm run dev
npm run build
```

The default dev port is `7348`.
