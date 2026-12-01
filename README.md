# InkluSteam.uz frontend

## 1. Loyiha haqida

`inklusteam-front` - InkluSteam.uz platformasining frontend qismi. U Next.js App Router orqali ommaviy sahifalar, autentifikatsiya, talaba, o'qituvchi va admin panellari, fizika modullari, virtual laboratoriyalar, testlar, topshiriqlar, monitoring, portfolio, xabarlar va AI yordamchi interfeyslarini ko'rsatadi.

Platforma adaptiv inclusive STEAM raqamli o'quv muhiti sifatida qurilgan. Frontend backend API bilan ishlaydi, sessiyani browser `localStorage`ida saqlaydi, rolni cookie orqali tekshiradi va foydalanuvchini roliga mos dashboardga yo'naltiradi.

Kodda faol dashboard rollari:

- `student`
- `teacher`
- `admin`

`methodologist`, `expert` va alohida `ai moderator` route group yoki role type frontendda topilmadi.

## 2. Texnologiyalar

Loyihada haqiqatda ishlatilayotgan asosiy texnologiyalar:

- Next.js `15.5.2`
- React `19.1.1`
- TypeScript
- Tailwind CSS `4`
- TanStack React Query
- React Hook Form
- Zod
- Radix UI Select
- Lucide React
- Recharts
- next-themes
- Sonner
- date-fns
- react-markdown
- npm

## 3. Papkalar tuzilmasi

```txt
inklusteam-front/
├── public/                         # Statik fayllar: hero rasmlar va service worker
│   ├── img.webp
│   ├── inklusteam-hero.png
│   ├── landing-hero.svg
│   └── sw.js
├── src/
│   ├── app/                        # Next.js App Router route, layout, metadata va API proxy
│   │   ├── (public)/               # Ommaviy sahifalar
│   │   ├── (protected)/            # Rolga bog'langan sahifalar
│   │   │   ├── student/            # Talaba paneli route'lari
│   │   │   ├── teacher/            # O'qituvchi paneli route'lari
│   │   │   └── admin/              # Admin paneli route'lari
│   │   ├── api/proxy/[...path]/    # Backend API proxy route'i
│   │   ├── login/                  # Login sahifasi
│   │   ├── register/               # Ro'yxatdan o'tish sahifalari
│   │   ├── forgot-password/        # Parolni tiklash so'rovi
│   │   ├── reset-password/         # Parolni yangilash
│   │   ├── globals.css             # Global Tailwind CSS va tokenlar
│   │   └── layout.tsx              # Root layout va providerlar
│   ├── components/
│   │   ├── charts/                 # Recharts asosidagi grafik komponentlar
│   │   ├── layout/                 # PublicShell, RoleShell, sidebar, topbar, theme toggle
│   │   ├── shared/                 # PageHeader, EmptyState, LoadingGrid, StatCard va umumiy UI
│   │   └── ui/                     # Button, Card, Input, Select, Badge va boshqa baza komponentlar
│   ├── config/
│   │   └── navigation.ts           # Rol bo'yicha sidebar linklari va dashboard home mapping
│   ├── features/
│   │   ├── admin/                  # Admin dashboard modullari: users, courses, storage, audit, AI settings
│   │   ├── ai/                     # Student AI chat va teacher AI helper
│   │   ├── assignments/            # Talaba topshiriqlar ro'yxati va detail
│   │   ├── auth/                   # Login, register, reset password form'lari
│   │   ├── courses/                # Kurs detail, lesson view, microlearning player
│   │   ├── dashboard/              # Student, teacher, admin dashboard komponentlari
│   │   ├── labs/                   # Virtual lab ro'yxati, detail, workspace, hisoblash va review
│   │   ├── materials/              # Materiallar kutubxonasi, upload va boshqaruv
│   │   ├── notebook/               # Talaba notebook board
│   │   ├── packages/               # H5P/SCORM/generic paket boshqaruvi va viewer
│   │   ├── platform/               # Landing, ommaviy kurslar, knowledge base, public lab sahifasi
│   │   ├── profile/                # Profil sozlamalari va bildirishnomalar
│   │   ├── simulator/              # Scenario builder va runner
│   │   ├── student/                # Student lessons va statistics
│   │   ├── support-chat/           # Chat workspace
│   │   ├── teacher/                # Kurs, guruh, topic, assignment, statistics va review modullari
│   │   └── tests/                  # Student/teacher test komponentlari va AI test modal
│   ├── lib/
│   │   ├── api/                    # HTTP client, session storage, service layer
│   │   ├── providers/              # Auth, Query, Theme, Telegram WebApp providerlari
│   │   ├── telegram/               # Telegram WebApp helperlari
│   │   ├── validators/             # Form schema va typelar
│   │   ├── metadata.ts             # SEO metadata konfiguratsiyasi
│   │   └── utils.ts                # Umumiy yordamchi funksiyalar
│   ├── middleware.ts               # Role prefix bo'yicha redirect middleware
│   └── types/
│       └── index.ts                # Umumiy TypeScript typelar
├── .env.example                    # Safe environment namuna fayli
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
└── tsconfig.json
```

Eslatma: `src/features/astro/` papkasi mavjud, lekin ichida fayl topilmadi.

## 4. Route va sahifalar

### Public pages

| Route | Vazifasi |
| --- | --- |
| `/` | Landing page. `src/app/(public)/page.tsx`, `LandingPage`. |
| `/courses` | Ommaviy fizika modullari katalogi. |
| `/courses/[courseId]` | Ommaviy kurs/modul detail sahifasi. |
| `/resources` | Knowledge base sahifasi. |
| `/virtual-lab` | Ommaviy virtual laboratoriya tanishtiruv sahifasi. |
| `/app` | Sessiyani tekshiradi va foydalanuvchini rol dashboardiga yoki `/login`ga yuboradi. Telegram entry sifatida ishlatiladi. |

### Auth pages

| Route | Vazifasi |
| --- | --- |
| `/login` | Email/parol orqali login. |
| `/register` | Ro'yxatdan o'tish roli tanlash sahifasi. |
| `/register/student` | Talaba ro'yxatdan o'tish formasi. |
| `/register/teacher` | TeacherRegisterGate orqali o'qituvchi ro'yxatdan o'tish oqimi. |
| `/forgot-password` | Parolni tiklash so'rovi. |
| `/reset-password` | Reset token bilan parolni yangilash. |

### Student pages

| Route | Vazifasi |
| --- | --- |
| `/student/dashboard` | Talaba dashboardi. |
| `/student/courses` | Talabaga biriktirilgan kurs/darslar. |
| `/student/courses/[courseId]` | Kurs detail sahifasi. |
| `/student/lessons` | Talaba darslari. |
| `/student/lessons/[lessonId]` | Darsni o'qish, materiallar va progress. |
| `/student/materials` | Materiallar kutubxonasi. |
| `/student/labs` | Virtual laboratoriyalar ro'yxati. |
| `/student/labs/[slug]` | Virtual laboratoriya workspace. |
| `/student/virtual-lab` | `/student/labs` ga redirect. |
| `/student/assignments` | Topshiriqlar ro'yxati. |
| `/student/assignments/[assignmentId]` | Topshiriq detail va yuborish. |
| `/student/tests` | Mikro-quiz/testlar ro'yxati. |
| `/student/tests/[assignmentId]` | Testni boshlash, javob saqlash va yakunlash. Param nomi `assignmentId`, amalda test id sifatida uzatiladi. |
| `/student/statistics` | Talaba monitoring/statistics. |
| `/student/personal-map` | Personal xarita placeholder sahifasi. |
| `/student/portfolio` | Portfolio placeholder sahifasi. |
| `/student/ai` | AI yordamchi chat. |
| `/student/chat` | Support chat. |
| `/student/notebook` | Notebook board. |
| `/student/microlearning` | Micro-darslar kursdan ochilishini tushuntiruvchi sahifa. |
| `/student/microlearning/[microId]` | Microlearning player. |
| `/student/simulator` | Scenario tanlash bo'yicha placeholder. |
| `/student/simulator/[scenarioId]` | Scenario runner. |
| `/student/packages/[packageId]` | Interaktiv paket viewer. |
| `/student/notifications` | Bildirishnomalar. |
| `/student/profile` | Profil sozlamalari. |

### Teacher pages

| Route | Vazifasi |
| --- | --- |
| `/teacher/dashboard` | O'qituvchi dashboardi. |
| `/teacher/courses` | Kurslarni boshqarish. |
| `/teacher/courses/new` | Yangi kurs yaratish. |
| `/teacher/courses/[courseId]` | Kurs detail. |
| `/teacher/courses/[courseId]/edit` | Kursni tahrirlash. |
| `/teacher/topics` | Fizika mavzulari va dars topic boshqaruvi. |
| `/teacher/builder` | Modul/dars builder. |
| `/teacher/lessons/[lessonId]` | Dars ko'rish. |
| `/teacher/labs` | Virtual laboratoriyalar ro'yxati. |
| `/teacher/labs/[slug]` | Lab detail/workspace teacher ko'rinishi. |
| `/teacher/labs/[slug]/submissions` | Talaba lab natijalarini ko'rish va baholash. |
| `/teacher/labs/[slug]/tests` | Labga test ulash. |
| `/teacher/assignments` | Topshiriq yaratish va boshqarish. |
| `/teacher/submissions` | Topshiriq submission review. |
| `/teacher/tests` | Test yaratish/tahrirlash, AI test modal. |
| `/teacher/groups` | Guruhlar va talabalarni boshqarish. |
| `/teacher/statistics` | O'qituvchi monitoring/statistics. |
| `/teacher/analytics` | TeacherStatistics komponentiga ulangan analytics route. |
| `/teacher/portfolio` | Lab report va portfolio review. |
| `/teacher/materials/upload` | Material yuklash. |
| `/teacher/materials/manage` | Materiallarni boshqarish. |
| `/teacher/packages` | Interaktiv paketlar boshqaruvi. |
| `/teacher/packages/[packageId]` | Paket viewer. |
| `/teacher/scenarios` | Scenario builder. |
| `/teacher/ai-helper` | AI generator/helper. |
| `/teacher/chat` | O'qituvchi support chat. |
| `/teacher/notifications` | Bildirishnomalar. |

### Admin pages

| Route | Vazifasi |
| --- | --- |
| `/admin/dashboard` | Admin dashboardi. |
| `/admin/users` | Foydalanuvchilarni boshqarish. |
| `/admin/courses` | Kurslarni umumiy boshqarish. |
| `/admin/courses/new` | Admin sifatida kurs yaratish. |
| `/admin/courses/[courseId]/edit` | Admin sifatida kurs tahrirlash. |
| `/admin/reports` | Hisobotlar dashboardi. |
| `/admin/ai-settings` | AI sozlamalari va test prompt. |
| `/admin/moderation` | Moderatsiya navbati placeholder. |
| `/admin/audit` | Audit loglar. |
| `/admin/storage` | Storage/overview ko'rsatkichlari. |
| `/admin/settings` | Admin sozlamalari va parol almashtirish. |
| `/admin/chat` | Admin support chat. |
| `/admin/notifications` | Bildirishnomalar. |

## 5. Asosiy modullar

- **Authentication**: `src/features/auth`, `src/lib/providers/auth-provider.tsx`, `src/lib/api/session.ts`, `authService`.
- **Dashboard**: `src/features/dashboard` ichida student, teacher va admin dashboardlar.
- **Virtual laboratories**: `src/features/labs`, `labsService`, `/student/labs`, `/teacher/labs`.
- **Lab submissions**: `LabWorkspace` saqlash/yuborish, `TeacherLabSubmissions` review.
- **Tests**: `src/features/tests`, `teacherService` va `studentService` test endpointlari.
- **Assignments**: `src/features/assignments`, `src/features/teacher/teacher-assignments.tsx`.
- **Physics modules/courses**: `src/features/courses`, `src/features/teacher/course-management.tsx`, `module-builder.tsx`, public course pages.
- **Monitoring/statistics**: `src/features/student/student-statistics.tsx`, `src/features/teacher/teacher-statistics.tsx`, `monitoringService`.
- **Portfolio**: student placeholder, teacher review (`teacher-labs-review.tsx`), `portfolioService`.
- **AI assistant**: `src/features/ai/student-ai-chat.tsx`, `teacher-ai-helper.tsx`, admin AI settings.
- **Reports**: `/admin/reports`, `roleDashboardService.getReportsDashboard()`.
- **Admin management**: users, courses, storage, audit, settings, AI settings.
- **Inclusive adaptation**: public platform service'da `/platform/inclusive-adaptations` API method mavjud, landing/public platform kontekstida ishlatiladi; alohida protected inclusive adaptation route topilmadi.
- **Materials**: material kutubxonasi, upload, reorder, delete, replace va download.
- **Support chat**: student/teacher/admin chat route'lari.
- **Notebook**: student notebook board.
- **Simulator**: teacher scenario builder va student scenario runner.
- **Packages**: H5P/SCORM/generic interaktiv paket viewer va teacher boshqaruvi.

## 6. Virtual laboratoriya bo'limi

### Joylashuvi

- Talaba lab ro'yxati: `src/app/(protected)/student/labs/page.tsx` -> `src/features/labs/student-labs.tsx`
- Talaba lab detail: `src/app/(protected)/student/labs/[slug]/page.tsx` -> `src/features/labs/student-lab-detail.tsx`
- O'qituvchi lab ro'yxati: `src/app/(protected)/teacher/labs/page.tsx` -> `src/features/labs/teacher-labs.tsx`
- O'qituvchi lab detail: `src/app/(protected)/teacher/labs/[slug]/page.tsx` -> `src/features/labs/teacher-lab-detail.tsx`
- O'qituvchi submission review: `src/app/(protected)/teacher/labs/[slug]/submissions/page.tsx`
- O'qituvchi test ulash: `src/app/(protected)/teacher/labs/[slug]/tests/page.tsx`
- Umumiy lab workspace: `src/features/labs/lab-workspace.tsx`
- Hisoblash formulalari: `src/features/labs/lab-calculations.ts`

### Student lab flow

1. Student `/student/labs` sahifasida backenddan kelgan lablarni ko'radi.
2. Lab kartasidan `/student/labs/[slug]` sahifasini ochadi.
3. `labsService.getLab(slug)` lab metadata, formula, schema, default qiymatlar va oxirgi submissionni oladi.
4. `LabWorkspace` labning `parametersSchema.fields` va `defaultValues` asosida inputlar chiqaradi.
5. Har bir qiymat o'zgarganda `calculateLab(lab.simulationType, values)` avtomatik hisoblaydi.
6. Natija jadvalga qo'shiladi, grafik `Recharts` bilan chiziladi.
7. Student xulosa yozadi.
8. `Saqlash` tugmasi `labsService.saveSubmission()` orqali `status: "in_progress"` yuboradi.
9. `Yuborish` tugmasi `labsService.submitVirtualLab()` orqali `status: "submitted"` yuboradi.
10. Agar labda `linkedTestId` bo'lsa va submission `submitted`, `reviewed` yoki `needs_revision` bo'lsa, `Testga o'tish` tugmasi `/student/tests/[linkedTestId]` ga olib boradi.

### Hisoblash turlari

`calculateLab()` quyidagi `simulationType` qiymatlarini qo'llaydi:

| simulationType | Hisoblash mavzusi |
| --- | --- |
| `measurement-error` | Fizikaviy kattaliklarni o'lchash va xatoliklarni hisoblash |
| `ammeter-shunt` | Ampermetrning o'lchash chegarasini orttirish |
| `simple-mechanism-efficiency` | Oddiy mexanizmlarning FIKini aniqlash |
| `spring-pendulum` | Prujinali mayatnik tebranma harakati |
| `electrolyte-conductivity` | Elektrolitlarning elektr o'tkazuvchanligi |
| `sliding-friction` | Sirpanish ishqalanish koeffitsiyenti |
| `poiseuille-viscosity` | Puazeyl usuli bilan yopishqoqlik |
| `semiconductor-diode` | Yarimo'tkazgichli diod o'tkazuvchanligi |
| `electric-heater-efficiency` | Isitkich asbobining FIKini aniqlash |
| `current-source-efficiency` | Tok manbalarining FIKini aniqlash |

Public `/virtual-lab` sahifasida 10 ta lab nomi ko'rsatiladi. Ular frontenddagi hisoblash turlari bilan mos keladi:

1. Fizikaviy kattaliklarni o'lchash va xatoliklarni hisoblash
2. Ampermetrning o'lchash chegarasini orttirish
3. Oddiy mexanizmlarning FIKini aniqlash
4. Prujinali mayatnik tebranma harakati
5. Elektrolitlarning elektr o'tkazuvchanligi
6. Sirpanish ishqalanish koeffitsiyenti
7. Puazeyl usuli bilan yopishqoqlik
8. Yarimo'tkazgichli diod o'tkazuvchanligi
9. Isitkich asbobining FIKini aniqlash
10. Tok manbalarining FIKini aniqlash

### Submission va teacher review

- Lab submission endpointlari `labsService` ichida.
- Student submission payload: `inputValues`, `calculatedValues`, `resultTable`, `conclusion`, `status`.
- O'qituvchi `/teacher/labs/[slug]/submissions` sahifasida har bir submission jadvali, hisoblangan qiymatlar va xulosani ko'radi.
- O'qituvchi `score`, `teacherComment`, `status` (`reviewed` yoki `needs_revision`) saqlashi mumkin.
- Review `PATCH /labs/submissions/{id}/review` orqali bajariladi.

### Test bilan bog'lanish

- O'qituvchi `/teacher/labs/[slug]/tests` sahifasida mavjud testlardan birini tanlab labga ulaydi.
- Ulanish `labsService.linkTest(slug, testId)` orqali `PATCH /labs/{slug}/link-test` ga yuboriladi.
- Student labni yuborgandan keyin `linkedTestId` bo'lsa, `/student/tests/[linkedTestId]` ga o'tadi.

## 7. Komponentlar

### Layout komponentlari

- `RoleShell` - protected rollar uchun umumiy layout, access tekshiradi va sidebar/topbarni chiqaradi.
- `PublicShell` - ommaviy sahifalar layouti.
- `AppSidebar` - rolga mos navigatsiya.
- `AppTopbar` - mobile menu, path/title, bildirishnoma, theme toggle, user avatar, logout.
- `ThemeToggle` - light/dark rejim.

### UI va shared komponentlar

- `Button`, `Card`, `Input`, `PasswordInput`, `Textarea`, `Select`, `Badge`, `Avatar`, `Progress`, `Tabs`, `Skeleton`, `Separator`, `Label`.
- `PageHeader`, `EmptyState`, `LoadingGrid`, `StatCard`, `SearchableMultiSelect`, `FileTypeIcon`.

### Charts

- `AnalyticsAreaChart`
- `AnalyticsBarChart`
- `CompetencyRadarChart`
- Lab workspace ichida inline `LabChart` Recharts `LineChart` va `AreaChart` ishlatadi.

### Lab simulation komponentlari

- `LabWorkspace` - nazariya, formula, interaktiv inputlar, visual, hisoblangan natija, grafik, jadval, xulosa va submission tugmalari.
- `StudentLabs`, `StudentLabDetail`
- `TeacherLabs`, `TeacherLabDetail`, `TeacherLabSubmissions`, `TeacherLabTests`

## 8. API bilan ishlash

API qatlamlari:

- `src/lib/api/http.ts` - umumiy HTTP client.
- `src/lib/api/session.ts` - `sp_session` localStorage sessiyasi.
- `src/lib/api/services.ts` - frontend ishlatadigan service guruhlari.
- `src/app/api/proxy/[...path]/route.ts` - Next.js server-side proxy.

Frontend default holatda `NEXT_PUBLIC_API_BASE_URL` orqali so'rov yuboradi. `.env.example`da bu `/api/proxy`, ya'ni browser so'rovi Next.js proxy route'iga boradi. Proxy esa `BACKEND_API_URL` yoki `NEXT_PUBLIC_BACKEND_ORIGIN` asosida backendga uzatadi.

Auth token ishlashi:

- Login `authService.signIn()` -> `POST /auth/login`.
- Register `authService.register()` -> `POST /auth/register`.
- Sessiya `sp_session` localStorage kalitida saqlanadi.
- Access token har bir protected so'rovga `Authorization: Bearer ...` header sifatida qo'shiladi.
- 401 bo'lsa, `refreshToken` bilan `POST /auth/refresh` chaqiriladi.
- Logout `POST /auth/logout`, keyin localStorage va `sp_role` cookie tozalanadi.
- File upload `apiUpload()` orqali bevosita backend origin/API URLga XHR bilan yuboriladi.

Asosiy service guruhlari:

- `authService`
- `sharedService`
- `studentService`
- `teacherService`
- `adminService`
- `publicService`
- `labsService`
- `portfolioService`
- `monitoringService`
- `roleDashboardService`
- `platformService`

Asosiy API yo'nalishlari kodda ishlatiladi: `/auth`, `/users`, `/courses`, `/materials`, `/tests`, `/assignments`, `/labs`, `/portfolio`, `/monitoring`, `/dashboard`, `/analytics`, `/groups`, `/support-chat`, `/notifications`, `/ai`, `/interactive/packages`, `/scenarios`, `/platform`.

## 9. Environment variables

Faqat kodda haqiqatda o'qilayotgan variable'lar:

| Variable | Vazifasi | Majburiy |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Browser API so'rovlarining base URL manzili. Default: `/api/proxy`. | Yo'q, default bor |
| `BACKEND_API_URL` | Next.js proxy backend API manzili. Masalan `https://api.inklusteam.uz/api`. | Production uchun ha |
| `NEXT_PUBLIC_BACKEND_ORIGIN` | Fayl URLlarini va proxy fallback originni qurish uchun backend origin. | Production uchun ha |
| `NEXT_PUBLIC_BACKEND_API_URL` | Direct XHR upload uchun backend API base URL. Bo'lmasa `NEXT_PUBLIC_BACKEND_ORIGIN + /api`. | Upload ishlatilsa tavsiya etiladi |
| `NEXT_PUBLIC_SITE_URL` | Metadata canonical/OpenGraph URL uchun sayt manzili. | Production uchun tavsiya etiladi |

`.env.example` ichida `NEXT_PUBLIC_API_USE_MOCK=false` ham bor, lekin frontend kodida bu variable ishlatilgani topilmadi.

## 10. Buyruqlar

Package manager: `npm` (`package-lock.json` mavjud).

```bash
npm install
npm run dev
npm run build
npm run start
npm run lint
```

`package.json` scriptlari:

- `dev`: `next dev --turbopack --port 7348`
- `build`: `next build`
- `start`: `next start --port 7348`
- `lint`: `next lint`

## 11. Login va role-based access

Login oqimi:

1. `/login` sahifasi `LoginForm`ni ko'rsatadi.
2. Form `authService.signIn()` orqali `/auth/login`ga so'rov yuboradi.
3. Backend sessiya va user qaytarsa, `AuthProvider` sessiyani `sp_session` localStoragega yozadi.
4. `sp_role` cookie user roli bilan yoziladi.
5. Foydalanuvchi `dashboardHomeByRole[user.role]` bo'yicha yo'naltiriladi:
   - `student` -> `/student/dashboard`
   - `teacher` -> `/teacher/dashboard`
   - `admin` -> `/admin/dashboard`

Access tekshiruvi:

- `src/middleware.ts` `/student`, `/teacher`, `/admin` prefixlarini tekshiradi.
- Cookie'dagi `sp_role` prefixga mos bo'lmasa, foydalanuvchini o'z dashboardiga redirect qiladi.
- Noma'lum/inactive rol bo'lsa `/login?message=Bu rol tizimda faol emas` ga redirect qiladi.
- `RoleShell` client tomonda ham user roli sahifa roliga mosligini tekshiradi. Mos bo'lmasa fallback dashboard yoki `/login`ga redirect qiladi.

## 12. Dizayn va responsive tuzilma

- Global stillar `src/app/globals.css` ichida.
- Tailwind CSS 4 `@import "tailwindcss"` va `@theme inline` tokenlari bilan ishlatiladi.
- Ranglar CSS variable sifatida `:root` va `.dark`da belgilangan.
- Theme `next-themes` orqali `sp_theme` storage key bilan boshqariladi.
- Protected sahifalarda desktopda sticky sidebar ishlaydi.
- Mobile ekranda `AppTopbar` menu tugmasi drawer sidebarni ochadi.
- Safe area va Telegram Mini App viewport/inset moslashuvi `TelegramWebAppProvider` va global CSS variable'lar orqali qo'llangan.
- UI komponentlarda `rounded-md/rounded-lg`, border, card shadow va umumiy tokenlar ishlatiladi.

## 13. Oddiy workflow

### Student lab flow

1. Student login qiladi.
2. `/student/labs` - Virtual laboratoriya bo'limini ochadi.
3. Kerakli labni tanlaydi.
4. Parametrlar va o'lchash qiymatlarini kiritadi.
5. Frontend avtomatik hisob-kitob, jadval va grafik chiqaradi.
6. Student xulosa yozadi.
7. Natijani saqlaydi yoki yuboradi.
8. Agar test ulangan bo'lsa, `Testga o'tish` orqali testni ochadi.

### Teacher review flow

1. Teacher login qiladi.
2. `/teacher/labs` sahifasini ochadi.
3. Lab kartasidan `Natijalar` yoki `/teacher/labs/[slug]/submissions` sahifasiga o'tadi.
4. Talabaning result table, calculated values va xulosasini tekshiradi.
5. Agar kerak bo'lsa ball, izoh va status qo'yadi.
6. Review saqlanadi va submission ro'yxati yangilanadi.

## 14. Build va deployment

Build:

```bash
npm install
npm run build
npm run start
```

Deploymentdan oldin tekshirish:

- `NEXT_PUBLIC_API_BASE_URL` to'g'ri berilganmi.
- Proxy ishlatilsa `BACKEND_API_URL` backend `/api` manziliga ishora qilyaptimi.
- Upload kerak bo'lsa `NEXT_PUBLIC_BACKEND_API_URL` va `NEXT_PUBLIC_BACKEND_ORIGIN` production backendga sozlanganmi.
- `NEXT_PUBLIC_SITE_URL` production domeniga tengmi.
- Backend CORS/direct upload headerlari frontend origin bilan mosmi.
- Protected sahifalar uchun backend `/users/me`, `/auth/refresh` va token javoblari frontend typelariga mosmi.

Ko'p uchraydigan deployment xatolari:

- `NEXT_PUBLIC_API_BASE_URL` bevosita backendga berilib, upload origin boshqa joyga ketishi.
- `BACKEND_API_URL`da `/api` qismi tushib qolishi yoki ikki marta yozilishi.
- Productionda `.env.example` nusxalanib, real qiymatlar berilmasligi.
- `next start` porti `7348` ekanini hisobga olmaslik.

## 15. Muammolar va yechimlar

| Muammo | Sabab | Yechim |
| --- | --- | --- |
| API URL noto'g'ri | `NEXT_PUBLIC_API_BASE_URL` yoki `BACKEND_API_URL` xato | `.env`ni `.env.example` bilan solishtiring, proxy route ishlashini tekshiring. |
| Login bo'ladi, dashboard ochilmaydi | `/users/me` yoki role mapping muammosi | Backend user `roles` ichida `student`, `teacher` yoki `admin` qaytaryaptimi tekshiring. |
| Role redirect noto'g'ri ishlaydi | `sp_role` cookie eski rol bilan qolgan | Logout qiling yoki `sp_session` va `sp_role`ni tozalang. |
| Rasmlar yuklanmaydi | Static asset yoki backend file origin noto'g'ri | `public/` fayllari mavjudligini va `NEXT_PUBLIC_BACKEND_ORIGIN`ni tekshiring. |
| Build fail | TypeScript, lint yoki Next config muammosi | `npm run build` logidagi birinchi xatoni tuzating; route param typelarini tekshiring. |
| Protected route access denied | User roli route prefixiga mos emas | `/student`, `/teacher`, `/admin` prefixlari va user role qiymatini tekshiring. |
| Lab hisoblash invalid | Kerakli fieldlar bo'sh yoki manfiy | `parametersSchema.fields`, `defaultValues` va `LabWorkspace` warninglarini tekshiring. |
| Testga o'tish ko'rinmaydi | Lab hali yuborilmagan yoki `linkedTestId` yo'q | Teacher labga test ulaganini va student submission statusini tekshiring. |
| Upload ishlamaydi | Direct upload backend URL yoki CORS xato | `NEXT_PUBLIC_BACKEND_API_URL`, token header va backend CORS sozlamasini tekshiring. |

## 16. Developer qoidalari

- Fake button yoki ishlamaydigan action qo'shmang.
- Broken route qoldirmang; route mavjud bo'lsa komponent yoki redirect aniq bo'lsin.
- API URLlarni komponent ichida hardcode qilmang.
- Token, parol yoki backend secretlarni frontendga chiqarmang.
- `NEXT_PUBLIC_*` variable'lar browserga ko'rinishini unutmang.
- Uzbek UI label va error message'larni tushunarli saqlang.
- Mobile sidebar, safe area va responsive gridlarni buzmasdan o'zgartiring.
- Yangi route, modul yoki env variable qo'shilsa README'ni yangilang.
- Virtual lab formulalarini imkon qadar `src/features/labs/lab-calculations.ts` kabi reusable utilityda saqlang.
- Lab submit/review payloadlarini `src/types/index.ts` typelari bilan mos tuting.
- Service layer (`src/lib/api/services.ts`) orqali ishlang; komponentdan bevosita tarqoq `fetch` yozmang.
- Eski loyiha nomlari yoki backendga mos kelmaydigan sahifa tavsiflarini qoldirmang.

## Aniqlangan noaniq joylar

- `src/features/astro/` papkasi bo'sh.
- `NEXT_PUBLIC_API_USE_MOCK` `.env.example`da bor, lekin kodda ishlatilmaydi.
- `methodologist`, `expert`, `ai moderator` rollari va route group'lari frontendda mavjud emas.
- Ba'zi sahifalar placeholder: `/student/personal-map`, `/student/portfolio`, `/student/simulator`, `/student/microlearning`, `/admin/moderation`.
