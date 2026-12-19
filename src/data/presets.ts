import type {
  DifficultyOption,
  DirectionId,
  DirectionOption,
  PersonaOption,
} from '../types/interview';

export const DIRECTIONS: DirectionOption[] = [
  {
    id: 'backend',
    badge: 'IT / Backend',
    title: {
      uz: 'Python / Backend Dasturlash',
      ru: 'Python / Backend разработка',
      en: 'Python / Backend Engineering',
    },
    subtitle: {
      uz: 'FastAPI, Django, PostgreSQL, Redis, API arxitektura',
      ru: 'FastAPI, Django, PostgreSQL, Redis, API архитектура',
      en: 'FastAPI, Django, PostgreSQL, Redis, API architecture',
    },
    defaultSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    id: 'frontend',
    badge: 'IT / Frontend',
    title: {
      uz: 'React / Frontend Dasturlash',
      ru: 'React / Frontend разработка',
      en: 'React / Frontend Engineering',
    },
    subtitle: {
      uz: 'React, TypeScript, Next.js, Tailwind CSS, State & Performance',
      ru: 'React, TypeScript, Next.js, Tailwind CSS, производительность',
      en: 'React, TypeScript, Next.js, Tailwind CSS, State & Performance',
    },
    defaultSkills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'REST API'],
  },
  {
    id: 'marketing',
    badge: 'Digital Marketing',
    title: {
      uz: 'Marketing va Growth',
      ru: 'Маркетинг и Growth',
      en: 'Digital Marketing & Growth',
    },
    subtitle: {
      uz: 'Voronka, Meta/Google Ads, ROAS, CAC/LTV, kontent strategiya',
      ru: 'Воронка продаж, Meta/Google Ads, ROAS, CAC/LTV, контент',
      en: 'Funnels, Meta/Google Ads, ROAS, CAC/LTV, growth strategy',
    },
    defaultSkills: ['Meta Ads', 'Google Analytics', 'ROAS', 'CRM Funnel', 'Copywriting'],
  },
  {
    id: 'finance',
    badge: 'Moliya & Analitika',
    title: {
      uz: 'Moliya va Biznes Tahlil',
      ru: 'Финансы и Бизнес-аналитика',
      en: 'Finance & Business Analysis',
    },
    subtitle: {
      uz: 'P&L, Cash Flow, Unit Economics, Excel/SQL, moliyaviy model',
      ru: 'P&L, Cash Flow, Unit Economics, Excel/SQL, финмодели',
      en: 'P&L, Cash Flow, Unit Economics, Excel/SQL, financial modeling',
    },
    defaultSkills: ['Financial Modeling', 'P&L', 'Cash Flow', 'Excel', 'SQL'],
  },
];

export const DIFFICULTIES: DifficultyOption[] = [
  {
    id: 'intern',
    title: {
      uz: 'Intern / Stajyor',
      ru: 'Intern / Стажёр',
      en: 'Intern / Trainee',
    },
    description: {
      uz: 'Asosiy tushunchalar va o‘quv loyihalari himoyasi',
      ru: 'Базовые знания и защита учебных проектов',
      en: 'Core fundamentals and academic project defense',
    },
  },
  {
    id: 'junior',
    title: {
      uz: 'Junior Mutaxassis',
      ru: 'Junior специалист',
      en: 'Junior Specialist',
    },
    description: {
      uz: 'Amaliy tajriba, real xatolar va STAR asosidagi savollar',
      ru: 'Практический опыт, реальные баги и STAR-вопросы',
      en: 'Practical stack depth, debugging, and STAR answers',
    },
  },
  {
    id: 'middle',
    title: {
      uz: 'Middle Daraja',
      ru: 'Middle уровень',
      en: 'Middle Level',
    },
    description: {
      uz: 'Arxitektura, yuklama (scale) va biznesga ta’sir',
      ru: 'Архитектура, высокие нагрузки и влияние на бизнес',
      en: 'Architecture trade-offs, scaling, and business impact',
    },
  },
];

export const PERSONAS: PersonaOption[] = [
  {
    id: 'mentor',
    name: {
      uz: 'Do‘stona Mentor',
      ru: 'Дружелюбный Ментор',
      en: 'Friendly Mentor',
    },
    role: {
      uz: 'Qo‘llab-quvvatlovchi ustoz',
      ru: 'Поддерживающий наставник',
      en: 'Supportive Coach',
    },
    tone: {
      uz: 'Hayajonni kamaytiradi, javob yo‘nalishini yumshoq tushuntiradi.',
      ru: 'Снимает стресс и мягко направляет к правильному ответу.',
      en: 'Reduces anxiety and guides you smoothly toward strong answers.',
    },
    focus: {
      uz: 'O‘sish va o‘rganish',
      ru: 'Рост и обучение',
      en: 'Growth & Confidence',
    },
    accentClass: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300',
  },
  {
    id: 'hr',
    name: {
      uz: 'Qattiqqo‘l HR',
      ru: 'Строгий HR',
      en: 'Strict HR Lead',
    },
    role: {
      uz: 'Tizimli baholovchi mutaxassis',
      ru: 'Системный рекрутер',
      en: 'Structured Recruiter',
    },
    tone: {
      uz: 'STAR metodi, aniq raqamlar va mas’uliyatni qat’iy talab qiladi.',
      ru: 'Требует метод STAR, точные цифры и личную ответственность.',
      en: 'Demands STAR clarity, measurable impact, and ownership.',
    },
    focus: {
      uz: 'STAR & Soft Skills',
      ru: 'STAR и Soft Skills',
      en: 'STAR & Ownership',
    },
    accentClass: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
  },
  {
    id: 'techlead',
    name: {
      uz: 'Senior Tech Lead',
      ru: 'Senior Tech Lead',
      en: 'Senior Tech Lead',
    },
    role: {
      uz: 'Chuqur amaliy ekspert',
      ru: 'Глубокий технический эксперт',
      en: 'Deep Domain Lead',
    },
    tone: {
      uz: 'Rezyumedagi har bir texnologiya bo‘yicha “nega?” va “qanday scale qilasiz?” deb so‘raydi.',
      ru: 'Спрашивает «почему именно так?» и «что будет при росте нагрузки?» по каждому пункту.',
      en: 'Challenges every architectural choice, edge case, and bottleneck.',
    },
    focus: {
      uz: 'Deep-Dive & Scale',
      ru: 'Deep-Dive и Scale',
      en: 'Deep-Dive & Scale',
    },
    accentClass: 'border-sky-400/30 bg-sky-400/15 text-sky-300',
  },
];

export const SAMPLE_RESUMES: Record<DirectionId, { fileName: string; content: string }> = {
  backend: {
    fileName: 'Jasur_Karimov_Python_Backend_CV.pdf',
    content: `Jasur Karimov — Junior Python Backend Developer
Telefon: +998 90 123 45 67
Email: jasur.karimov.dev@gmail.com
Manzil: Toshkent shahri, Chilonzor tumani, 14-kvartal

Qisqacha ma'lumot:
1.5 yillik amaliy tajribaga ega Python Backend dasturchi. Yuqori yuklamali REST API lar va to‘lov integratsiyalari ustida ishlaganman.

Texnologiyalar (Skills):
Python, FastAPI, Django REST Framework, PostgreSQL, Redis, Docker, Celery, SQLAlchemy, Git, Linux, Pytest

Loyihalar:
1. PayFlow API — FastAPI va PostgreSQL asosida kuniga 45,000+ tranzaksiyani qayta ishlovchi mikroservis. Redis orqali keshlash joriy qilinib, javob vaqti 420ms dan 85ms ga tushirildi.
2. EduTrack LMS Backend — Django REST Framework, Celery va JWT autentifikatsiya yordamida 3,200 talaba uchun test va davomat tizimi.
3. Telegram Bot Notification Worker — Docker va RabbitMQ/Redis navbatlari orqali asinxron xabar yuborish xizmati.`,
  },
  frontend: {
    fileName: 'Madina_Rustamova_Frontend_CV.pdf',
    content: `Madina Rustamova — Frontend Developer (React / TypeScript)
Telefon: +998 93 555 12 88
Email: madina.ui@mail.uz
Manzil: Samarqand shahri, Amir Temur ko‘chasi 22

Qisqacha ma'lumot:
React va TypeScript yordamida tezkor, responsiv va foydalanuvchiga qulay veb-ilovalar yaratuvchi dasturchi.

Texnologiyalar (Skills):
React, TypeScript, Next.js, Tailwind CSS, Redux Toolkit, React Query, HTML5, CSS3, Vite, REST API, Figma

Loyihalar:
1. MarketUz Seller Dashboard — React, TypeScript va Tailwind CSS da yozilgan 18 sahifali boshqaruv paneli; virtualizatsiya orqali 10,000 qatorli jadval qotishi bartaraf etildi.
2. MedBooking Portal — Next.js SSR va React Query yordamida shifokor qabuliga yozilish platformasi; Lighthouse Performance 61 dan 94 ga ko‘tarildi.
3. Design System UI Kit — Figma maketlar asosida 30+ qayta ishlatiluvchi komponent kutubxonasi.`,
  },
  marketing: {
    fileName: 'Sardor_Alimov_Marketing_CV.pdf',
    content: `Sardor Alimov — Digital Marketing & Growth Specialist
Telefon: +998 97 777 34 10
Email: sardor.growth@gmail.com
Manzil: Toshkent shahri, Yunusobod tumani, 8-uy

Qisqacha ma'lumot:
EdTech va E-commerce loyihalarda performance marketing, savdo voronkasi va analitika bo‘yicha 2 yillik tajriba.

Ko‘nikmalar (Skills):
Meta Ads, Google Ads, Google Analytics 4, CRM Funnel, AmoCRM, Copywriting, A/B Testing, ROAS, CAC, LTV, Telegram Ads

Loyihalar:
1. SkillBox Uz Launch — Meta Ads va Telegram Ads orqali $2,400 byudjet bilan 1,150 ta lid jalb qilindi (CPL $2.08, ROAS 3.8x).
2. FreshBox Delivery — Instagram Reels va CRM qayta aloqa voronkasi optimizatsiyasi orqali takroriy buyurtmalar 28% ga oshirildi.
3. B2B Webinar Funnel — A/B landing sahifalar testi natijasida ro‘yxatdan o‘tish konversiyasi 11% dan 19.4% ga chiqarildi.`,
  },
  finance: {
    fileName: 'Dilnoza_Toshmatova_Finance_CV.pdf',
    content: `Dilnoza Toshmatova — Junior Financial & Business Analyst
Telefon: +998 91 404 90 15
Email: dilnoza.fin@gmail.com
Manzil: Toshkent shahri, Mirzo Ulug‘bek tumani

Qisqacha ma'lumot:
Moliyaviy modellashtirish, Unit Economics hisoblash va boshqaruv hisobotlari (P&L, Cash Flow) bo‘yicha tajribali mutaxassis.

Ko‘nikmalar (Skills):
Financial Modeling, P&L, Cash Flow, Unit Economics, Excel, Power BI, SQL, DCF, Budgeting, Cohort Analysis

Loyihalar:
1. SaaS Unit Economics Model — Excel va SQL da mijozlar kohort tahlili qurildi; LTV/CAC nisbati 2.1 dan 3.4 ga oshirish bo‘yicha narx strategiyasi ishlab chiqildi.
2. Retail Chain Cash Flow Forecast — 12 ta filial uchun haftalik P&L va Cash Flow kassa uzilishini oldini olish modeli joriy qilindi.
3. Inventory Turnover Dashboard — Power BI orqali ombor aylanma tezligi tahlil qilinib, muzlatilgan kapital 16% ga qisqartirildi.`,
  },
};
