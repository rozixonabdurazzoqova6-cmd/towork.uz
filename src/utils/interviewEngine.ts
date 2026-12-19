import type {
  AnswerEvaluation,
  DifficultyLevel,
  DirectionId,
  FinalReport,
  InterviewQuestion,
  Language,
  ParsedResume,
  PersonaId,
  RubricScores,
} from '../types/interview';

interface DeepDiveTemplate {
  keywords: string[];
  answerKeywords?: string[];
  targetSkill: string;
  question: Record<Language, string>;
  hint: Record<Language, string>;
  sampleAnswer: Record<Language, string>;
  idealAnswer: Record<Language, string>;
}

function truncateWords(text: string, maxLen: number): string {
  const cleaned = text.split(/\s+—\s+/)[0].trim();
  const base = cleaned.length >= 12 ? cleaned : text.trim();
  if (base.length <= maxLen) return base;
  const sliced = base.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.5 ? sliced.slice(0, lastSpace) : sliced).trim() + '…';
}

const DEEP_DIVE_BANK: Record<DirectionId, DeepDiveTemplate[]> = {
  backend: [
    {
      keywords: ['postgresql', 'sql', 'mysql', 'sqlalchemy'],
      targetSkill: 'PostgreSQL / SQL Optimizatsiya',
      question: {
        uz: 'Rezyumengizda PostgreSQL bilan ishlaganingizni ko‘rsatibsiz. Agar jadvalda 1 milliondan ortiq qator yig‘ilib, asosiy API so‘rovingiz 2 soniyadan oshib ketsa, muammoni qanday topasiz va hal qilasiz?',
        ru: 'В резюме указан PostgreSQL. Если в таблице накопится более 1 миллиона строк и запрос замедлится до 2+ секунд, как вы найдёте и устраните причину?',
        en: 'Your resume lists PostgreSQL. If a table grows past 1 million rows and a key query slows past 2 seconds, how do you diagnose and fix it?',
      },
      hint: {
        uz: 'EXPLAIN ANALYZE, B-Tree / Composite indeks, N+1 query va Redis keshlash haqida gapiring.',
        ru: 'Упомяните EXPLAIN ANALYZE, B-Tree/составные индексы, проблему N+1 и кеширование в Redis.',
        en: 'Cover EXPLAIN ANALYZE, B-Tree/composite indexes, N+1 query elimination, and Redis caching.',
      },
      sampleAnswer: {
        uz: 'Birinchi navbatda EXPLAIN ANALYZE orqali qaysi qismda Seq Scan ketayotganini tekshiraman. Keyin tez-tez filtrlanadigan ustunlarga B-Tree yoki Composite indeks qo‘shaman, ORM dagi N+1 muammosini select_related/joinedload bilan yechaman va kam o‘zgaradigan natijalarni Redis da TTL bilan keshlayman.',
        ru: 'Сначала запускаю EXPLAIN ANALYZE и ищу Seq Scan. Затем добавляю B-Tree или составной индекс на поля фильтрации, убираю N+1 через joinedload/select_related и кеширую частые выборки в Redis с TTL.',
        en: 'First I run EXPLAIN ANALYZE to spot Seq Scans. Then I add targeted B-Tree or composite indexes on filter columns, fix any ORM N+1 queries using eager loading, and cache hot read paths in Redis with a TTL.',
      },
      idealAnswer: {
        uz: '1) Diagnostika: `EXPLAIN (ANALYZE, BUFFERS)` orqali `Seq Scan` va eng qimmat tugunni aniqlayman.\n2) Indeksatsiya: `WHERE` va `ORDER BY` ustunlariga mos Composite/Partial indeks qo‘shaman.\n3) So‘rov tuzilmasi: ORM dagi N+1 muammosini eager loading bilan bartaraf etaman va OFFSET o‘rniga keyset pagination ishlataman.\n4) Kesh & Natija: Tez-tez o‘qiladigan ma’lumotlarni Redis da TTL bilan keshlab, javob vaqtini 400ms dan <50ms ga tushiraman.',
        ru: '1) Диагностика: `EXPLAIN (ANALYZE, BUFFERS)` для поиска Seq Scan.\n2) Индексы: составные/частичные индексы под `WHERE` и `ORDER BY`.\n3) Запросы: устранение N+1 и переход на keyset-пагинацию.\n4) Кеш: Redis с TTL для снижения задержки ниже 50 мс.',
        en: '1) Diagnose with `EXPLAIN (ANALYZE, BUFFERS)` to catch Seq Scans.\n2) Add composite/partial indexes matching `WHERE`/`ORDER BY`.\n3) Eliminate N+1 queries and switch deep OFFSET pagination to keyset pagination.\n4) Cache hot reads in Redis with TTL to cut latency below 50ms.',
      },
    },
    {
      keywords: ['fastapi', 'django', 'flask', 'rest api', 'celery', 'docker'],
      targetSkill: 'FastAPI / Asinxron API & Kesh',
      question: {
        uz: 'Loyihangizda API va keshlashdan foydalangansiz. Agar bir vaqtda minglab so‘rovlar kelganda tashqi to‘lov xizmati sekin javob bersa, tizim qulamasligi uchun qanday arxitektura qurasiz?',
        ru: 'В проекте вы работали с API и кешем. Как защитить сервис от падения, если при пиковой нагрузке внешний платёжный шлюз начинает отвечать слишком медленно?',
        en: 'You built backend APIs in your project. How would you prevent cascading failures if an external payment API slows down under heavy traffic?',
      },
      hint: {
        uz: 'Timeout, Retry (exponential backoff), Circuit Breaker, Celery/navbatlar va Rate Limiting haqida ayting.',
        ru: 'Расскажите про таймауты, Retry с экспоненциальной задержкой, Circuit Breaker и очереди Celery/RabbitMQ.',
        en: 'Mention strict timeouts, exponential backoff retries, Circuit Breaker, async queues, and rate limiting.',
      },
      sampleAnswer: {
        uz: 'Tashqi API chaqiruvlariga qat’iy timeout qo‘yaman va asinxron httpx ishlataman. Og‘ir yoki shoshilinch bo‘lmagan vazifalarni Celery/Redis navbatiga chiqaraman, takroriy xatolarda Circuit Breaker hamda exponential backoff retry qo‘llayman.',
        ru: 'Ставлю строгие таймауты на внешний HTTP-клиент, выношу тяжёлые операции в очередь Celery/Redis, а при сбоях использую Circuit Breaker и retry с exponential backoff.',
        en: 'I enforce strict HTTP timeouts with async I/O, offload non-blocking tasks to Celery/Redis queues, and protect downstream callers using exponential backoff retries and a Circuit Breaker.',
      },
      idealAnswer: {
        uz: '1) Qat’iy Timeout: Har bir tashqi HTTP so‘rovga 2–3 soniyalik connect/read timeout qo‘yiladi.\n2) Asinxron navbat: To‘lov tekshiruvi va xabarnomalarni Celery/Redis worker larga ajratib, asosiy API threadlarini bo‘shataman.\n3) Barqarorlik: Circuit Breaker + Idempotency Key orqali ikki marta yechib olish va kaskad qulashning oldi olinadi.',
        ru: '1) Жёсткие таймауты (2–3 сек) на все внешние вызовы.\n2) Вынос фоновой работы в очереди Celery/Redis.\n3) Circuit Breaker и Idempotency Key против дублирования и каскадных сбоев.',
        en: '1) Strict 2–3s timeouts on external HTTP calls.\n2) Offload heavy/slow jobs to Celery/Redis queues.\n3) Use Circuit Breaker + Idempotency Keys to prevent duplicate charges and cascading failures.',
      },
    },
    {
      keywords: ['redis', 'jwt', 'pytest', 'git', 'linux'],
      targetSkill: 'Xavfsizlik, Kesh va Testlash',
      question: {
        uz: 'API xavfsizligi va Redis keshlash bo‘yicha tajribangizga tayansak: Cache Stampede (kesh bir vaqtda tugab bazaga zarba berishi) va JWT token o‘g‘irlanishi xavfini qanday kamaytirasiz?',
        ru: 'Опираясь на ваш опыт с Redis и JWT: как вы предотвратите Cache Stampede и минимизируете риск компрометации JWT-токенов?',
        en: 'Given your Redis and auth experience, how would you prevent a Cache Stampede and reduce risks from stolen JWT tokens?',
      },
      hint: {
        uz: 'Jitter TTL, distributed lock, qisqa muddatli Access Token + Refresh Token rotatsiyasi haqida gapiring.',
        ru: 'Упомяните TTL с jitter, блокировку (lock), короткий Access Token и ротацию Refresh Token.',
        en: 'Discuss TTL jitter, distributed mutex locks, short-lived Access Tokens, and Refresh Token rotation.',
      },
      sampleAnswer: {
        uz: 'Cache Stampede ni oldini olish uchun TTL ga tasodifiy jitter qo‘shaman va Redis mutex lock bilan faqat bitta so‘rov bazadan qayta yuklashini ta’minlayman. JWT da esa Access tokenni 15 daqiqa qilib, HttpOnly cookie da Refresh token rotatsiyasini ishlataman.',
        ru: 'Для защиты от Cache Stampede добавляю случайный jitter к TTL и распределённый lock в Redis. Для JWT делаю короткий Access Token (15 мин) и ротацию Refresh Token в HttpOnly cookie.',
        en: 'I add random jitter to Redis TTLs and use a distributed mutex lock on cache misses. For JWT, I keep Access Tokens short-lived (15 min) and store rotating Refresh Tokens in HttpOnly cookies.',
      },
      idealAnswer: {
        uz: '• Cache Stampede: TTL + random jitter va `SET NX` distributed lock orqali faqat 1 ta worker bazani yangilaydi.\n• JWT Xavfsizlik: Qisqa muddatli Access Token (5–15 daq), HttpOnly/Secure cookie dagi Refresh Token rotatsiyasi va Redis da revoke blacklist.',
        ru: '• Cache Stampede: TTL с jitter + `SET NX` блокировка.\n• JWT: короткий Access Token (5–15 мин), Refresh Token в HttpOnly/Secure cookie с ротацией и blacklist в Redis.',
        en: '• Cache Stampede: TTL jitter + `SET NX` distributed lock so only one worker recomputes.\n• JWT: Short-lived Access Token (5–15m) + rotating Refresh Token in HttpOnly/Secure cookies + Redis revocation list.',
      },
    },
  ],
  frontend: [
    {
      keywords: ['react', 'typescript', 'redux', 'vite'],
      answerKeywords: ['virtual', 'debounce', 'usedeferredvalue', 'memo', 'profiler', 'render', 're-render', 'state'],
      targetSkill: 'React Rendering & Performance',
      question: {
        uz: 'Rezyumengizda React va katta ma’lumotlar jadvali/interfeysi bilan ishlaganingiz yozilgan. Agar sahifada 10,000 qatorli ro‘yxat bo‘lsa va har bir filter yozishda UI qotsa, qanday optimizatsiya qilasiz?',
        ru: 'В резюме указан опыт с React. Если на странице список из 10 000 элементов и интерфейс тормозит при вводе в фильтр, как вы это исправите?',
        en: 'Your resume highlights React. If a 10,000-row table lags whenever the user types in a filter input, how do you optimize rendering?',
      },
      hint: {
        uz: 'Virtualization (react-window), debouncing, useDeferredValue, memo va state strukturasi haqida ayting.',
        ru: 'Расскажите о виртуализации (react-window), debounce, useDeferredValue и изоляции state.',
        en: 'Mention list virtualization, input debouncing / useDeferredValue, React.memo, and state localization.',
      },
      sampleAnswer: {
        uz: 'Avval React DevTools Profiler bilan ortiqcha re-renderlarni aniqlayman. So‘ng qidiruv inputiga debounce yoki useDeferredValue qo‘shaman, katta jadval uchun virtualization (faqat ko‘rinadigan qatorlarni chizish) va kerakli joyda React.memo ishlataman.',
        ru: 'Сначала проверяю лишние ререндеры в React DevTools Profiler. Затем добавляю debounce или useDeferredValue для поиска, внедряю виртуализацию списка и мемоизирую тяжёлые строки.',
        en: 'First I profile re-renders with React DevTools. Then I apply virtualization so only visible rows render in the DOM, pair search input with debounce or useDeferredValue, and isolate row state.',
      },
      idealAnswer: {
        uz: '1) O‘lchash: React Profiler orqali bottleneck komponentni topaman.\n2) DOM yukini kamaytirish: `react-window` / `@tanstack/react-virtual` bilan faqat ekrandagi 20–30 qatorni render qilaman.\n3) Responsivlik: `useDeferredValue` / debounce bilan inputni bloklamayman va `useMemo` bilan filtrlashni optimallashtiraman.',
        ru: '1) Профилирование через React DevTools.\n2) Виртуализация (`@tanstack/react-virtual`) — в DOM только видимые строки.\n3) `useDeferredValue`/debounce для плавного ввода и локализация state.',
        en: '1) Profile with React DevTools.\n2) Virtualize rows (`@tanstack/react-virtual`) to keep DOM tiny.\n3) Use `useDeferredValue` / debounce for input responsiveness and memoize derived filtering.',
      },
    },
    {
      keywords: ['next.js', 'react query', 'rest api', 'tailwind css'],
      answerKeywords: ['react query', 'cache', 'kesh', 'ssr', 'seo', 'state', 'optimistic', 'refetch', 'fcp'],
      targetSkill: 'State Management & Data Fetching',
      question: {
        uz: 'Serverdan keladigan ma’lumotlar (API state) va lokal UI holatini (client state) loyihangizda qanday ajratasiz? React Query yoki Next.js SSR qachon foydali?',
        ru: 'Как вы разделяете server state и client state в проекте? Когда стоит использовать React Query и Next.js SSR?',
        en: 'How do you separate server state from client UI state in your apps, and when do React Query or Next.js SSR add the most value?',
      },
      hint: {
        uz: 'Caching, stale-while-revalidate, optimistic updates va SEO/TTFB afzalliklarini tushuntiring.',
        ru: 'Объясните кеширование, stale-while-revalidate, optimistic updates и влияние SSR на SEO/TTFB.',
        en: 'Explain caching, stale-while-revalidate, optimistic UI updates, and SSR SEO/initial load benefits.',
      },
      sampleAnswer: {
        uz: 'Serverdan keladigan ma’lumotlarni Redux da emas, React Query da saqlayman — u avtomatik keshlash, loading/error va background refetch ni beradi. Modallar va formalar esa lokal state da qoladi. SEO va tez birinchi yuklanish kerak sahifalarda Next.js SSR ishlataman.',
        ru: 'Данные с сервера храню в React Query (кеш, refetch, optimistic updates), а UI-состояния оставляю локально. Для SEO и быстрого FCP применяю Next.js SSR.',
        en: 'I manage server state with React Query for automatic caching, background revalidation, and loading states, keeping modals/tabs in local state. I choose Next.js SSR when SEO and fast First Contentful Paint matter.',
      },
      idealAnswer: {
        uz: '• Server State (React Query): Kesh, deduping, avtomatik qayta yuklash va optimistic updates uchun.\n• Client State (useState/Zustand): Faqat UI (modal, filter, sidebar) uchun.\n• Next.js SSR: SEO, ijtimoiy tarmoq preview va sekin internetda tez birinchi ekran (FCP) uchun.',
        ru: '• Server State (React Query): кеширование, дедупликация запросов, optimistic updates.\n• Client State: только UI.\n• Next.js SSR: SEO и быстрый первый рендер.',
        en: '• Server State (React Query): caching, request deduping, optimistic updates.\n• Client State: pure UI flags.\n• Next.js SSR: SEO and fast initial content paint on slower networks.',
      },
    },
    {
      keywords: ['typescript', 'figma', 'html5', 'css3'],
      answerKeywords: ['union', 'generic', 'any', 'token', 'tailwind', 'aria', 'focus', 'keyboard', 'a11y'],
      targetSkill: 'TypeScript & UI Arxitektura',
      question: {
        uz: 'Figma dizayn asosida UI Kit yoki komponentlar yaratganda TypeScript va Tailwind CSS bilan qanday qilib ham moslashuvchan, ham xatosiz kod yozasiz?',
        ru: 'Как при создании UI-компонентов по Figma на TypeScript и Tailwind вы обеспечиваете одновременно гибкость и строгую типобезопасность?',
        en: 'When turning Figma designs into reusable components with TypeScript and Tailwind, how do you balance flexibility with strict type safety?',
      },
      hint: {
        uz: 'Discriminated unions, prop variants, accessibility (aria, keyboard) va tokenlar haqida gapiring.',
        ru: 'Упомяните discriminated unions, варианты пропсов, accessibility (a11y) и дизайн-токены.',
        en: 'Mention discriminated unions, design tokens, variant props, and keyboard/ARIA accessibility.',
      },
      sampleAnswer: {
        uz: 'Komponent proplarini TypeScript union turlari (masalan variant: primary | secondary) bilan cheklayman, any ishlatmayman. Rang va shriftlarni Tailwind theme tokenlarida saqlayman va tugma/modallarda keyboard focus hamda ARIA atributlarni tekshiraman.',
        ru: 'Ограничиваю пропсы через TypeScript union-типы без any, выношу цвета и отступы в токены Tailwind и обязательно проверяю a11y (focus, ARIA).',
        en: 'I model component variants with strict TypeScript union types instead of any, map Figma colors/spacing into Tailwind theme tokens, and verify keyboard navigation and ARIA attributes.',
      },
      idealAnswer: {
        uz: '1) Type Safety: `any` siz qat’iy union va generic tiplar (`ComponentPropsWithoutRef`) ishlataman.\n2) Design Tokens: Figma ranglari va spacinglarini yagona Tailwind theme ga bog‘layman.\n3) Accessibility: Har bir interaktiv elementda `focus-visible`, `aria-label` va klaviatura boshqaruvi bo‘ladi.',
        ru: '1) Строгие типы без `any` и `ComponentPropsWithoutRef`.\n2) Единые дизайн-токены из Figma.\n3) Доступность: `focus-visible`, `aria-label` и навигация с клавиатуры.',
        en: '1) Strict union/generic types (`ComponentPropsWithoutRef`) with zero `any`.\n2) Shared Figma-to-Tailwind design tokens.\n3) Built-in accessibility (`focus-visible`, ARIA attributes, keyboard support).',
      },
    },
  ],
  marketing: [
    {
      keywords: ['meta ads', 'google ads', 'roas', 'telegram ads'],
      targetSkill: 'Performance Marketing & ROAS',
      question: {
        uz: 'Rezyumengizda reklama byudjeti va ROAS bilan ishlaganingiz yozilgan. Agar reklama kampaniyasida CPL (lid narxi) 2 barobar oshib, ROAS tushib ketsa, qaysi bosqichlardan boshlab diagnostika qilasiz?',
        ru: 'В резюме указана работа с рекламой и ROAS. Если CPL вырос вдвое, а ROAS упал, в каком порядке вы будете искать причину?',
        en: 'Your resume mentions paid ads and ROAS. If CPL suddenly doubles and ROAS drops, how do you systematically diagnose the campaign?',
      },
      hint: {
        uz: 'CTR (kreativ charchashi), CPC (auksion), Landing CR (sayt konversiyasi) va sotuv bo‘limi sifatini ajratib tahlil qiling.',
        ru: 'Разделите метрики: CTR (усталость креатива), CPC (аукцион), CR лендинга и обработку лидов в CRM.',
        en: 'Isolate CTR (creative fatigue), CPC (auction), Landing Page CR, and CRM sales follow-up speed.',
      },
      sampleAnswer: {
        uz: 'Voronkani bo‘lib tekshiraman: avval CTR va Frequency ni ko‘rib kreativ charchaganini tekshiraman, keyin klikdan saytga o‘tish va Landing CR ni ko‘raman. Agar lidlar sifati tushgan bo‘lsa, auditoriya va reklama xabarini yangi A/B test bilan almashtiraman.',
        ru: 'Разбиваю воронку по этапам: проверяю CTR и Frequency (усталость креативов), затем CR лендинга и качество лидов в CRM. Запускаю новые A/B тесты гипотез.',
        en: 'I break the funnel into stages: check CTR and Frequency for ad fatigue, verify landing page conversion rate and load speed, and audit lead quality in the CRM before launching fresh A/B creative tests.',
      },
      idealAnswer: {
        uz: '1) Media qismi: Frequency > 3 va CTR tushishi = kreativ charchagan (yangi hook va format kerak).\n2) Sayt qismi: Klik bor, lid yo‘q = landing taklifi yoki forma muammosi.\n3) CRM qismi: Lid bor, sotuv yo‘q = auditoriya mos emas yoki operatorlar kech javob bermoqda.',
        ru: '1) Медиа: падение CTR и рост Frequency → обновление креативов.\n2) Сайт: проверка CR и скорости формы.\n3) CRM: проверка качества лидов и скорости реакции менеджеров.',
        en: '1) Ad level: falling CTR + high Frequency = refresh creative hooks.\n2) Landing page: verify offer clarity and form drop-off.\n3) CRM level: audit lead qualification and sales response time.',
      },
    },
    {
      keywords: ['crm funnel', 'amocrm', 'a/b testing', 'cac', 'ltv'],
      targetSkill: 'Voronka & Unit Economics (CAC/LTV)',
      question: {
        uz: 'Marketing byudjetini ko‘paytirishdan oldin mijoz jalb qilish narxi (CAC) va umrbod qiymat (LTV) o‘rtasidagi muvozanatni qanday hisoblab asoslaysiz?',
        ru: 'Как вы рассчитываете баланс между CAC и LTV, чтобы обосновать масштабирование маркетингового бюджета?',
        en: 'Before scaling ad spend, how do you calculate and defend the balance between CAC and LTV?',
      },
      hint: {
        uz: 'LTV/CAC >= 3x qoidasi, Payback Period va CRM qayta sotuv (retention) haqida gapiring.',
        ru: 'Упомяните правило LTV/CAC >= 3, срок окупаемости (Payback Period) и retention в CRM.',
        en: 'Mention the 3:1 LTV/CAC benchmark, payback period, gross margin, and retention levers.',
      },
      sampleAnswer: {
        uz: 'Har bir kanal bo‘yicha sof CAC ni (reklama + jamoa xarajati / yangi mijozlar) hisoblayman va mijozning o‘rtacha cheki hamda takroriy xaridlaridan LTV chiqaraman. Sog‘lom o‘sish uchun LTV/CAC kamida 3:1 va qoplash muddati 2-3 oydan oshmasligiga e’tibor beraman.',
        ru: 'Считаю полный CAC по каналам и LTV с учётом маржи и повторных покупок. Для масштабирования целюсь в LTV/CAC от 3:1 и быстрый payback period.',
        en: 'I calculate fully loaded CAC per channel and gross-margin-adjusted LTV from cohort retention. To scale safely, I target at least a 3:1 LTV/CAC ratio and a short payback period.',
      },
      idealAnswer: {
        uz: '1) To‘liq CAC: Reklama byudjeti + agentlik/ish haqi / to‘lov qilgan mijozlar.\n2) Sof LTV: O‘rtacha chek × xaridlar soni × yalpi marja.\n3) Qaror mezon: LTV/CAC ≥ 3:1 bo‘lganda byudjet oshiriladi; past bo‘lsa avval CRM retention va o‘rtacha chekni ko‘taramiz.',
        ru: '1) Полный CAC с учётом всех затрат.\n2) Маржинальный LTV по когортам.\n3) Масштабирование при LTV/CAC ≥ 3:1.',
        en: '1) Fully loaded CAC across channels.\n2) Gross-margin LTV from cohorts.\n3) Scale spend only when LTV/CAC ≥ 3:1; otherwise improve onboarding and retention first.',
      },
    },
    {
      keywords: ['google analytics', 'copywriting', 'seo'],
      targetSkill: 'Analitika va Konversiya (A/B)',
      question: {
        uz: 'Landing sahifa konversiyasini oshirish uchun o‘tkazgan A/B test misolingizni aytib bering: gipotezani qanday tuzdingiz va natija tasodif emasligini qanday bildingiz?',
        ru: 'Приведите пример A/B теста для роста конверсии лендинга: как формировалась гипотеза и как проверялась достоверность?',
        en: 'Walk through an A/B test you would run on a landing page: how do you form the hypothesis and ensure statistical significance?',
      },
      hint: {
        uz: 'Bitta o‘zgaruvchi (CTA/offer), yetarli trafik hajmi, bir xil vaqt oralig‘i va statistik ahamiyat (95%).',
        ru: 'Одна переменная за раз, достаточная выборка, равный период и статзначимость 95%.',
        en: 'Isolate one variable, define minimum sample size, run simultaneously, and check 95% statistical significance.',
      },
      sampleAnswer: {
        uz: 'Bir vaqtda faqat bitta elementni (masalan, birinchi ekran sarlavhasi va CTA matnini) o‘zgartiraman. Trafikni 50/50 bo‘lib, kamida 1–2 hafta va yetarli konversiyagacha kutaman, keyin Google Analytics da 95% ishonchlilik bilan g‘olibni tanlayman.',
        ru: 'Меняю только один элемент (например, оффер на первом экране), делю трафик 50/50 на 1–2 недели и фиксирую победителя при статзначимости 95%.',
        en: 'I isolate one element at a time (e.g., hero value prop + CTA), split traffic 50/50 over 1–2 full weekly cycles, and wait for 95% statistical confidence before shipping.',
      },
      idealAnswer: {
        uz: '• Gipoteza: “Agar birinchi ekranda natija raqamda ko‘rsatilsa, ariza qoldirish +25% oshadi.”\n• Qoidalar: Bir vaqtda 1 ta o‘zgarish, 50/50 trafik, bir xil hafta kunlari va ≥95% statistical significance.',
        ru: '• Гипотеза на основе данных.\n• 1 переменная, сплит 50/50, ≥95% статистическая значимость.',
        en: '• Data-backed hypothesis.\n• 1 isolated variable, 50/50 simultaneous split, and ≥95% statistical significance.',
      },
    },
  ],
  finance: [
    {
      keywords: ['p&l', 'cash flow', 'financial modeling', 'budgeting'],
      targetSkill: 'P&L vs Cash Flow Boshqaruvi',
      question: {
        uz: 'Rezyumengizda P&L va Cash Flow bilan ishlaganingiz qayd etilgan. Kompaniya P&L bo‘yicha foydada ko‘rinsa-da, kassa uzilishi (Cash Gap) yuz berishi mumkinmi? Qanday oldini olasiz?',
        ru: 'В резюме указаны P&L и Cash Flow. Почему прибыльная по P&L компания может попасть в кассовый разрыв и как вы его предотвратите?',
        en: 'Your resume lists P&L and Cash Flow. How can a profitable company on its P&L still run into a cash gap, and how do you prevent it?',
      },
      hint: {
        uz: 'Debitor qarzdorlik (AR), ombor zaxiralari, kredit to‘lovlari va haftalik to‘lov kalendari haqida gapiring.',
        ru: 'Объясните дебиторку (AR), запасы на складе, выплаты тела кредита и платёжный календарь.',
        en: 'Explain Accounts Receivable timing, inventory tie-up, capex/debt principal, and a rolling 13-week cash forecast.',
      },
      sampleAnswer: {
        uz: 'Ha, chunki P&L hisoblanish usulida (accrual) tuziladi — sotuv yoziladi, lekin pul hali tushmagan (debitor qarz) yoki tovar omborda muzlab turgan bo‘lishi mumkin. Buni oldini olish uchun haftalik Cash Flow to‘lov kalendari yuritaman va debitorlik muddatini qisqartiraman.',
        ru: 'Да, P&L строится методом начисления, а деньги могут зависнуть в дебиторке, запасах или уйти на тело кредита. Для защиты внедряю платёжный календарь и контроль оборотного капитала.',
        en: 'Yes, because P&L uses accrual accounting while cash gets tied up in Accounts Receivable, inventory, or debt principal. I prevent this with a rolling weekly cash flow calendar and tighter AR collection terms.',
      },
      idealAnswer: {
        uz: '1) Sabab: P&L (accrual) va real pul oqimi vaqti farq qiladi (debitor qarz o‘sishi, ombor zaxirasi, asosiy qarz/CapEx to‘lovi).\n2) Yechim: 13 haftalik rolling Cash Flow kalendari, debitorlik limitlari va kreditorlik to‘lov jadvallarini sinxronlash.',
        ru: '1) Разница начисления и реальных денег (дебиторка, запасы, CapEx).\n2) Платёжный календарь на 13 недель и управление оборотным капиталом.',
        en: '1) Accrual vs cash timing gap (AR, inventory, CapEx/debt principal).\n2) Rolling 13-week cash forecast + working capital terms alignment.',
      },
    },
    {
      keywords: ['unit economics', 'cohort analysis', 'excel', 'power bi'],
      targetSkill: 'Unit Economics & Kohort Tahlil',
      question: {
        uz: 'Agar rahbariyat “bizda foyda kamaymoqda” desa, Excel yoki Power BI da Unit Economics va kohort tahlili orqali muammo qayerdaligini qanday ko‘rsatib berasiz?',
        ru: 'Если руководство говорит «прибыль падает», как с помощью Unit Economics и когортного анализа в Excel/Power BI вы найдёте точку потерь?',
        en: 'If leadership sees shrinking margins, how do you use Unit Economics and cohort analysis in Excel or Power BI to pinpoint the leak?',
      },
      hint: {
        uz: 'Contribution Margin, chegirmalar, churn rate va qaysi mijoz/mahsulot segmenti zarar keltirayotganini ajrating.',
        ru: 'Разберите Contribution Margin, скидки, churn rate и убыточные сегменты клиентов или SKU.',
        en: 'Break down Contribution Margin by SKU/cohort, discounting leakage, and retention/churn shifts.',
      },
      sampleAnswer: {
        uz: 'Bitta birlik (unit) darajasida daromaddan o‘zgaruvchan xarajatlarni (COGS, logistika, komissiya, CAC) ayirib Contribution Margin ni chiqaraman. Kohortlar kesimida qaysi oy yoki filialda chegirma oshgani va mijoz ketishi (churn) ko‘payganini dashboardda ko‘rsataman.',
        ru: 'Считаю Contribution Margin на единицу по сегментам и строю когорты по retention и скидкам, чтобы показать, какой канал или SKU уходит в минус.',
        en: 'I compute Contribution Margin per unit across cohorts and SKUs, separating COGS, fulfillment, discounts, and CAC to expose exactly which customer group or product drags down profitability.',
      },
      idealAnswer: {
        uz: '• Unit darajasi: Narx − COGS − Logistika/Komissiya = Contribution Margin.\n• Kohort kesimi: Yangi va eski mijozlar rentabelligini solishtirib, zararli SKU yoki kanallarni ajratib beraman.',
        ru: '• Contribution Margin по единице и сегментам.\n• Сравнение когорт для выявления убыточных каналов/SKU.',
        en: '• Unit Contribution Margin bridge.\n• Cohort profitability comparison to isolate unprofitable channels or SKUs.',
      },
    },
    {
      keywords: ['sql', 'dcf'],
      targetSkill: 'SQL Ma’lumotlar & Moliyaviy Qaror',
      question: {
        uz: 'Yirik ma’lumotlar bazasidan (SQL) moliyaviy hisobot yig‘ishda ma’lumotlar to‘g‘riligini (reconciliation) va formulalar xatosizligini qanday tekshirasiz?',
        ru: 'Как при сборе финансовой отчётности из SQL вы обеспечиваете сверку данных (reconciliation) и отсутствие ошибок в модели?',
        en: 'When pulling financial reporting data from SQL into models, how do you verify data reconciliation and formula integrity?',
      },
      hint: {
        uz: 'Control totals (bosh balans = yakuniy balans), dublikat tekshiruvi, valyuta/sana formatlari va audit checks.',
        ru: 'Контрольные суммы (reconciliation), проверка дублей, единая валюта и встроенные audit checks в Excel.',
        en: 'Use control totals, duplicate/null checks in SQL, consistent FX/date boundaries, and automated balance checks.',
      },
      sampleAnswer: {
        uz: 'SQL so‘rovda NULL, dublikat ID va sana chegaralarini filtrlayman. Keyin yig‘ilgan summani bank ko‘chirmasi yoki buxgalteriya bosh balansi bilan (control total) solishtiraman va Excel modelda barcha tekshiruvlarni `CHECK = 0` qatorida avtomatik nazorat qilaman.',
        ru: 'Проверяю SQL-выгрузку на дубли и NULL, сверяю итоговые суммы с банковскими выписками (reconciliation) и добавляю в модель контрольные проверки `CHECK = 0`.',
        en: 'I guard SQL queries against duplicate joins and NULLs, reconcile aggregate totals against source bank/GL statements, and wire automated `CHECK = 0` integrity flags into every spreadsheet model.',
      },
      idealAnswer: {
        uz: '1) SQL darajasida: `COUNT(DISTINCT id)` va dublikat joinlardan himoya.\n2) Reconciliation: Bank/1C bilan umumiy oborotni 1 tiyingacha solishtirish.\n3) Model nazorati: Aktiv = Passiv + Kapital va kassa qoldig‘i bo‘yicha avtomatik `Error Check` kataklari.',
        ru: '1) SQL-контроль дублей.\n2) Сверка (reconciliation) с выписками и главной книгой.\n3) Автоматические Error Check флаги в модели.',
        en: '1) SQL grain/duplicate checks.\n2) End-to-end GL/bank reconciliation.\n3) Automated spreadsheet balance and error-check flags.',
      },
    },
  ],
};

interface CaseStudyTemplate {
  targetSkill: string;
  hint: Record<Language, string>;
  sampleAnswer: Record<Language, string>;
  expectedKeywords: string[];
  idealAnswer: Record<Language, string>;
}

const CASE_STUDY_BANK: Record<DirectionId, CaseStudyTemplate> = {
  backend: {
    targetSkill: 'Case-Study: Production Incident',
    hint: {
      uz: 'Tashxis qo‘yish, zaxira (rollback/hotfix) va kelajakda takrorlanmaslik (monitoring/test) bosqichlarini ayting.',
      ru: 'Опишите диагностику, быстрое смягчение (rollback/hotfix) и предотвращение повторов (мониторинг/тесты).',
      en: 'Cover triage, mitigation (rollback/hotfix), and post-mortem prevention (alerts/load tests).',
    },
    sampleAnswer: {
      uz: 'Avval loglar va metrikalardan (CPU, DB connections, 5xx) xato manbaini topaman. Agar oxirgi deploy sabab bo‘lsa darhol rollback qilaman, DB connection pool ni tekshiraman va so‘ng post-mortem yozib alert hamda yuklama testini qo‘shaman.',
      ru: 'Сначала проверяю логи и метрики (CPU, DB connections, 5xx). Если причина в последнем релизе — сразу делаю rollback, проверяю pool подключений к БД, затем пишу post-mortem и добавляю алерты и нагрузочные тесты.',
      en: 'First I triage logs and metrics (CPU, DB connections, 5xx). If the latest deploy caused it, I immediately rollback, inspect the DB connection pool, and follow up with a post-mortem, alerts, and load tests.',
    },
    expectedKeywords: ['log', 'rollback', 'metric', 'database', 'pool', 'alert', 'test', 'cpu', 'db'],
    idealAnswer: {
      uz: '1) Triage (5 daqiqa): Grafana/Sentry va DB ulanishlar poolini tekshirish.\n2) Mitigation: Oxirgi relizni rollback qilish yoki rate-limit yoqish.\n3) Root Cause & Prevention: Post-mortem, CI yuklama testi va avtomatik alertlar.',
      ru: '1) Triage (5 мин): Grafana/Sentry и pool соединений БД.\n2) Mitigation: rollback релиза или включение rate-limit.\n3) Prevention: post-mortem, нагрузочные тесты и алерты.',
      en: '1) Triage (5 min): check Grafana/Sentry and DB connection pools.\n2) Mitigation: rollback the release or enable rate limiting.\n3) Prevention: post-mortem, CI load tests, and automated alerts.',
    },
  },
  frontend: {
    targetSkill: 'Case-Study: Production UI Bug',
    hint: {
      uz: 'Brauzer konsoli/Network, reproduksiya, tezkor tuzatish va E2E/unit test qo‘shish haqida gapiring.',
      ru: 'Расскажите про Sentry/Network, воспроизведение бага, Error Boundary, hotfix и регрессионный тест.',
      en: 'Mention Sentry/Network inspection, reproduction, Error Boundary containment, hotfix, and regression tests.',
    },
    sampleAnswer: {
      uz: 'Sentry va Network tab orqali xato kelayotgan endpoint yoki brauzer versiyasini aniqlayman. Error Boundary bilan sahifa oqarib ketishini to‘xtataman, hotfix chiqaraman va ushbu holat uchun avtomatik test yozaman.',
      ru: 'Через Sentry и вкладку Network нахожу проблемный endpoint или версию Safari. Оборачиваю поток в Error Boundary, чтобы не было белого экрана, выпускаю hotfix и добавляю регрессионный тест.',
      en: 'I use Sentry and the Network tab to isolate the failing endpoint or Safari incompatibility. I contain blank screens with an Error Boundary, ship a hotfix, and add a regression test.',
    },
    expectedKeywords: ['sentry', 'network', 'error boundary', 'reproduce', 'hotfix', 'test', 'safari'],
    idealAnswer: {
      uz: '1) Reproduksiya: Sentry stack trace va Network payload ni tekshirish.\n2) Foydalanuvchi himoyasi: Error Boundary orqali oq ekran (WSOD) ni oldini olish.\n3) Fix & Guard: Hotfix reliz + regressiya testi.',
      ru: '1) Воспроизведение: Sentry stack trace и Network payload.\n2) Защита UI: Error Boundary против белого экрана.\n3) Fix & Guard: hotfix релиз и регрессионный тест.',
      en: '1) Reproduce via Sentry stack trace and Network payload.\n2) Contain with an Error Boundary to prevent blank screens.\n3) Ship hotfix + automated regression test.',
    },
  },
  marketing: {
    targetSkill: 'Case-Study: Byudjet Taqsimoti',
    hint: {
      uz: 'Test byudjeti, 2-3 kanal gipotezasi, tez feedback sikli va muvaffaqiyat metrikani belgilang.',
      ru: 'Укажите распределение бюджета по каналам, быстрый цикл тестов и ключевую метрику успеха (CPL/CAC).',
      en: 'Outline budget split across test channels, short feedback loops, and success metrics (CPL/CAC).',
    },
    sampleAnswer: {
      uz: '$1,000 byudjetni 70/30 qoidada taqsimlayman: $700 ni eng ishonchli kanalga (Meta/Telegram Ads) 3 xil kreativ bilan, $300 ni yangi kanal testiga qo‘yaman. 5 kun ichida CPL va malakali lidlar ulushiga qarab g‘olibga byudjetni ko‘chiraman.',
      ru: 'Делю $1,000 по схеме 70/30: $700 в основной канал (Meta/Telegram Ads) с 3 креативами, $300 на тест гипотез. Через 5 дней масштабирую связку с лучшим CPL и качеством лидов.',
      en: 'I split $1,000 70/30: $700 into the highest-intent channel with 3 creative angles, $300 into experiments. After 5 days I shift spend toward the winner based on CPL and qualified lead rate.',
    },
    expectedKeywords: ['test', 'cpl', 'byudjet', 'budget', 'kanal', 'channel', 'kreativ', 'creative', 'cac', 'konversiya', 'бюджет', 'канал'],
    idealAnswer: {
      uz: '1) 70/20/10 taqsimot: asosiy kanal + retargeting + eksperiment.\n2) 5–7 kunlik tezkor sprint va 3 ta kreativ gipoteza.\n3) Qaror: Eng arzon malakali lid (SQL/CAC) bergan bog‘lamaga masshtab berish.',
      ru: '1) Распределение 70/20/10: база + ретаргет + эксперимент.\n2) Короткий спринт 5–7 дней и 3 креативные гипотезы.\n3) Масштабирование связки с лучшим SQL/CAC.',
      en: '1) 70/20/10 split: proven channel + retargeting + experiment.\n2) 5–7 day sprint with 3 creative hooks.\n3) Scale the winning angle based on qualified CPL/CAC.',
    },
  },
  finance: {
    targetSkill: 'Case-Study: Yangi Filial Qarori',
    hint: {
      uz: 'CapEx, Break-even nuqtasi, Payback period va pessimistik ssenariy (stress-test) haqida gapiring.',
      ru: 'Опишите CapEx, точку безубыточности (Break-even), Payback Period и стресс-тест сценарии.',
      en: 'Cover CapEx, break-even volume, payback period, IRR, and downside stress-test scenarios.',
    },
    sampleAnswer: {
      uz: 'Yangi filial uchun boshlang‘ich CapEx, oylik doimiy xarajatlar (ijara, maosh) va kutilayotgan marjani hisoblab Break-even nuqtasini topaman. Optimistik, bazaviy va pessimistik 3 ssenariyda Payback Period 12 oydan oshmasa va IRR yuqori bo‘lsa tavsiya beraman.',
      ru: 'Рассчитываю CapEx, постоянные расходы (OpEx) и маржу для точки безубыточности (Break-even). Строю 3 сценария: если Payback Period до 12 месяцев и IRR выше порога — рекомендую запуск.',
      en: 'I model upfront CapEx, fixed OpEx, and contribution margin to find break-even volume. Across base, upside, and downside scenarios, I greenlight if payback stays under 12 months with strong IRR.',
    },
    expectedKeywords: ['capex', 'break-even', 'payback', 'ssenariy', 'scenario', 'opex', 'irr', 'marja', 'margin', 'foyda', 'сценарий'],
    idealAnswer: {
      uz: '1) Investitsiya (CapEx) va oylik OpEx ni aniq hisoblash.\n2) Break-even savdo hajmi va Payback Period ni aniqlash.\n3) 3 ssenariyli stress-test (agar savdo -25% bo‘lsa ham zarar ko‘rmasligi).',
      ru: '1) Расчёт CapEx и ежемесячного OpEx.\n2) Точка Break-even и Payback Period.\n3) Стресс-тест из 3 сценариев (устойчивость при падении выручки на 25%).',
      en: '1) Quantify CapEx and monthly OpEx.\n2) Compute break-even sales and payback period.\n3) Run a 3-scenario stress test (stays viable even at -25% revenue).',
    },
  },
};

function getPersonaPrefix(persona: PersonaId, lang: Language): string {
  const map: Record<PersonaId, Record<Language, string>> = {
    mentor: {
      uz: 'Ajoyib, keling buni xotirjam ko‘rib chiqamiz:',
      ru: 'Отлично, давайте спокойно разберём этот момент:',
      en: 'Great, let us walk through this together:',
    },
    hr: {
      uz: 'Aniq faktlar va shaxsiy natijangiz asosida javob bering:',
      ru: 'Ответьте структурированно, с фактами и личным вкладом:',
      en: 'Please answer concisely using concrete facts and ownership:',
    },
    techlead: {
      uz: 'Senior darajada chuqurroq kiramiz:',
      ru: 'Копнём глубже на уровне Senior-экспертизы:',
      en: 'Let us go deeper on architecture and edge cases:',
    },
  };
  return map[persona][lang];
}

export function generateInterviewQuestions(
  profile: ParsedResume,
  direction: DirectionId,
  level: DifficultyLevel,
  persona: PersonaId,
  lang: Language,
  excludeQuestions: string[] = []
): InterviewQuestion[] {
  const prefix = getPersonaPrefix(persona, lang);
  const projectPool =
    profile.projects.length > 0 ? profile.projects : [profile.skills.slice(0, 3).join(', ')];
  const randomProjectIdx = Math.floor(Math.random() * projectPool.length);
  const firstProjectFull = projectPool[randomProjectIdx] ?? profile.skills.slice(0, 3).join(', ');
  const firstProjectLabel = truncateWords(firstProjectFull, 64);
  const firstProjectShort = truncateWords(firstProjectFull, 44);
  const topSkills = profile.skills.slice(0, 4).join(', ');

  // Q1: Intro & Experience Defense (rotate framing variations so repeated runs feel fresh)
  const q1Variants: Record<Language, string[]> = {
    uz: [
      `Assalomu alaykum, ${profile.candidateName}! Rezyumengizni ko‘rib chiqdik (${topSkills}). O‘zingiz va ayniqsa "${firstProjectLabel}" loyihasidagi shaxsiy hissangiz haqida 1 daqiqada qisqacha gapirib bering.`,
      `Xush kelibsiz, ${profile.candidateName}! "${firstProjectLabel}" loyihangizdagi eng murakkab texnik yoki amaliy muammo nima edi va uni qanday hal qildingiz?`,
      `Salom, ${profile.candidateName}! Rezyumengizda ${topSkills} ko‘rsatilgan. Agar ertaga yangi loyiha boshlasangiz, "${firstProjectLabel}" tajribasidan qaysi yechimni albatta qayta ishlatar edingiz?`,
    ],
    ru: [
      `Здравствуйте, ${profile.candidateName}! Мы изучили ваше резюме (${topSkills}). Расскажите за 1 минуту о вашем опыте и личном вкладе в проект «${firstProjectLabel}».`,
      `Добро пожаловать, ${profile.candidateName}! Какая задача в проекте «${firstProjectLabel}» оказалась самой сложной и как именно вы её решили?`,
      `Привет, ${profile.candidateName}! В резюме указаны ${topSkills}. Какое решение из проекта «${firstProjectLabel}» вы бы точно перенесли в следующий продакшн-сервис?`,
    ],
    en: [
      `Hello ${profile.candidateName}! We reviewed your resume (${topSkills}). In about a minute, walk us through your experience and your personal ownership in "${firstProjectLabel}".`,
      `Welcome ${profile.candidateName}! What was the toughest challenge you solved on "${firstProjectLabel}", and what measurable result did it produce?`,
      `Hi ${profile.candidateName}! Given your stack (${topSkills}), what architectural decision from "${firstProjectLabel}" would you definitely repeat—or redesign—next time?`,
    ],
  };
  const q1List = q1Variants[lang];
  const q1Fresh = q1List.filter((q) => !excludeQuestions.includes(q));
  const q1Chosen = (q1Fresh.length > 0 ? q1Fresh : q1List)[
    Math.floor(Math.random() * (q1Fresh.length > 0 ? q1Fresh.length : q1List.length))
  ];
  const q1Text: Record<Language, string> = { uz: q1Chosen, ru: q1Chosen, en: q1Chosen };

  const q1: InterviewQuestion = {
    id: 'q1',
    index: 1,
    category: 'intro',
    categoryLabel: {
      uz: '1. Tanishuv & Rezyume himoyasi',
      ru: '1. Знакомство и защита резюме',
      en: '1. Intro & Resume Defense',
    },
    targetSkill: 'Self-Pitch & STAR',
    questionText: q1Text[lang],
    personaNote: prefix,
    hint:
      lang === 'uz'
        ? 'Muammo → Siz qilgan aniq ish → O‘lchanadigan natija (raqam/foiz) tartibida javob bering.'
        : lang === 'ru'
          ? 'Отвечайте по схеме: Задача → Ваши действия → Измеримый результат в цифрах.'
          : 'Structure your pitch as: Context/Problem → Your exact actions → Measurable outcome.',
    sampleAnswer:
      lang === 'uz'
        ? `Men ${topSkills} yo‘nalishida ishlayman. "${firstProjectShort}" loyihasida asosiy modulni noldan yozdim, jarayonni avtomatlashtirdim va natijada tizim tezligini 35% ga oshirdim.`
        : lang === 'ru'
          ? `Я специализируюсь на ${topSkills}. В проекте «${firstProjectShort}» я отвечал за ключевой модуль, оптимизировал процесс и ускорил работу системы на 35%.`
          : `I specialize in ${topSkills}. On "${firstProjectShort}", I owned the core workflow end-to-end, eliminated bottlenecks, and improved system performance by 35%.`,
    expectedKeywords: ['loyiha', 'natija', 'tajriba', 'modul', 'tezlik', 'project', 'result', 'проект', 'результат'],
    idealAnswer:
      lang === 'uz'
        ? '1) Kimman: Yo‘nalish va tajriba muddati.\n2) Loyiha & Rol: “Men aynan X modulini qurdim (jamoa qilganini emas, o‘z hissamni).”\n3) Natija: Raqam bilan yakunlash (masalan: tezlik 3x oshdi yoki xarajat 20% kamaydi).'
        : lang === 'ru'
          ? '1) Кто вы и стек.\n2) Личный вклад в конкретный проект.\n3) Измеримый бизнес- или тех-результат в цифрах.'
          : '1) Role & core stack.\n2) Personal ownership in the flagship project.\n3) Quantified impact (latency, revenue, or efficiency gain).',
  };

  // Q2–Q4: 3 Deep-Dive Questions matched against detected resume skills, deprioritizing recently asked ones
  const bank = DEEP_DIVE_BANK[direction];
  const lowerSkills = profile.skills.map((s) => s.toLowerCase());

  const sortedBank = [...bank].sort((a, b) => {
    const aRecent = excludeQuestions.includes(a.question[lang]) ? -5 : 0;
    const bRecent = excludeQuestions.includes(b.question[lang]) ? -5 : 0;
    const aHits = a.keywords.filter((k) => lowerSkills.includes(k)).length;
    const bHits = b.keywords.filter((k) => lowerSkills.includes(k)).length;
    return bHits + bRecent + Math.random() * 0.6 - (aHits + aRecent + Math.random() * 0.6);
  });

  const deepQuestions: InterviewQuestion[] = sortedBank.slice(0, 3).map((tpl, idx) => ({
    id: `q${idx + 2}`,
    index: idx + 2,
    category: 'technical',
    categoryLabel: {
      uz: `${idx + 2}. Rezyume Deep-Dive`,
      ru: `${idx + 2}. Deep-Dive по резюме`,
      en: `${idx + 2}. Resume Deep-Dive`,
    },
    targetSkill: tpl.targetSkill,
    questionText: tpl.question[lang],
    personaNote: prefix,
    hint: tpl.hint[lang],
    sampleAnswer: tpl.sampleAnswer[lang],
    expectedKeywords: (tpl.answerKeywords ?? tpl.keywords).concat(['test', 'cache', 'index', 'metric', 'error', 'star', 'kesh', 'indeks', 'natija']),
    idealAnswer: tpl.idealAnswer[lang],
  }));

  // Q5: Case-study tailored to level & direction
  const caseTemplate = CASE_STUDY_BANK[direction];
  const caseQuestionMap: Record<DirectionId, Record<Language, string>> = {
    backend: {
      uz: `Yakuniy case-study (${level.toUpperCase()}): Juma kuni kechqurun production serverda 502/504 xatolar ko‘payib, foydalanuvchilar tizimga kira olmayapti. Birinchi 15 daqiqada qanday qadamlar tashlaysiz?`,
      ru: `Финальный кейс (${level.toUpperCase()}): В пятницу вечером в production резко выросли ошибки 502/504. Ваши действия в первые 15 минут?`,
      en: `Final Case Study (${level.toUpperCase()}): On Friday evening, production starts spiking with 502/504 errors. What are your exact steps in the first 15 minutes?`,
    },
    frontend: {
      uz: `Yakuniy case-study (${level.toUpperCase()}): Yangi relizdan keyin iOS Safari foydalanuvchilarining 20% ida to‘lov sahifasi oq ekran (crash) bermoqda. Muammoni qanday to‘xtatasiz va tuzatasiz?`,
      ru: `Финальный кейс (${level.toUpperCase()}): После релиза у 20% пользователей iOS Safari страница оплаты падает в белый экран. Ваши действия?`,
      en: `Final Case Study (${level.toUpperCase()}): Right after a deploy, 20% of iOS Safari users hit a blank white screen on checkout. How do you contain and fix it?`,
    },
    marketing: {
      uz: `Yakuniy case-study (${level.toUpperCase()}): Yangi mahsulotni bozorga chiqarish uchun sizga bor-yo‘g‘i $1,000 test byudjeti va 7 kun berildi. Birinchi lidlarni olish uchun qanday reja tuzasiz?`,
      ru: `Финальный кейс (${level.toUpperCase()}): На тест нового продукта дали бюджет $1,000 и 7 дней. Как вы распределите бюджет и проверите гипотезы?`,
      en: `Final Case Study (${level.toUpperCase()}): You have a $1,000 test budget and 7 days to validate customer acquisition for a new launch. How do you allocate and measure it?`,
    },
    finance: {
      uz: `Yakuniy case-study (${level.toUpperCase()}): Kompaniya ikkinchi filialni ochish uchun $50,000 investitsiya kiritmoqchi. Qaysi 4 ta moliyaviy ko‘rsatkichni hisoblab “Ha” yoki “Yo‘q” deysiz?`,
      ru: `Финальный кейс (${level.toUpperCase()}): Компания планирует вложить $50,000 в открытие нового филиала. По каким 4 финансовым метрикам вы дадите вердикт?`,
      en: `Final Case Study (${level.toUpperCase()}): Leadership wants to invest $50,000 into a new branch. Which 4 financial metrics determine your go/no-go decision?`,
    },
  };

  const q5: InterviewQuestion = {
    id: 'q5',
    index: 5,
    category: 'case',
    categoryLabel: {
      uz: '5. Amaliy Case-Study',
      ru: '5. Практический кейс',
      en: '5. Practical Case Study',
    },
    targetSkill: caseTemplate.targetSkill,
    questionText: caseQuestionMap[direction][lang],
    personaNote: prefix,
    hint: caseTemplate.hint[lang],
    sampleAnswer: caseTemplate.sampleAnswer[lang],
    expectedKeywords: caseTemplate.expectedKeywords,
    idealAnswer: caseTemplate.idealAnswer[lang],
  };

  return [q1, ...deepQuestions, q5];
}

export function evaluateAnswer(
  question: InterviewQuestion,
  userAnswer: string,
  persona: PersonaId,
  lang: Language
): AnswerEvaluation {
  const clean = userAnswer.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const lower = clean.toLowerCase();

  const matchedKeywords = question.expectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const missingKeywords = question.expectedKeywords
    .filter((kw) => !lower.includes(kw.toLowerCase()))
    .slice(0, 3);

  // Compute balanced 1..10 score based on depth, structure, metrics, and keyword accuracy
  let score = 4.2;
  if (words.length >= 12) score += 1.2;
  if (words.length >= 25) score += 1.2;
  if (words.length >= 40) score += 0.6;
  if (matchedKeywords.length >= 1) score += 1.0;
  if (matchedKeywords.length >= 2) score += 0.9;
  if (matchedKeywords.length >= 3) score += 0.7;
  if (/\d+|%|ms|soniya|sek|x\b/i.test(clean)) score += 0.6; // Concrete metrics bonus
  if (/birinchi|keyin|natija|avval|1\)|2\)|first|then|result|сначала|затем|итог/i.test(clean)) {
    score += 0.5; // Structured flow bonus
  }

  // Persona calibration: Strict HR & Senior Tech Lead grade slightly tougher
  if (persona === 'hr' || persona === 'techlead') {
    score -= 0.3;
  }

  const finalScore = Math.max(2, Math.min(10, Math.round(score * 10) / 10));

  const strengths: string[] = [];
  const mistakes: string[] = [];

  if (words.length >= 22) {
    strengths.push(
      lang === 'uz'
        ? 'Javob yetarlicha batafsil va tushuntirishga boy.'
        : lang === 'ru'
          ? 'Достаточно подробный и развёрнутый ответ.'
          : 'Detailed explanation with solid context.'
    );
  } else {
    mistakes.push(
      lang === 'uz'
        ? 'Javob biroz qisqa — intervyuda qadam-baqadam misol bilan kengaytirish kerak.'
        : lang === 'ru'
          ? 'Ответ слишком краткий — стоит раскрыть шаги и примеры.'
          : 'Answer is brief — expand with concrete step-by-step reasoning.'
    );
  }

  if (matchedKeywords.length >= 2) {
    strengths.push(
      lang === 'uz'
        ? `Asosiy atamalar to‘g‘ri ishlatildi (${matchedKeywords.slice(0, 3).join(', ')}).`
        : lang === 'ru'
          ? `Использованы ключевые понятия (${matchedKeywords.slice(0, 3).join(', ')}).`
          : `Strong domain terminology (${matchedKeywords.slice(0, 3).join(', ')}).`
    );
  } else {
    mistakes.push(
      lang === 'uz'
        ? `Muhim texnik/kasbiy tushunchalar yetishmadi (masalan: ${missingKeywords.join(', ') || question.targetSkill}).`
        : lang === 'ru'
          ? `Не хватило ключевых терминов (${missingKeywords.join(', ') || question.targetSkill}).`
          : `Missing key domain terms (e.g., ${missingKeywords.join(', ') || question.targetSkill}).`
    );
  }

  if (/\d+|%/.test(clean)) {
    strengths.push(
      lang === 'uz'
        ? 'Aniq raqam va o‘lchovlar keltirilgani ishonchni oshirdi.'
        : lang === 'ru'
          ? 'Приведены конкретные цифры и метрики.'
          : 'Concrete metrics/numbers strengthen credibility.'
    );
  } else {
    mistakes.push(
      lang === 'uz'
        ? 'Natijani raqam yoki foizda ko‘rsating (masalan: vaqt, konversiya, yuklama).'
        : lang === 'ru'
          ? 'Добавьте измеримый результат в цифрах или процентах.'
          : 'Quantify your impact with metrics (latency, %, or revenue).'
    );
  }

  if (strengths.length === 0) {
    strengths.push(
      lang === 'uz'
        ? 'Savolning asosiy mazmuniga to‘g‘ridan-to‘g‘ri javob berishga harakat qilindi.'
        : lang === 'ru'
          ? 'Ответ сфокусирован на сути вопроса.'
          : 'Attempted to address the core question directly.'
    );
  }

  const personaReplies: Record<PersonaId, Record<Language, string>> = {
    mentor: {
      uz:
        finalScore >= 7.5
          ? 'Juda yaxshi yondashuv! Asosiy fikrni aniq ushladingiz, keling keyingi savolga o‘tamiz.'
          : 'Yaxshi urinish! Yakuniy hisobotda Ideal javob shablonini ko‘rsangiz, yanada kuchliroq chiqadi.',
      ru:
        finalScore >= 7.5
          ? 'Отличный ход мыслей! Переходим к следующему вопросу.'
          : 'Хорошая попытка! В финальном отчёте покажем, как усилить ответ по шаблону.',
      en:
        finalScore >= 7.5
          ? 'Nice work! You hit the core reasoning cleanly — let us move to the next one.'
          : 'Good effort! In the final report, check the Ideal Answer blueprint to sharpen this further.',
    },
    hr: {
      uz:
        finalScore >= 7.5
          ? 'Qabul qilindi. Tuzilma aniq, davom etamiz.'
          : 'Qabul qilindi, lekin STAR bo‘yicha natijani aniqroq ko‘rsatish kerak bo‘ladi.',
      ru:
        finalScore >= 7.5
          ? 'Принято. Структура понятная, идём дальше.'
          : 'Принято, но не хватает чёткого результата по STAR.',
      en:
        finalScore >= 7.5
          ? 'Noted. Clear structure — moving on.'
          : 'Noted, though I would expect sharper STAR outcome metrics here.',
    },
    techlead: {
      uz:
        finalScore >= 7.5
          ? 'Yaxshi, muhandislik mantiqi bor. Keyingi savolda chuqurroq tekshiramiz.'
          : 'Tushunarli, lekin production holatida detallar muhim. Keyingisiga o‘tamiz.',
      ru:
        finalScore >= 7.5
          ? 'Неплохо, логика верная. Проверим следующий аспект.'
          : 'Понятно, но в production важны детали. Идём дальше.',
      en:
        finalScore >= 7.5
          ? 'Solid engineering reasoning. Let us probe the next area.'
          : 'Understood, though production systems require deeper edge-case handling.',
    },
  };

  return {
    questionId: question.id,
    userAnswer: clean,
    score: finalScore,
    personaReply: personaReplies[persona][lang],
    strengths,
    mistakes: finalScore >= 9.5 ? [] : mistakes,
    coachingTip: question.hint,
    matchedKeywords,
    missingKeywords,
  };
}

export function buildFinalReport(
  questions: InterviewQuestion[],
  evaluations: AnswerEvaluation[],
  durationSeconds: number
): FinalReport {
  const avg =
    evaluations.length > 0
      ? Math.round((evaluations.reduce((sum, e) => sum + e.score, 0) / evaluations.length) * 10) / 10
      : 0;

  const techEvals = evaluations.filter((_, i) => i >= 1 && i <= 3);
  const techAvg =
    techEvals.length > 0
      ? Math.round((techEvals.reduce((s, e) => s + e.score, 0) / techEvals.length) * 10) / 10
      : avg;

  const q1Score = evaluations[0]?.score ?? avg;
  const q5Score = evaluations[evaluations.length - 1]?.score ?? avg;

  const rubric: RubricScores = {
    technicalDepth: techAvg,
    starStructure: Math.min(10, Math.round(((q1Score + q5Score) / 2) * 10) / 10),
    resumeDefense: Math.min(10, Math.round(((q1Score * 0.4 + techAvg * 0.6)) * 10) / 10),
    communicationClarity: avg,
  };

  const readinessTone: FinalReport['readinessTone'] =
    avg >= 7.8 ? 'emerald' : avg >= 5.8 ? 'blue' : 'amber';

  const readinessLabel: Record<Language, string> =
    avg >= 7.8
      ? {
          uz: 'Intervyuga tayyor (Strong Candidate)',
          ru: 'Готов к интервью (Strong Candidate)',
          en: 'Interview Ready (Strong Candidate)',
        }
      : avg >= 5.8
        ? {
            uz: 'Yaxshi baza — STAR va detallarni kuchaytirish kerak',
            ru: 'Хорошая база — стоит усилить STAR и детали',
            en: 'Solid Base — Refine STAR & Depth',
          }
        : {
            uz: 'Mashq zarur — Ideal javoblarni o‘rganib qayta urining',
            ru: 'Нужна практика — изучите Идеальные ответы',
            en: 'Needs Practice — Study Ideal Answers',
          };

  const topStrengths = Array.from(new Set(evaluations.flatMap((e) => e.strengths))).slice(0, 4);
  const improvementPlan = Array.from(new Set(evaluations.flatMap((e) => e.mistakes))).slice(0, 4);

  return {
    overallScore: avg,
    readinessLabel,
    readinessTone,
    rubric,
    topStrengths,
    improvementPlan,
    evaluations,
    questions,
    durationSeconds,
  };
}
