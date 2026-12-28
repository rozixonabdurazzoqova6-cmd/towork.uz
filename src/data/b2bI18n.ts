import type { Language } from '../types/interview';
import type { ProfessionTrack } from '../types/platform';

export const TRACK_LABELS: Record<ProfessionTrack, Record<Language, string>> = {
  it_software: {
    uz: 'IT & Software Development',
    ru: 'IT и Разработка ПО',
    en: 'IT & Software Development',
  },
  marketing_smm: {
    uz: 'Digital Marketing & SMM',
    ru: 'Digital-маркетинг и SMM',
    en: 'Digital Marketing & SMM',
  },
  sales_support: {
    uz: 'Sales & Customer Support',
    ru: 'Продажи и Поддержка',
    en: 'Sales & Customer Support',
  },
  finance_accounting: {
    uz: 'Finance & Accounting',
    ru: 'Финансы и Учёт',
    en: 'Finance & Accounting',
  },
  ui_ux: {
    uz: 'UI/UX Design',
    ru: 'UI/UX Дизайн',
    en: 'UI/UX Design',
  },
};

export interface B2bDict {
  slogan: string;
  demoBanner: string;
  landing: {
    nav: {
      tracks: string;
      how: string;
      pricing: string;
      faq: string;
      login: string;
      dashboard: string;
      admin: string;
      candidate: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      subtitle: string;
      ctaCompany: string;
      ctaDemo: string;
      cardBadge: string;
      cardTitle: string;
      cardSubtitle: string;
      cardFooter: string;
    };
    stats: { label: string; value: string }[];
    problemSolution: {
      heading: string;
      subheading: string;
      problemTitle: string;
      problems: string[];
      solutionTitle: string;
      solutions: string[];
    };
    howItWorks: {
      heading: string;
      subheading: string;
      steps: { step: string; title: string; desc: string }[];
    };
    capabilities: {
      pill: string;
      heading: string;
      subheading: string;
      cards: { number: string; title: string; desc: string }[];
    };
    tracks: {
      pill: string;
      heading: string;
      subheading: string;
      voiceBadge: string;
      items: { id: ProfessionTrack; desc: string; skills: string }[];
    };
    assessment: {
      badge: string;
      heading: string;
      subheading: string;
      note: string;
      rubric: { label: string; points: number }[];
    };
    benefits: {
      heading: string;
      items: { title: string; desc: string }[];
    };
    pricing: {
      pill: string;
      heading: string;
      subheading: string;
      perMonth: string;
      custom: string;
      popular: string;
      cta: string;
      paymentNote: string;
      plans: {
        id: 'starter' | 'professional' | 'enterprise';
        name: string;
        price: string;
        desc: string;
        features: string[];
      }[];
    };
    faq: {
      heading: string;
      items: { q: string; a: string }[];
    };
    footerDesc: string;
  };
  dashboard: {
    tabs: {
      overview: string;
      vacancies: string;
      candidates: string;
      ai_interviews: string;
      analytics: string;
      settings: string;
    };
    newVacancy: string;
    trySimulator: string;
    backLanding: string;
    logout: string;
    kpis: {
      totalVacancies: string;
      activeVacancies: string;
      totalCandidates: string;
      inProgress: string;
      completed: string;
      recommended: string;
    };
    onboardingTitle: string;
    onboardingSteps: string[];
    funnelTitle: string;
    recentActivity: string;
    copyLink: string;
    copied: string;
    inviteCandidate: string;
    compareSelected: string;
    exportCsv: string;
    allVacancies: string;
    allStatuses: string;
    searchPlaceholder: string;
    noResults: string;
    decisionLabel: string;
    saveDecision: string;
    hrNotePlaceholder: string;
    evidenceLabel: string;
    strengthsLabel: string;
    improvementsLabel: string;
    humanLoopNote: string;
    billingTitle: string;
    teamTitle: string;
    auditTitle: string;
    companyProfileTitle: string;
    saveProfile: string;
    resetDemo: string;
    createVacancyModal: {
      title: string;
      jobTitle: string;
      track: string;
      level: string;
      description: string;
      skills: string;
      deadline: string;
      maxCandidates: string;
      voiceToggle: string;
      rubricTitle: string;
      submit: string;
      cancel: string;
    };
    inviteModal: {
      title: string;
      vacancy: string;
      fullName: string;
      email: string;
      phone: string;
      submit: string;
    };
  };
  admin: {
    heading: string;
    subheading: string;
    companiesCount: string;
    vacanciesCount: string;
    candidatesCount: string;
    aiStatus: string;
    approve: string;
    suspend: string;
    globalLogs: string;
  };
  invitePage: {
    badge: string;
    rulesTitle: string;
    rules: string[];
    durationLabel: string;
    startBtn: string;
    backBtn: string;
    voiceNotice: string;
  };
  roles: {
    company_admin: string;
    candidate: string;
    super_admin: string;
    companyNameLabel: string;
    companyNamePlaceholder: string;
    quickHrDemo: string;
    quickCandDemo: string;
    quickAdminDemo: string;
  };
}

export const B2B_I18N: Record<Language, B2bDict> = {
  uz: {
    slogan: 'Hire by Skills. Not by CV.',
    demoBanner: 'Demo / Lokal rejim — ma’lumotlar brauzeringizda saqlanadi (Supabase/PostgreSQL keyingi bosqichda ulanadi).',
    landing: {
      nav: {
        tracks: 'Yo‘nalishlar',
        how: 'Qanday ishlaydi',
        pricing: 'Tariflar',
        faq: 'FAQ',
        login: 'Kirish',
        dashboard: 'HR Kabinet',
        admin: 'Super Admin',
        candidate: 'Baholash oynasi',
      },
      hero: {
        eyebrow: 'B2B AI TALENT ASSESSMENT & RECRUITMENT PLATFORM',
        title: 'Xodimlarni rezyumesiga emas, haqiqiy salohiyatiga qarab tanlang.',
        subtitle:
          'ToWork AI yordamida nomzodlarning amaliy bilimlari, kasbiy ko‘nikmalari va real ish vaziyatlaridagi qobiliyatlarini shaffof 100 ballik tizimda baholang.',
        ctaCompany: 'Kompaniya sifatida boshlash',
        ctaDemo: 'Platformani demo ko‘rish',
        cardBadge: 'AI Assessment • 100 ballik rubrika',
        cardTitle: 'Senior Python Backend Engineer',
        cardSubtitle: 'Jasur Karimov • Dalillarga asoslangan baholash namunasi',
        cardFooter: 'Yakuniy ishga qabul qarorini doimo HR mutaxassisi qabul qiladi.',
      },
      stats: [
        { label: 'SHIOR', value: 'Hire by Skills' },
        { label: 'YO‘NALISHLAR', value: '5 ta kasbiy soha' },
        { label: 'BAHOLASH', value: '100 ball + dalillar' },
        { label: 'TILLAR', value: 'UZ / RU / EN' },
      ],
      problemSolution: {
        heading: 'Nega an’anaviy rezyume tanlovi ishlamayapti?',
        subheading: 'Kompaniyalar har bir bo‘sh o‘rinda vaqt, byudjet va kuchli nomzodlarni yo‘qotmoqda.',
        problemTitle: 'HR duch kelayotgan muammolar',
        problems: [
          'Rezyume va diplom insonning haqiqiy amaliy bilimini ko‘rsatmaydi.',
          'Yuzlab nomzodlarni qo‘lda saralash haftalab vaqt oladi.',
          'HR texnik yoki tor soha bilimlarini har doim baholay olmaydi.',
          'Oddiy testlar real ish vaziyatlarini ochib bermaydi.',
        ],
        solutionTitle: 'ToWork AI yechimi',
        solutions: [
          'Lavozimga mos individual amaliy topshiriqlar va case-studylar.',
          'Ovozli AI simulyator (mijoz bilan muzokara va e’tirozlarni yopish).',
          '100 ballik shaffof, dalillarga asoslangan baholash hisoboti.',
          '2–4 nomzodni bir xil mezonlarda yonma-yon taqqoslash.',
        ],
      },
      howItWorks: {
        heading: 'ToWork qanday ishlaydi?',
        subheading: 'Vakansiya yaratishdan yakuniy tavsiyagacha — 4 ta sodda qadam.',
        steps: [
          { step: '01', title: 'Vakansiya yarating', desc: 'Lavozim, ko‘nikmalar va 100 ballik baholash mezonlari og‘irligini belgilang.' },
          { step: '02', title: 'AI topshiriq tayyorlaydi', desc: 'Har bir lavozim uchun real ish vaziyatiga yaqin topshiriq va savollar generatsiya qilinadi.' },
          { step: '03', title: 'Nomzodlarni taklif qiling', desc: 'Maxsus havolani yuboring — nomzodlar bepul va ro‘yxatdan o‘tishsiz qulay kiradi.' },
          { step: '04', title: 'Taqqoslang va tanlang', desc: 'Dalilli natijalarni ko‘ring, nomzodlarni solishtiring va yakuniy qarorni HR qabul qiladi.' },
        ],
      },
      capabilities: {
        pill: 'Platforma imkoniyatlari',
        heading: 'HR jamoalari uchun yagona tizim',
        subheading: 'Recruitment jarayonini tez, adolatli va o‘lchanadigan tizimga aylantiring.',
        cards: [
          { number: '01', title: 'HR Dashboard & Analitika', desc: 'Barcha vakansiyalar, nomzodlar voronkasi, o‘rtacha ballar va CSV/PDF hisobotlar bir joyda.' },
          { number: '02', title: 'AI Task Generator', desc: 'HR vakansiyani kiritishi bilan AI amaliy debugging, case-study va topshiriqlar tayyorlaydi.' },
          { number: '03', title: 'Voice AI Simulyator', desc: 'Sales va Support uchun jonli ovozli e’tirozlar simulyatsiyasi (faqat javob mazmuni baholanadi).' },
          { number: '04', title: 'Xavfsiz & Adolatli', desc: 'PII maskalash, rozilik bilan yozish, kamsitishsiz rubrika va audit loglari.' },
        ],
      },
      tracks: {
        pill: '5 ta asosiy yo‘nalish',
        heading: 'Kasbiy yo‘nalishlar va simulyatsiyalar',
        subheading: 'Har bir soha uchun alohida amaliy topshiriq muhiti va baholash mezonlari.',
        voiceBadge: 'Voice AI',
        items: [
          { id: 'it_software', desc: 'Frontend, Backend, debugging, API arxitektura va xavfsiz kod sifati.', skills: 'React • TS • Python • FastAPI • SQL' },
          { id: 'marketing_smm', desc: 'Voronka, budjet taqsimoti, target auditoriya, ROAS, CAC va LTV tahlili.', skills: 'Meta Ads • GA4 • A/B Test • Strategy' },
          { id: 'sales_support', desc: 'Mijoz bilan muloqot, e’tirozlarga javob berish va B2B muzokaralar.', skills: 'Objections • SPIN • Closing • Voice AI' },
          { id: 'finance_accounting', desc: 'P&L, Cash Flow, moliyaviy xatolarni topish va Excel/SQL tahlil.', skills: 'P&L • Cash Flow • Excel • Reconciliation' },
          { id: 'ui_ux', desc: 'UX muammo auditi, UI komponent tizimi va dizayn qarorlarini himoya qilish.', skills: 'Figma • UX Audit • Systems • Prototypes' },
        ],
      },
      assessment: {
        badge: 'Shaffof AI Assessment Engine',
        heading: '100 ballik sozlanadigan baholash mezonlari',
        subheading: 'HR har bir vakansiya uchun kompetensiya og‘irligini o‘zi belgilaydi. AI har bir ballni dalil bilan tushuntiradi.',
        note: 'AI jinsi, yoshi, millati, aksenti yoki nutq tezligiga qarab baholamaydi — faqat kasbiy javob mazmuni tahlil qilinadi.',
        rubric: [
          { label: 'Texnik / Kasbiy bilim', points: 30 },
          { label: 'Amaliy topshiriq', points: 30 },
          { label: 'Muammoni yechish', points: 20 },
          { label: 'Kasbiy muloqot', points: 10 },
          { label: 'Tahliliy fikrlash', points: 10 },
        ],
      },
      benefits: {
        heading: 'Kompaniyalar uchun asosiy afzalliklar',
        items: [
          { title: '5x tezroq saralash', desc: 'Dastlabki texnik va amaliy tekshiruv avtomatlashadi — HR faqat kuchli nomzodlar bilan gaplashadi.' },
          { title: 'Adolatli taqqoslash', desc: 'Har bir nomzod aynan bir xil topshiriq va 100 ballik rubrika asosida baholanadi.' },
          { title: 'To‘liq shaffoflik', desc: 'Har bir xulosa ostida nomzod javobidan olingan aniq dalil va inson nazorati mavjud.' },
        ],
      },
      pricing: {
        pill: 'B2B SaaS Tariflar',
        heading: 'Kompaniyangiz hajmiga mos tarif',
        subheading: 'Nomzodlar baholashdan har doim bepul o‘tadi. Tariflar Payme va Click integratsiyasiga tayyor.',
        perMonth: '/ oy',
        custom: 'Kelishilgan',
        popular: 'Tavsiya etiladi',
        cta: 'Tanlash',
        paymentNote: 'To‘lov tizimlari: Payme / Click / Shartnoma (keyingi bosqichda ulanadi).',
        plans: [
          {
            id: 'starter',
            name: 'Starter',
            price: '$49',
            desc: 'Kichik biznes va startap jamoalari uchun.',
            features: ['3 ta faol vakansiya', '50 ta baholash / oy', 'Asosiy HR analitika', '2 ta HR a’zosi'],
          },
          {
            id: 'professional',
            name: 'Professional',
            price: '$149',
            desc: 'Faol yollash olib borayotgan kompaniyalar uchun.',
            features: ['15 ta faol vakansiya', '300 ta baholash / oy', 'Voice AI simulyator', 'CSV/PDF hisobotlar va taqqoslash'],
          },
          {
            id: 'enterprise',
            name: 'Enterprise',
            price: 'Custom',
            desc: 'Yirik korxonalar va HR agentliklari uchun.',
            features: ['Cheksiz vakansiya & keng limit', 'Maxsus API va ATS integratsiya', 'Kengaytirilgan audit & SLA', 'Individual onboarding'],
          },
        ],
      },
      faq: {
        heading: 'Ko‘p beriladigan savollar',
        items: [
          { q: 'Nomzodlar pul to‘laydimi?', a: 'Yo‘q. Platforma B2B SaaS modelida ishlaydi — nomzodlar kompaniya yuborgan taklif havolasi orqali bepul baholanadi.' },
          { q: 'AI yakuniy ishga qabul qarorini o‘zi qabul qiladimi?', a: 'Yo‘q. AI dalillar va ballar bilan tavsiya beradi; yakuniy qarorni (Tavsiya / Kutish / Rad etish) doimo HR mutaxassisi kiritadi.' },
          { q: 'Demo rejimda qanday sinab ko‘rish mumkin?', a: '“Platformani demo ko‘rish” tugmasi orqali tayyor HR Admin kabinetiga kirib, vakansiya yaratish, taqqoslash va hisobotlarni ko‘rishingiz mumkin.' },
          { q: 'Ovozli AI aksent yoki ovoz ohangiga qarab baholaydimi?', a: 'Yo‘q. Baholash faqat lavozimga tegishli javob mazmuni va oldindan belgilangan mezonlar asosida amalga oshiriladi.' },
        ],
      },
      footerDesc: 'Algorix Team • B2B AI-Powered Talent Assessment & Recruitment Platform. Ma’lumotlar demo rejimda brauzerda saqlanadi.',
    },
    dashboard: {
      tabs: {
        overview: 'Boshqaruv paneli',
        vacancies: 'Vakansiyalar',
        candidates: 'Nomzodlar',
        ai_interviews: 'AI Suhbatlar',
        analytics: 'Analitika',
        settings: 'Sozlamalar & Tarif',
      },
      newVacancy: 'Yangi vakansiya',
      trySimulator: 'Nomzod simulyatori',
      backLanding: 'Bosh sahifa',
      logout: 'Chiqish',
      kpis: {
        totalVacancies: 'Jami vakansiyalar',
        activeVacancies: 'Faol vakansiyalar',
        totalCandidates: 'Jami nomzodlar',
        inProgress: 'Jarayondagilar',
        completed: 'Yakunlanganlar',
        recommended: 'Tavsiya etilgan',
      },
      onboardingTitle: 'HR Onboarding — 6 qadamli ishga tushirish',
      onboardingSteps: [
        'Kompaniya ma’lumotlarini tekshirish',
        'HR profili va jamoa sozlamalari',
        'Birinchi vakansiyani yaratish',
        '100 ballik baholash mezonlarini tanlash',
        'AI topshiriqlarini tasdiqlash',
        'Nomzodlarga taklif havolasi yuborish',
      ],
      funnelTitle: 'Baholash voronkasi',
      recentActivity: 'So‘nggi faoliyatlar & Audit',
      copyLink: 'Taklif havolasi',
      copied: 'Nusxalandi!',
      inviteCandidate: 'Nomzod taklif qilish',
      compareSelected: 'Taqqoslash',
      exportCsv: 'CSV eksport',
      allVacancies: 'Barcha vakansiyalar',
      allStatuses: 'Barcha holatlar',
      searchPlaceholder: 'Ism yoki email bo‘yicha qidirish...',
      noResults: 'Filtrga mos nomzod topilmadi.',
      decisionLabel: 'HR qarori (Human-in-the-loop)',
      saveDecision: 'Qarorni saqlash',
      hrNotePlaceholder: 'HR izohi (masalan: Tech Lead suhbatiga chaqirilsin)...',
      evidenceLabel: 'Dalil:',
      strengthsLabel: 'Kuchli tomonlar',
      improvementsLabel: 'Rivojlantirish nuqtalari',
      humanLoopNote: 'AI faqat tavsiya beradi — yakuniy qarorni HR mutaxassisi tasdiqlaydi.',
      billingTitle: 'Joriy obuna va limitlar',
      teamTitle: 'HR jamoasi',
      auditTitle: 'Xavfsizlik va Audit logi',
      companyProfileTitle: 'Kompaniya profili',
      saveProfile: 'Saqlash',
      resetDemo: 'Demo ma’lumotlarni tiklash',
      createVacancyModal: {
        title: 'Yangi vakansiya yaratish',
        jobTitle: 'Lavozim nomi',
        track: 'Kasbiy yo‘nalish',
        level: 'Tajriba darajasi',
        description: 'Lavozim tavsifi',
        skills: 'Talab qilinadigan ko‘nikmalar (vergul bilan)',
        deadline: 'Baholash muddati (kun)',
        maxCandidates: 'Nomzodlar limiti',
        voiceToggle: 'Voice AI ovozli simulyatsiyasini yoqish',
        rubricTitle: '100 ballik baholash mezonlari',
        submit: 'Vakansiya va AI topshiriq yaratish',
        cancel: 'Bekor qilish',
      },
      inviteModal: {
        title: 'Nomzodni taklif qilish',
        vacancy: 'Vakansiya',
        fullName: 'Ism-familiya',
        email: 'Email manzil',
        phone: 'Telefon (ixtiyoriy)',
        submit: 'Taklif havolasini yaratish',
      },
    },
    admin: {
      heading: 'Super Admin Boshqaruv Markazi',
      subheading: 'Barcha kompaniyalar, obunalar, limitlar va server AI holatini nazorat qilish.',
      companiesCount: 'Kompaniyalar',
      vacanciesCount: 'Jami vakansiyalar',
      candidatesCount: 'Jami nomzodlar',
      aiStatus: 'Gemini Server API',
      approve: 'Tasdiqlash',
      suspend: 'To‘xtatish',
      globalLogs: 'Umumiy platforma audit loglari',
    },
    invitePage: {
      badge: 'Nomzod Baholash Taklifi',
      rulesTitle: 'Baholash qoidalari va shaffoflik',
      rules: [
        'Barcha savol va topshiriqlar oldindan belgilangan 100 ballik mezonlar bo‘yicha baholanadi.',
        'Boshqa nomzodlarning natijalari va kompaniyaning maxfiy ma’lumotlari yopiq.',
        'AI faqat javoblaringiz mazmunini tahlil qiladi — ovoz ohangi yoki aksent baholanmaydi.',
        'Yakuniy natijaga nisbatan izoh yoki e’tiroz bildirish huquqingiz mavjud.',
      ],
      durationLabel: 'Tavsiya etilgan vaqt',
      startBtn: 'Baholashni boshlash',
      backBtn: 'Bosh sahifaga qaytish',
      voiceNotice: 'Ovozli rejimdan foydalanilsa, mikrofon ruxsati alohida so‘raladi.',
    },
    roles: {
      company_admin: 'Kompaniya / HR',
      candidate: 'Nomzod',
      super_admin: 'Super Admin',
      companyNameLabel: 'Kompaniya nomi',
      companyNamePlaceholder: 'Masalan: Algorix Digital LLC',
      quickHrDemo: 'HR Admin Demo',
      quickCandDemo: 'Nomzod Demo',
      quickAdminDemo: 'Super Admin Demo',
    },
  },
  ru: {
    slogan: 'Hire by Skills. Not by CV.',
    demoBanner: 'Демо / Локальный режим — данные сохраняются в браузере (Supabase/PostgreSQL подключается на следующем этапе).',
    landing: {
      nav: {
        tracks: 'Направления',
        how: 'Как работает',
        pricing: 'Тарифы',
        faq: 'FAQ',
        login: 'Войти',
        dashboard: 'HR Кабинет',
        admin: 'Super Admin',
        candidate: 'Оценка',
      },
      hero: {
        eyebrow: 'B2B AI TALENT ASSESSMENT & RECRUITMENT PLATFORM',
        title: 'Выбирайте сотрудников по реальному потенциалу, а не по резюме.',
        subtitle:
          'Оценивайте практические знания, профессиональные навыки и решения реальных рабочих задач с помощью ToWork AI по прозрачной 100-балльной системе.',
        ctaCompany: 'Начать как компания',
        ctaDemo: 'Смотреть демо платформы',
        cardBadge: 'AI Assessment • 100 баллов',
        cardTitle: 'Senior Python Backend Engineer',
        cardSubtitle: 'Жасур Каримов • Пример оценки с доказательствами',
        cardFooter: 'Финальное решение о найме всегда принимает HR-специалист.',
      },
      stats: [
        { label: 'СЛОГАН', value: 'Hire by Skills' },
        { label: 'НАПРАВЛЕНИЯ', value: '5 сфер' },
        { label: 'ОЦЕНКА', value: '100 баллов + факты' },
        { label: 'ЯЗЫКИ', value: 'UZ / RU / EN' },
      ],
      problemSolution: {
        heading: 'Почему отбор только по резюме больше не работает?',
        subheading: 'Компании теряют время, бюджет и сильных специалистов на ручной проверке.',
        problemTitle: 'Проблемы HR-команд',
        problems: [
          'Резюме и диплом не отражают реальные практические навыки.',
          'Ручной отбор сотен кандидатов занимает недели.',
          'HR не всегда может оценить глубокие технические знания.',
          'Обычные тесты не проверяют реальные рабочие ситуации.',
        ],
        solutionTitle: 'Решение ToWork AI',
        solutions: [
          'Индивидуальные практические задания и кейсы под каждую роль.',
          'Голосовой AI-симулятор (переговоры и работа с возражениями).',
          'Прозрачный 100-балльный отчёт с доказательствами из ответов.',
          'Сравнение 2–4 кандидатов по единым критериям.',
        ],
      },
      howItWorks: {
        heading: 'Как работает ToWork?',
        subheading: 'От создания вакансии до рекомендации — 4 понятных шага.',
        steps: [
          { step: '01', title: 'Создайте вакансию', desc: 'Укажите роль, навыки и веса 100-балльных критериев оценки.' },
          { step: '02', title: 'AI готовит задания', desc: 'Генерируются реалистичные кейсы и практические задачи под должность.' },
          { step: '03', title: 'Пригласите кандидатов', desc: 'Отправьте ссылку — кандидаты проходят оценку бесплатно.' },
          { step: '04', title: 'Сравните и выберите', desc: 'Изучите отчёт с доказательствами и примите взвешенное HR-решение.' },
        ],
      },
      capabilities: {
        pill: 'Возможности платформы',
        heading: 'Единая система для HR-команд',
        subheading: 'Превратите найм в быстрый, справедливый и измеримый процесс.',
        cards: [
          { number: '01', title: 'HR Dashboard и Аналитика', desc: 'Вакансии, воронка кандидатов, средние баллы и CSV/PDF отчёты.' },
          { number: '02', title: 'AI Task Generator', desc: 'Практические задания, debugging и кейсы создаются автоматически под роль.' },
          { number: '03', title: 'Voice AI Симулятор', desc: 'Живые переговоры для Sales и Support (оценивается только смысл ответов).' },
          { number: '04', title: 'Безопасность и честность', desc: 'Маскирование PII, согласие на запись, без дискриминации и с аудит-логом.' },
        ],
      },
      tracks: {
        pill: '5 основных направлений',
        heading: 'Профессиональные направления',
        subheading: 'Отдельная среда заданий и критерии оценки для каждой профессии.',
        voiceBadge: 'Voice AI',
        items: [
          { id: 'it_software', desc: 'Frontend, Backend, debugging, API-архитектура и качество кода.', skills: 'React • TS • Python • FastAPI • SQL' },
          { id: 'marketing_smm', desc: 'Воронка, распределение бюджета, ROAS, CAC и LTV.', skills: 'Meta Ads • GA4 • A/B Test • Strategy' },
          { id: 'sales_support', desc: 'Общение с клиентами, работа с возражениями и B2B-переговоры.', skills: 'Objections • SPIN • Closing • Voice AI' },
          { id: 'finance_accounting', desc: 'P&L, Cash Flow, поиск ошибок и анализ Excel/SQL.', skills: 'P&L • Cash Flow • Excel • Reconciliation' },
          { id: 'ui_ux', desc: 'UX-аудит, дизайн-системы и защита продуктовых решений.', skills: 'Figma • UX Audit • Systems • Prototypes' },
        ],
      },
      assessment: {
        badge: 'Прозрачный AI Assessment Engine',
        heading: 'Настраиваемая 100-балльная шкала',
        subheading: 'HR сам задаёт вес каждой компетенции. AI объясняет балл фактами из ответа.',
        note: 'AI не оценивает пол, возраст, национальность, акцент или темп речи — только содержание ответа.',
        rubric: [
          { label: 'Профессиональные знания', points: 30 },
          { label: 'Практическое задание', points: 30 },
          { label: 'Решение проблем', points: 20 },
          { label: 'Деловая коммуникация', points: 10 },
          { label: 'Аналитическое мышление', points: 10 },
        ],
      },
      benefits: {
        heading: 'Преимущества для компаний',
        items: [
          { title: 'В 5 раз быстрее отбор', desc: 'Первичная оценка автоматизирована — HR общается только с сильными.' },
          { title: 'Честное сравнение', desc: 'Каждый кандидат оценивается по единым задачам и рубрике.' },
          { title: 'Полная прозрачность', desc: 'Каждый балл подкреплён доказательством и контролем человека.' },
        ],
      },
      pricing: {
        pill: 'B2B SaaS Тарифы',
        heading: 'Тариф под размер вашей компании',
        subheading: 'Кандидаты проходят оценку бесплатно. Готовность к Payme и Click.',
        perMonth: '/ мес',
        custom: 'По запросу',
        popular: 'Рекомендуем',
        cta: 'Выбрать',
        paymentNote: 'Провайдеры оплаты: Payme / Click / Договор (подключение на этапе биллинга).',
        plans: [
          { id: 'starter', name: 'Starter', price: '$49', desc: 'Для малого бизнеса и стартапов.', features: ['3 активные вакансии', '50 оценок / мес', 'Базовая аналитика', '2 HR-пользователя'] },
          { id: 'professional', name: 'Professional', price: '$149', desc: 'Для активно растущих команд.', features: ['15 активных вакансий', '300 оценок / мес', 'Voice AI симулятор', 'CSV/PDF отчёты и сравнение'] },
          { id: 'enterprise', name: 'Enterprise', price: 'Custom', desc: 'Для корпораций и HR-агентств.', features: ['Расширенные лимиты', 'API и интеграции', 'Расширенный аудит и SLA', 'Индивидуальный запуск'] },
        ],
      },
      faq: {
        heading: 'Частые вопросы',
        items: [
          { q: 'Платят ли кандидаты?', a: 'Нет. ToWork работает по модели B2B SaaS — кандидаты проходят оценку бесплатно по приглашению.' },
          { q: 'Принимает ли AI финальное решение о найме?', a: 'Нет. AI даёт оценку с доказательствами, финальное решение всегда остаётся за HR.' },
          { q: 'Как попробовать демо-кабинет?', a: 'Нажмите «Смотреть демо платформы», чтобы открыть HR-кабинет с готовыми вакансиями и отчётами.' },
          { q: 'Влияет ли акцент или тембр голоса на балл?', a: 'Нет. Оценивается исключительно смысл ответа по заранее заданным критериям.' },
        ],
      },
      footerDesc: 'Algorix Team • B2B AI-Powered Talent Assessment & Recruitment Platform. Демо-данные хранятся локально в браузере.',
    },
    dashboard: {
      tabs: {
        overview: 'Дашборд',
        vacancies: 'Вакансии',
        candidates: 'Кандидаты',
        ai_interviews: 'AI Интервью',
        analytics: 'Аналитика',
        settings: 'Настройки и Тариф',
      },
      newVacancy: 'Новая вакансия',
      trySimulator: 'Симулятор кандидата',
      backLanding: 'На главную',
      logout: 'Выйти',
      kpis: {
        totalVacancies: 'Всего вакансий',
        activeVacancies: 'Активные',
        totalCandidates: 'Всего кандидатов',
        inProgress: 'В процессе',
        completed: 'Завершены',
        recommended: 'Рекомендованы',
      },
      onboardingTitle: 'HR Onboarding — 6 шагов запуска',
      onboardingSteps: [
        'Проверить профиль компании',
        'Настроить HR-команду',
        'Создать первую вакансию',
        'Настроить 100-балльную шкалу',
        'Утвердить AI-задания',
        'Отправить приглашения кандидатам',
      ],
      funnelTitle: 'Воронка оценки',
      recentActivity: 'Последние события и аудит',
      copyLink: 'Ссылка-приглашение',
      copied: 'Скопировано!',
      inviteCandidate: 'Пригласить кандидата',
      compareSelected: 'Сравнить',
      exportCsv: 'Экспорт CSV',
      allVacancies: 'Все вакансии',
      allStatuses: 'Все статусы',
      searchPlaceholder: 'Поиск по имени или email...',
      noResults: 'Кандидаты не найдены.',
      decisionLabel: 'Решение HR (Human-in-the-loop)',
      saveDecision: 'Сохранить решение',
      hrNotePlaceholder: 'Комментарий HR...',
      evidenceLabel: 'Доказательство:',
      strengthsLabel: 'Сильные стороны',
      improvementsLabel: 'Точки роста',
      humanLoopNote: 'AI только рекомендует — финальное решение принимает HR.',
      billingTitle: 'Текущая подписка и лимиты',
      teamTitle: 'HR-команда',
      auditTitle: 'Журнал аудита и безопасности',
      companyProfileTitle: 'Профиль компании',
      saveProfile: 'Сохранить',
      resetDemo: 'Сбросить демо-данные',
      createVacancyModal: {
        title: 'Создать новую вакансию',
        jobTitle: 'Название должности',
        track: 'Направление',
        level: 'Уровень опыта',
        description: 'Описание роли',
        skills: 'Требуемые навыки (через запятую)',
        deadline: 'Срок оценки (дней)',
        maxCandidates: 'Лимит кандидатов',
        voiceToggle: 'Включить Voice AI симуляцию',
        rubricTitle: '100-балльные критерии',
        submit: 'Создать вакансию и задания',
        cancel: 'Отмена',
      },
      inviteModal: {
        title: 'Пригласить кандидата',
        vacancy: 'Вакансия',
        fullName: 'ФИО',
        email: 'Email',
        phone: 'Телефон (необязательно)',
        submit: 'Создать приглашение',
      },
    },
    admin: {
      heading: 'Центр управления Super Admin',
      subheading: 'Контроль компаний, подписок, лимитов и статуса серверного AI.',
      companiesCount: 'Компании',
      vacanciesCount: 'Вакансии',
      candidatesCount: 'Кандидаты',
      aiStatus: 'Gemini Server API',
      approve: 'Одобрить',
      suspend: 'Приостановить',
      globalLogs: 'Глобальный аудит-лог платформы',
    },
    invitePage: {
      badge: 'Приглашение на оценку',
      rulesTitle: 'Правила и прозрачность оценки',
      rules: [
        'Задания оцениваются по заранее известной 100-балльной шкале.',
        'Данные других кандидатов полностью скрыты.',
        'AI анализирует только смысл ответов — акцент и тон голоса не оцениваются.',
        'Вы можете оставить комментарий или апелляцию по итогам.',
      ],
      durationLabel: 'Рекомендуемое время',
      startBtn: 'Начать оценку',
      backBtn: 'На главную',
      voiceNotice: 'Для голосового режима запрашивается явное разрешение микрофона.',
    },
    roles: {
      company_admin: 'Компания / HR',
      candidate: 'Кандидат',
      super_admin: 'Super Admin',
      companyNameLabel: 'Название компании',
      companyNamePlaceholder: 'Например: Algorix Digital LLC',
      quickHrDemo: 'HR Admin Демо',
      quickCandDemo: 'Кандидат Демо',
      quickAdminDemo: 'Super Admin Демо',
    },
  },
  en: {
    slogan: 'Hire by Skills. Not by CV.',
    demoBanner: 'Demo / Local mode — data persists in your browser (Supabase/PostgreSQL connects in the next backend phase).',
    landing: {
      nav: {
        tracks: 'Tracks',
        how: 'How it works',
        pricing: 'Pricing',
        faq: 'FAQ',
        login: 'Sign in',
        dashboard: 'HR Console',
        admin: 'Super Admin',
        candidate: 'Assessment',
      },
      hero: {
        eyebrow: 'B2B AI TALENT ASSESSMENT & RECRUITMENT PLATFORM',
        title: 'Hire people for real potential, not just a resume.',
        subtitle:
          'Assess practical skills, role competencies, and real-world job performance with ToWork AI using a transparent 100-point rubric.',
        ctaCompany: 'Start as a Company',
        ctaDemo: 'Explore Live Demo',
        cardBadge: 'AI Assessment • 100-pt Rubric',
        cardTitle: 'Senior Python Backend Engineer',
        cardSubtitle: 'Jasur Karimov • Evidence-backed evaluation sample',
        cardFooter: 'Final hiring decisions are always made by a human HR reviewer.',
      },
      stats: [
        { label: 'TAGLINE', value: 'Hire by Skills' },
        { label: 'PROFESSIONS', value: '5 core tracks' },
        { label: 'SCORING', value: '100 pts + evidence' },
        { label: 'LANGUAGES', value: 'UZ / RU / EN' },
      ],
      problemSolution: {
        heading: 'Why resume-only hiring fails modern teams',
        subheading: 'Companies lose weeks, budget, and top talent to manual screening.',
        problemTitle: 'Hiring Challenges',
        problems: [
          'Resumes and degrees do not reflect real hands-on ability.',
          'Screening hundreds of applicants manually takes weeks.',
          'HR teams cannot always evaluate deep technical skills alone.',
          'Static quizzes miss real-world problem-solving performance.',
        ],
        solutionTitle: 'The ToWork AI Solution',
        solutions: [
          'Role-specific practical tasks and realistic work simulations.',
          'Voice AI simulator for sales, negotiation, and support scenarios.',
          'Transparent 100-point evaluation reports backed by answer evidence.',
          'Side-by-side candidate comparison on identical rubrics.',
        ],
      },
      howItWorks: {
        heading: 'How ToWork Works',
        subheading: 'From vacancy setup to evidence-backed shortlist in 4 steps.',
        steps: [
          { step: '01', title: 'Create a Vacancy', desc: 'Set role requirements, skills, and custom 100-point rubric weights.' },
          { step: '02', title: 'Generate Practical Tasks', desc: 'AI drafts realistic tasks and case studies aligned to the role.' },
          { step: '03', title: 'Invite Candidates', desc: 'Share a unique link — candidates complete assessments free of charge.' },
          { step: '04', title: 'Compare & Decide', desc: 'Review evidence, compare top candidates, and submit your HR decision.' },
        ],
      },
      capabilities: {
        pill: 'Platform Capabilities',
        heading: 'One Operating System for Hiring Teams',
        subheading: 'Turn recruitment into a fast, fair, and measurable workflow.',
        cards: [
          { number: '01', title: 'HR Dashboard & Analytics', desc: 'Vacancies, hiring funnels, competency charts, and CSV/PDF exports.' },
          { number: '02', title: 'AI Task Generator', desc: 'Tailored debugging, practical tasks, and business case studies per role.' },
          { number: '03', title: 'Voice AI Simulator', desc: 'Live customer role-play for Sales & Support (content-only grading).' },
          { number: '04', title: 'Privacy & Fairness', desc: 'PII masking, explicit consent, bias-free rubrics, and full audit logs.' },
        ],
      },
      tracks: {
        pill: '5 Core Tracks',
        heading: 'Role Simulations & Assessments',
        subheading: 'Dedicated practical environments and rubrics for each profession.',
        voiceBadge: 'Voice AI',
        items: [
          { id: 'it_software', desc: 'Frontend, Backend, debugging, API architecture, and security.', skills: 'React • TS • Python • FastAPI • SQL' },
          { id: 'marketing_smm', desc: 'Growth funnels, budget allocation, ROAS, CAC, and LTV.', skills: 'Meta Ads • GA4 • A/B Test • Strategy' },
          { id: 'sales_support', desc: 'Discovery calls, objection handling, and B2B negotiation.', skills: 'Objections • SPIN • Closing • Voice AI' },
          { id: 'finance_accounting', desc: 'P&L, Cash Flow gaps, reconciliation, and Excel/SQL analysis.', skills: 'P&L • Cash Flow • Excel • Reconciliation' },
          { id: 'ui_ux', desc: 'UX audits, design systems, and defending product decisions.', skills: 'Figma • UX Audit • Systems • Prototypes' },
        ],
      },
      assessment: {
        badge: 'Explainable AI Assessment Engine',
        heading: 'Customizable 100-Point Rubric',
        subheading: 'HR sets competency weights per role. AI backs every score with concrete evidence.',
        note: 'AI never grades gender, age, nationality, accent, or speaking speed — only job-relevant content.',
        rubric: [
          { label: 'Technical / Domain Knowledge', points: 30 },
          { label: 'Practical Task', points: 30 },
          { label: 'Problem Solving', points: 20 },
          { label: 'Communication', points: 10 },
          { label: 'Analytical Thinking', points: 10 },
        ],
      },
      benefits: {
        heading: 'Why Companies Choose ToWork',
        items: [
          { title: '5x Faster Shortlisting', desc: 'Automate practical screening so HR focuses only on qualified finalists.' },
          { title: 'Fair Side-by-Side Comparison', desc: 'Evaluate every candidate on identical tasks and weighted criteria.' },
          { title: 'Audit-Ready Transparency', desc: 'Every score shows clear evidence and supports human-in-the-loop review.' },
        ],
      },
      pricing: {
        pill: 'B2B SaaS Plans',
        heading: 'Plans Built for Growing Teams',
        subheading: 'Candidates always test free. Ready for Payme & Click billing providers.',
        perMonth: '/ mo',
        custom: 'Custom',
        popular: 'Most Popular',
        cta: 'Choose plan',
        paymentNote: 'Payment gateways: Payme / Click / Invoicing (connected in billing phase).',
        plans: [
          { id: 'starter', name: 'Starter', price: '$49', desc: 'For small businesses and startups.', features: ['3 active vacancies', '50 assessments / mo', 'Core HR analytics', '2 HR seats'] },
          { id: 'professional', name: 'Professional', price: '$149', desc: 'For actively hiring companies.', features: ['15 active vacancies', '300 assessments / mo', 'Voice AI simulator', 'CSV/PDF exports & comparison'] },
          { id: 'enterprise', name: 'Enterprise', price: 'Custom', desc: 'For enterprises and staffing agencies.', features: ['Expanded limits', 'API & ATS integrations', 'Extended audit logs & SLA', 'Dedicated onboarding'] },
        ],
      },
      faq: {
        heading: 'Frequently Asked Questions',
        items: [
          { q: 'Do candidates pay anything?', a: 'No. ToWork is a B2B SaaS platform — invited candidates complete assessments for free.' },
          { q: 'Does AI make the final hiring decision?', a: 'No. AI provides scores and evidence; a human HR reviewer always makes the final call.' },
          { q: 'How do I explore the HR demo?', a: 'Click “Explore Live Demo” to open the pre-populated HR dashboard with vacancies and reports.' },
          { q: 'Does accent or voice tone affect scoring?', a: 'No. Only job-relevant content and pre-defined rubric criteria are evaluated.' },
        ],
      },
      footerDesc: 'Algorix Team • B2B AI-Powered Talent Assessment & Recruitment Platform. Demo data is stored locally in your browser.',
    },
    dashboard: {
      tabs: {
        overview: 'Overview',
        vacancies: 'Vacancies',
        candidates: 'Candidates',
        ai_interviews: 'AI Interviews',
        analytics: 'Analytics',
        settings: 'Settings & Billing',
      },
      newVacancy: 'New Vacancy',
      trySimulator: 'Candidate Simulator',
      backLanding: 'Home',
      logout: 'Sign out',
      kpis: {
        totalVacancies: 'Total Vacancies',
        activeVacancies: 'Active',
        totalCandidates: 'Total Candidates',
        inProgress: 'In Progress',
        completed: 'Completed',
        recommended: 'Recommended',
      },
      onboardingTitle: 'HR Onboarding — 6 Steps to Launch',
      onboardingSteps: [
        'Verify company profile',
        'Set up HR team members',
        'Create your first vacancy',
        'Customize 100-pt rubric weights',
        'Approve AI-generated tasks',
        'Share candidate invite links',
      ],
      funnelTitle: 'Assessment Funnel',
      recentActivity: 'Recent Activity & Audit',
      copyLink: 'Copy invite link',
      copied: 'Copied!',
      inviteCandidate: 'Invite Candidate',
      compareSelected: 'Compare',
      exportCsv: 'Export CSV',
      allVacancies: 'All vacancies',
      allStatuses: 'All statuses',
      searchPlaceholder: 'Search by name or email...',
      noResults: 'No candidates match the filters.',
      decisionLabel: 'HR Decision (Human-in-the-loop)',
      saveDecision: 'Save Decision',
      hrNotePlaceholder: 'Add HR review note...',
      evidenceLabel: 'Evidence:',
      strengthsLabel: 'Strengths',
      improvementsLabel: 'Growth Areas',
      humanLoopNote: 'AI only recommends — final hiring decisions belong to HR.',
      billingTitle: 'Subscription & Usage Limits',
      teamTitle: 'HR Team Members',
      auditTitle: 'Security & Audit Logs',
      companyProfileTitle: 'Company Profile',
      saveProfile: 'Save Changes',
      resetDemo: 'Reset Demo Data',
      createVacancyModal: {
        title: 'Create New Vacancy',
        jobTitle: 'Job Title',
        track: 'Profession Track',
        level: 'Experience Level',
        description: 'Role Description',
        skills: 'Required Skills (comma separated)',
        deadline: 'Assessment Deadline (days)',
        maxCandidates: 'Candidate Limit',
        voiceToggle: 'Enable Voice AI role-play simulation',
        rubricTitle: '100-Point Rubric Weights',
        submit: 'Create Vacancy & Tasks',
        cancel: 'Cancel',
      },
      inviteModal: {
        title: 'Invite Candidate',
        vacancy: 'Vacancy',
        fullName: 'Full Name',
        email: 'Email',
        phone: 'Phone (optional)',
        submit: 'Create Invite',
      },
    },
    admin: {
      heading: 'Super Admin Control Center',
      subheading: 'Manage companies, subscriptions, platform usage, and server AI health.',
      companiesCount: 'Companies',
      vacanciesCount: 'Total Vacancies',
      candidatesCount: 'Total Candidates',
      aiStatus: 'Gemini Server API',
      approve: 'Approve',
      suspend: 'Suspend',
      globalLogs: 'Global Platform Audit Logs',
    },
    invitePage: {
      badge: 'Candidate Assessment Invite',
      rulesTitle: 'Assessment Rules & Fairness',
      rules: [
        'All tasks are scored transparently against a 100-point role rubric.',
        'Other candidates’ data and internal HR notes remain strictly confidential.',
        'AI evaluates answer content only — never voice tone or accent.',
        'You can request human review or submit feedback on your result.',
      ],
      durationLabel: 'Estimated duration',
      startBtn: 'Start Assessment',
      backBtn: 'Back to Home',
      voiceNotice: 'Microphone permission is requested explicitly for Voice AI tasks.',
    },
    roles: {
      company_admin: 'Company / HR',
      candidate: 'Candidate',
      super_admin: 'Super Admin',
      companyNameLabel: 'Company Name',
      companyNamePlaceholder: 'e.g. Algorix Digital LLC',
      quickHrDemo: 'HR Admin Demo',
      quickCandDemo: 'Candidate Demo',
      quickAdminDemo: 'Super Admin Demo',
    },
  },
};
