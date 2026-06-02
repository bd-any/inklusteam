# InkluSteam.uz Frontend

Next.js frontend for the InkluSteam.uz inclusive STEAM physics learning platform.

## Scope

- Public landing page for the new InkluSteam.uz identity
- Public physics module catalog and virtual laboratory demo
- Role-based dashboards for administrator, teacher, student, inclusive methodologist, expert and AI moderator
- Uzbek UI labels and responsive layouts
- Frontend API client compatible with the existing backend `.env` proxy flow

## Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/courses` | Public physics module catalog |
| `/courses/[courseId]` | Public module detail |
| `/virtual-lab` | Public virtual physics laboratory demo |
| `/resources` | Knowledge base and inclusive methodology overview |
| `/login` | User login |
| `/student/dashboard` | Student/future teacher dashboard |
| `/teacher/dashboard` | Teacher/tutor dashboard |
| `/methodologist/dashboard` | Inclusive methodologist/defectologist dashboard |
| `/expert/dashboard` | Expert/scientific supervisor dashboard |
| `/moderator/dashboard` | AI administrator/moderator dashboard |
| `/admin/dashboard` | Administrator dashboard |

## Commands

```bash
npm install
npm run dev
npm run build
```

The default dev port is `7348`.
