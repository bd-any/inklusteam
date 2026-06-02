# InkluSteam.uz Frontend

InkluSteam.uz frontend qismi astronomiyani raqamli o'rganish platformasining Next.js ilovasidir. U onlayn astronomiya kurslari va mikro-darslar, virtual laboratoriyalar, AstroData Hub, diagnostika va testlar, portfolio, sertifikatlar, AI monitoring hamda turli foydalanuvchi rollari uchun dashboardlarni taqdim etadi. Frontend NestJS backend API bilan ishlaydi.

## Texnologiyalar

`package.json` va mavjud kodga ko'ra loyiha quyidagi texnologiyalarni ishlatadi:

- **Next.js 15.5.2** App Router, Route Handler va middleware bilan.
- **React 19.1.1** va **React DOM 19.1.1**.
- **TypeScript 5.9**.
- **Tailwind CSS 4** va `@tailwindcss/postcss`.
- **TanStack React Query 5** server holati va keshni boshqarish uchun.
- **React Hook Form 7**, **Zod 4** va `@hookform/resolvers` formalar va validatsiya uchun.
- **Radix UI Select**, `class-variance-authority`, `clsx` va `tailwind-merge` UI komponentlarini tuzish uchun.
- **Lucide React** ikonlar uchun.
- **Recharts** grafik va analitika vizualizatsiyasi uchun.
- **next-themes** yorug'/qorong'i mavzu uchun.
- **Sonner** bildirishnomalar uchun.
- **React Markdown** matn kontentini ko'rsatish uchun.
- **date-fns** sanalarni qayta ishlash uchun.

HTTP bog'lanishi alohida tashqi API client kutubxonasi bilan emas, loyihadagi `fetch` va fayl yuklashdagi `XMLHttpRequest` wrapperlari orqali bajariladi.

## Lokal Ishga Tushirish

Talablar: Node.js va npm o'rnatilgan bo'lishi kerak.

```bash
npm install
npm run dev
```

`dev` skripti `next dev --turbopack --port 7348` buyrug'ini bajaradi. Lokal frontend manzili:

```text
http://localhost:7348
```

Mavjud qo'shimcha skriptlar:

```bash
npm run lint
npm run build
npm run start
```

## Muhit O'zgaruvchilari

Frontend kodida real o'qiladigan muhit o'zgaruvchilari:

| O'zgaruvchi | Ishlatiladigan joy | Vazifasi |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `src/lib/api/http.ts`, admin sozlamalari | Brauzer API so'rovlari uchun asosiy yo'l; belgilanmasa `/api/proxy`. |
| `NEXT_PUBLIC_BACKEND_ORIGIN` | `src/lib/api/http.ts`, `src/app/api/proxy/[...path]/route.ts` | Backend origin manzili; fayl URLlari va proxy fallbackida ishlatiladi. |
| `NEXT_PUBLIC_BACKEND_API_URL` | `src/lib/api/http.ts` | Fayl yuklashda ishlatiladigan to'g'ridan-to'g'ri backend API bazaviy URLi. |
| `NEXT_PUBLIC_SITE_URL` | `src/lib/metadata.ts` | Sayt metadata bazaviy URLi. |
| `BACKEND_API_URL` | `src/app/api/proxy/[...path]/route.ts` | Next.js server-side proxy Route Handler backendga yuboradigan API URL; brauzerga ochiq o'zgaruvchi emas. |

Misol:

```env
NEXT_PUBLIC_API_BASE_URL=/api/proxy
BACKEND_API_URL=http://localhost:7000/api
NEXT_PUBLIC_BACKEND_ORIGIN=http://localhost:7000
NEXT_PUBLIC_SITE_URL=http://localhost:7348
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:7000/api
```

Brauzer client komponenti yoki client API kodi o'qishi kerak bo'lgan o'zgaruvchi `NEXT_PUBLIC_` prefiksiga ega bo'lishi shart. Bunday qiymatlar browser bundle ichida ko'rinishi mumkin, shu sababli ular maxfiy ma'lumot saqlash uchun yaroqsiz.

Backend maxfiy kalitlari, ma'lumotlar bazasi login/parollari, JWT secret, OpenRouter yoki Gemini kalitlari, admin parollari va har qanday private API key frontend `.env` fayllariga yozilmasligi kerak. Ular faqat backend muhitida boshqariladi.

## Katalog Tuzilmasi

Quyidagi daraxt repodagi muhim frontend kataloglari va fayllarini ko'rsatadi; `node_modules/` va `.next/` generatsiya qilinadigan kataloglar sifatida kiritilmadi.

```text
inklusteam-front/
|-- public/
|   |-- img.webp
|   |-- landing-hero.svg
|   `-- sw.js
|-- src/
|   |-- app/
|   |   |-- (public)/
|   |   |   |-- analytics/  astrodata/  certificate/  courses/
|   |   |   |-- diagnostics/  portfolio/  resources/  verify/
|   |   |   `-- virtual-lab/
|   |   |-- (protected)/
|   |   |   |-- admin/  expert/  moderator/
|   |   |   `-- researcher/  student/  teacher/
|   |   |-- api/proxy/[...path]/route.ts
|   |   |-- app/  login/  register/  forgot-password/  reset-password/
|   |   |-- globals.css
|   |   `-- layout.tsx
|   |-- components/
|   |   |-- charts/
|   |   |-- layout/
|   |   |-- shared/
|   |   `-- ui/
|   |-- config/
|   |   `-- navigation.ts
|   |-- features/
|   |   |-- admin/  ai/  assignments/  astro/  auth/  courses/
|   |   |-- dashboard/  materials/  notebook/  packages/  profile/
|   |   `-- simulator/  student/  support-chat/  teacher/  tests/
|   |-- lib/
|   |   |-- api/
|   |   |-- providers/
|   |   |-- telegram/
|   |   |-- validators/
|   |   |-- metadata.ts
|   |   `-- utils.ts
|   |-- middleware.ts
|   `-- types/index.ts
|-- .env.example
|-- next.config.ts
|-- postcss.config.mjs
|-- tsconfig.json
`-- package.json
```

## Kataloglar Vazifasi

- `src/app/` - Next.js App Router route'lari, root layout, global uslub, metadata tasvirlari hamda API proxy Route Handler.
- `src/app/(public)/` - kirish talab qilmaydigan landing, katalog, laboratoriya, AstroData, diagnostika, portfolio, sertifikat va analitika sahifalari.
- `src/app/(protected)/` - rol layoutlari ichidagi dashboard va ishchi sahifalar; kirish va rol tekshiruvi bilan ko'rsatiladi.
- `src/components/ui/` - button, input, card, select, tabs, badge, progress, skeleton kabi bazaviy UI qismlari.
- `src/components/layout/` - public shell, role shell, sidebar, topbar va theme toggle.
- `src/components/shared/` va `src/components/charts/` - empty/loading state, statistika kartasi va Recharts grafiklari kabi qayta ishlatiladigan qismlar.
- `src/features/` - biznes funksiyalarining sahifa UI va oqimlari: auth, kurs, dashboard, test, material, lab, AI, admin va boshqa modullar.
- `src/lib/api/` - sessiya saqlash, HTTP wrapper va backend servis chaqiruvlari.
- `src/lib/providers/` - auth, React Query, tema va Telegram Web App providerlari.
- `src/lib/validators/` - forma sxemalari va TypeScript forma turlari.
- `src/config/navigation.ts` - public menyu, rol menyulari va role-to-dashboard yo'naltirish xaritasi.
- `src/types/index.ts` - UI va API bilan ishlatiladigan umumiy tiplar, shu jumladan rollar.
- `src/middleware.ts` - URL prefiksi va `sp_role` cookie asosidagi rol middleware tekshiruvi.
- `public/` - browserdan to'g'ridan-to'g'ri beriladigan statik assetlar va service worker fayli.

## Asosiy Route'lar

### Ochiq va autentifikatsiya sahifalari

| Route | Vazifa |
| --- | --- |
| `/` | InkluSteam landing sahifasi. |
| `/courses`, `/courses/[courseId]` | Ochiq kurs katalogi va kurs tafsiloti. |
| `/virtual-lab` | Virtual laboratoriya interfeysi. |
| `/astrodata` | AstroData Hub qidiruvi va natijalari. |
| `/diagnostics` | Kirish diagnostika testi. |
| `/portfolio` | Portfolio sahifasi. |
| `/certificate` | Sertifikatlar sahifasi. |
| `/verify/[code]` | Sertifikat kodini tekshirish. |
| `/resources` | Resurslar sahifasi. |
| `/analytics` | Ochiq analitika sahifasi. |
| `/login` | Tizimga kirish formasi. |
| `/register`, `/register/student`, `/register/teacher` | Ro'yxatdan o'tish oqimlari. |
| `/forgot-password`, `/reset-password` | Parolni tiklash oqimi. |
| `/app` | Sessiyani tekshirib, rol dashboardiga yoki login sahifasiga yo'naltiruvchi kirish sahifasi. |

### Himoyalangan rol sahifalari

| Rol | Mavjud route'lar |
| --- | --- |
| Talaba (`student`) | `/student/dashboard`, `/student/courses`, `/student/courses/[courseId]`, `/student/lessons`, `/student/lessons/[lessonId]`, `/student/materials`, `/student/tests`, `/student/tests/[assignmentId]`, `/student/assignments`, `/student/assignments/[assignmentId]`, `/student/microlearning`, `/student/microlearning/[microId]`, `/student/simulator`, `/student/simulator/[scenarioId]`, `/student/packages/[packageId]`, `/student/notebook`, `/student/ai`, `/student/statistics`, `/student/chat`, `/student/profile`, `/student/notifications`. |
| O'qituvchi (`teacher`) | `/teacher/dashboard`, `/teacher/courses`, `/teacher/courses/new`, `/teacher/courses/[courseId]`, `/teacher/courses/[courseId]/edit`, `/teacher/lessons/[lessonId]`, `/teacher/topics`, `/teacher/builder`, `/teacher/tests`, `/teacher/assignments`, `/teacher/submissions`, `/teacher/labs`, `/teacher/portfolio`, `/teacher/materials/upload`, `/teacher/materials/manage`, `/teacher/packages`, `/teacher/packages/[packageId]`, `/teacher/groups`, `/teacher/statistics`, `/teacher/analytics`, `/teacher/scenarios`, `/teacher/ai-helper`, `/teacher/chat`, `/teacher/notifications`. |
| Admin (`admin`) | `/admin/dashboard`, `/admin/users`, `/admin/courses`, `/admin/courses/new`, `/admin/courses/[courseId]/edit`, `/admin/moderation`, `/admin/storage`, `/admin/audit`, `/admin/ai-settings`, `/admin/chat`, `/admin/settings`, `/admin/notifications`. |
| Moderator (`moderator`) | `/moderator/dashboard`, `/moderator/queue`, `/moderator/complaints`, `/moderator/restrictions`. |
| Metodist/Ekspert (`methodist`, `expert`) | `/expert/dashboard`, `/expert/audit`, `/expert/rubrics`, `/expert/templates`, `/expert/pilot`. |
| Tadqiqotchi (`researcher`) | `/researcher/dashboard`, `/researcher/analytics`, `/researcher/exports`, `/researcher/experiments`. |

## Rolga Asoslangan Dashboardlar

`src/types/index.ts`da `guest`, `student`, `teacher`, `methodist`, `expert`, `moderator`, `admin` va `researcher` rollari mavjud. `guest` uchun dashboard `/` hisoblanadi. `src/config/navigation.ts` har bir roldan uning boshlang'ich dashboardiga o'tish xaritasini va sidebar menyularini saqlaydi.

`methodist` foydalanuvchisi alohida URL prefiksiga emas, `expert` layouti va `/expert/dashboard` sahifasiga yo'naltiriladi. `RoleShell` ham, middleware ham `methodist` roliga `expert` sahifalariga kirishni ruxsat qiladi.

Admin sidebarida foydalanuvchilar, kurslar, moderatsiya, integratsiyalar, xabarlar va sozlamalar mavjud. Unda alohida **Roles** bo'limi ko'rsatilmaydi; talablar o'zgarmaguncha olib tashlangan bunday bo'lim qayta qo'shilmasligi kerak.

## Autentifikatsiya Oqimi

1. Foydalanuvchi `/login` sahifasidagi `LoginForm` orqali email va parol yuboradi; forma React Hook Form va Zod bilan tekshiriladi.
2. `AuthProvider` `authService.signIn()` orqali `/auth/login` endpointiga murojaat qiladi.
3. Javobdagi foydalanuvchi va `accessToken`/`refreshToken` sessiyasi brauzerning `localStorage`iga `sp_session` kaliti bilan yoziladi. Foydalanuvchi roli middleware ishlatishi uchun `sp_role` cookie'ga ham yoziladi.
4. Login muvaffaqiyatli bo'lgach, `dashboardHomeByRole` xaritasi foydalanuvchini uning dashboardiga yo'naltiradi.
5. Rol layoutlari `RoleShell` orqali joriy userni tekshiradi: sessiya yo'q bo'lsa `/login`ga, boshqa rol bilan kirilgan bo'lsa o'sha userning dashboardiga yo'naltiriladi.
6. `src/middleware.ts` himoyalangan URL prefikslarida `sp_role` mavjud bo'lsa noto'g'ri rolni tegishli dashboardga qaytaradi. Asosiy client-side sessiya tekshiruvi `RoleShell`da ham bajariladi.
7. API wrapper token bilan so'rov yuboradi; `401` javobida refresh token orqali `/auth/refresh` chaqiriladi. Yangilash muvaffaqiyatsiz bo'lsa sessiya tozalanadi.

## Backend API Bilan Bog'lanish

- `src/lib/api/http.ts` - `apiRequest`, `apiUpload`, `apiDownload`, token headeri, refresh va xato qayta ishlashni jamlaydi.
- `src/lib/api/services.ts` - UI foydalanadigan servislar va endpoint mappinglari.
- `src/app/api/proxy/[...path]/route.ts` - standart client so'rovlarini NestJS backendga proxy qiladi.
- `src/lib/api/session.ts` - frontend sessiyasi va tokenlarini o'qish/yozish funksiyalari.

Odatiy holatda browser so'rovlari `NEXT_PUBLIC_API_BASE_URL=/api/proxy` orqali Next proxy'ga boradi; proxy backend API URLini `BACKEND_API_URL`dan oladi. Fayl/material yuklash oqimi `NEXT_PUBLIC_BACKEND_API_URL` orqali to'g'ridan-to'g'ri API bazasini ishlatadi. Statik yoki backend fayl URLlarini chiqarishda `NEXT_PUBLIC_BACKEND_ORIGIN` qo'llanadi.

Servis faylida mavjud API yo'nalishlari auth va user profili, kurslar va darslar, material/package'lar, topshiriq va testlar, dashboard/statistika, guruhlar, support chat, AI, admin audit/sozlamalar, ommaviy kurs katalogi, AstroData, diagnostika, laboratoriya hisobotlari, portfolio, sertifikatlar, monitoring hamda rol analitikasini qamrab oladi.

## UI Va Dizayn

`src/app/globals.css`dagi rang tokenlari asosida asosiy ko'rinish dark navy blue va oq ranglardan qurilgan; qorong'i rejim ham mavjud. Dizayn akademik va space-tech ruhidagi sodda interfeysni maqsad qiladi.

Layoutlar responsiv: desktopda sidebar va kontent panellari, kichik ekranlarda esa drawer navigatsiyasi ishlatiladi. UI qatlamida navbar/topbar, sidebar, kartalar, tugmalar, formalar, jadvalga oid feature ko'rinishlari va dashboard statistika kartalari qayta ishlatiladi. `LoadingGrid` va `EmptyState` ma'lumot kutilayotganda yoki bo'sh natijada toza holat ko'rsatish uchun mavjud. Rang tokenlari matn va tugma kontrastini o'qiladigan saqlash uchun ishlatilishi lozim.

## Public Assetlar

`public/` katalogida hozir quyidagi statik fayllar bor:

- `landing-hero.svg` - landing sahifasiga tegishli hero grafika.
- `img.webp` - statik raster tasvir.
- `sw.js` - browser service worker skripti.

Yangi statik rasm yoki ikon qo'shilganda u `public/`dan absolyut web yo'li bilan chaqirilishi va mavjud asset nomlari bilan mos yuritilishi kerak.

## Ishlab Chiqish Eslatmalari

- Backend secretlari, JWT secretlar, database credentiallar va private API keylarni frontend env fayllariga joylamang.
- Backend response modeli o'zgarsa, `src/types/index.ts` va `src/lib/api/services.ts` mappinglarini birga yangilang.
- Yangi himoyalangan sahifalarda `RoleShell`, navigatsiya xaritasi va middleware qoidalarini bir-biriga mos saqlang.
- Dashboard kartalari va jadval/panellar kichik ekranlarda sig'ishini tekshiring.
- Muhim statistik qiymatlarni UI ichida hardcode qilmang; API natijasini ko'rsating.
- Backend bo'sh ro'yxat qaytarsa, tushunarli va toza empty state chiqaring.
- Tugma va link matnlarida fon bilan o'qiladigan kontrastni saqlang.
- Talab o'zgarmasa, admin paneliga olib tashlangan alohida `Roles` bo'limini qayta qo'shmang.
- Takror UI yozish o'rniga `components/ui`, `components/shared` va `components/layout`dagi mavjud komponentlardan foydalaning.

## Build Va Production

Production build yaratish:

```bash
npm run build
```

Production serverni ishga tushirish:

```bash
npm run start
```

`start` skripti Next serverni `7348` portida ishga tushiradi. Production muhitida `BACKEND_API_URL`, shuningdek ishlatilayotgan ochiq backend origin/API URL o'zgaruvchilari production NestJS backend manziliga ko'rsatishi kerak; maxfiy qiymatlar frontendga o'tkazilmasligi kerak.

## Muammolarni Bartaraf Etish

| Muammo | Tekshirish yoki yechim |
| --- | --- |
| API URL noto'g'ri | `NEXT_PUBLIC_API_BASE_URL`, proxy uchun `BACKEND_API_URL`, direct upload uchun `NEXT_PUBLIC_BACKEND_API_URL` qiymatlarini tekshiring. |
| Backend ishlamayapti | NestJS server ishga tushganini va frontend belgilangan backend origin/API'ga ulana olayotganini tekshiring. |
| Login ishlaydi, dashboard ochilmaydi | Browserdagi `sp_session` sessiyasi, `sp_role` cookie va user roli dashboard xaritasiga mosligini tekshiring. |
| Noto'g'ri rol sahifasiga o'tmoqda | `src/config/navigation.ts`, `RoleShell` va `src/middleware.ts`dagi rol xaritalarining mosligini tekshiring. |
| Token yoki sessiya eskirgan | Qayta login qiling; refresh so'rovi muvaffaqiyatsiz bo'lsa frontend sessiyani tozalaydi. |
| Tugma matni ko'rinmaydi | Global rang tokenlari hamda button variantlaridagi foreground/background kontrastini tekshiring. |
| Dashboard kartalari ekrandan chiqib ketadi | Grid breakpointlari, `min-w-0` va responsiv card/layout klasslarini tekshiring. |
| Public rasm chiqmaydi | Fayl `public/`da mavjudligini va yo'l `/landing-hero.svg` kabi rootdan boshlanishini tekshiring. |
| Protected route login sahifasiga qaytaradi | Login sessiyasi saqlanganini va kerakli rol ushbu prefiksga kirish huquqiga ega ekanini tekshiring. |
| CORS xatosi | Proxy sozlamasini ishlating yoki NestJS backend tomonidagi CORS konfiguratsiyasini tekshiring; bu maxfiy kalitni frontendga chiqarish bilan hal qilinmaydi. |

## Yakuniy Izoh

Ushbu `README.md` faqat **InkluSteam.uz frontend** loyihasi uchun mo'ljallangan. NestJS backend konfiguratsiyasi, API va deploy hujjatlari backend loyihasida alohida yozilishi kerak.
# inklusteam
