import type { Language } from '../types/interview';

export interface Translations {
  brandTag: string;
  steps: {
    1: string;
    2: string;
    3: string;
    4: string;
  };
  hero: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    previewLabel: string;
    previewResumeTag: string;
    previewQuestion: string;
    previewCoachingBadge: string;
    previewCoachingText: string;
  };
  differentiators: {
    heading: string;
    subheading: string;
    items: {
      title: string;
      desc: string;
    }[];
  };
  setup: {
    heading: string;
    subheading: string;
    directionLabel: string;
    difficultyLabel: string;
    personaLabel: string;
    startBtn: string;
    mvpBadge: string;
  };
  pipeline: {
    heading: string;
    steps: {
      step: string;
      title: string;
      desc: string;
    }[];
  };
  footer: {
    teamTitle: string;
    teamDesc: string;
    mvpNote: string;
  };
  resume: {
    back: string;
    heading: string;
    subheading: string;
    dropTitle: string;
    dropSubtitle: string;
    dropLimit: string;
    sampleBtn: string;
    manualToggleShow: string;
    manualToggleHide: string;
    manualPlaceholder: string;
    manualAnalyzeBtn: string;
    errorInvalidType: string;
    errorTooLarge: string;
    errorEmptyPdf: string;
    errorEmptyText: string;
    securityTitle: string;
    securityDesc: string;
    phonesMasked: string;
    emailsMasked: string;
    addressesMasked: string;
    skillsTitle: string;
    projectsTitle: string;
    jsonToggle: string;
    maskedTextTitle: string;
    startInterviewBtn: string;
    noResumeHint: string;
    parsingLabel: string;
    analyzingAi: string;
    aiVerifiedBadge: string;
    generatingQuestions: string;
    errorNotResume: string;
    warningNotResumeTitle: string;
    warningChecklist: string;
  };
  interview: {
    questionOf: string;
    elapsed: string;
    contextTitle: string;
    targetSkillLabel: string;
    detectedProjectsLabel: string;
    hintToggle: string;
    demoFillBtn: string;
    inputPlaceholder: string;
    sendBtn: string;
    wordsLabel: string;
    minWordsHint: string;
    thinkingText: string;
    buildingReportTitle: string;
    buildingReportDesc: string;
    exitBtn: string;
    hintPrefix: string;
    piiMaskedBadge: string;
    skillsHeading: string;
    aiPoweredBadge: string;
  };
  report: {
    heading: string;
    subheading: string;
    overallTitle: string;
    outOfTen: string;
    durationLabel: string;
    rubricTitle: string;
    rubricLabels: {
      technicalDepth: string;
      starStructure: string;
      resumeDefense: string;
      communicationClarity: string;
    };
    strengthsTitle: string;
    improvementsTitle: string;
    coachingTitle: string;
    yourAnswerLabel: string;
    mistakesLabel: string;
    idealAnswerLabel: string;
    printBtn: string;
    downloadJsonBtn: string;
    tryPersonaBtn: string;
    restartBtn: string;
  };
  auth: {
    navLogin: string;
    navLogout: string;
    backHome: string;
    poweredBy: string;
    heroTitleStart: string;
    heroTitleHighlight: string;
    heroSubtitle: string;
    features: {
      title: string;
      subtitle: string;
    }[];
    petStatus: {
      idle: string;
      shy: string;
      peek: string;
      happy: string;
    };
    loginTab: string;
    registerTab: string;
    loginHeading: string;
    loginSubheading: string;
    registerHeading: string;
    registerSubheading: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    rememberMe: string;
    forgotPassword: string;
    forgotHint: string;
    submitLogin: string;
    submitRegister: string;
    orDivider: string;
    quickDemoBtn: string;
    guestAccessBtn: string;
    successMessage: string;
    noAccountPrompt: string;
    noAccountAction: string;
    hasAccountPrompt: string;
    hasAccountAction: string;
    errors: {
      nameRequired: string;
      invalidEmail: string;
      passwordTooShort: string;
      emailExists: string;
      invalidCredentials: string;
    };
  };
  guestLanding: {
    nav: {
      about: string;
      tracks: string;
      process: string;
      faq: string;
      enterApp: string;
      login: string;
      logout: string;
      home: string;
    };
    hero: {
      eyebrow: string;
      titleLine1: string;
      titleLine2: string;
      startBtn: string;
      loginBtn: string;
    };
    stats: {
      label: string;
      value: string;
    }[];
    benefits: {
      pill: string;
      heading: string;
      subheading: string;
      cards: {
        number: string;
        title: string;
        desc: string;
      }[];
    };
    tracksSection: {
      pill: string;
      heading: string;
      subheading: string;
      startTrackBtn: string;
    };
    processSection: {
      heading: string;
      subheading: string;
    };
    faqSection: {
      heading: string;
      items: {
        q: string;
        a: string;
      }[];
    };
    ctaBanner: {
      heading: string;
      subheading: string;
      startBtn: string;
      loginBtn: string;
    };
  };
}

export const I18N: Record<Language, Translations> = {
  uz: {
    brandTag: 'AI Interview Coach • MVP v1.0',
    steps: {
      1: '1. Yo‘nalish',
      2: '2. Rezyume',
      3: '3. Intervyu',
      4: '4. Tahlil',
    },
    hero: {
      badge: 'Algorix Team • EdTech / HRTech',
      titleStart: 'Rezyumengiz asosida real texnik va HR intervyularda ',
      titleHighlight: 'ishonch bilan o‘ting',
      subtitle:
        'PDF rezyumengizni yuklang — AI loyihalaringiz va texnologiyalaringizni chuqur tahlil qilib, 5 ta maqsadli savol beradi, xatolarni ko‘rsatadi va har bir savolga Ideal javob shablonini o‘rgatadi.',
      ctaPrimary: 'Intervyuni boshlash',
      ctaSecondary: 'Qanday ishlaydi?',
      previewLabel: 'Jonli Deep-Dive Savol Namunasi',
      previewResumeTag: 'PDF Rezyume → JSON Profil: PostgreSQL, FastAPI, Redis',
      previewQuestion:
        '“Rezyumengizda PostgreSQL bilan ishlaganingizni yozibsiz. 1 million qatorli jadvalda so‘rov sekinlashsa, qanday qadamlar bilan optimizatsiya qilasiz?”',
      previewCoachingBadge: 'Active Coaching (STAR + Texnik)',
      previewCoachingText:
        'EXPLAIN ANALYZE → B-Tree/Composite indeks → N+1 muammosini yechish → Redis keshlash.',
    },
    differentiators: {
      heading: 'Nega oddiy ChatGPT emas, aynan towork.uz?',
      subheading: 'Umumiy savollar o‘rniga rezyumengizga bog‘langan tuzilgan baholash va coaching tizimi.',
      items: [
        {
          title: 'Rezyume Deep-Dive Tahlil',
          desc: 'Rezyumengiz tizimli JSON profilga ajratiladi va AI aynan siz yozgan loyiha hamda texnologiyalarni “kovlab” chuqur savollar beradi.',
        },
        {
          title: 'O‘rgatuvchi Rejim (Active Coaching)',
          desc: 'Har bir javobdan keyin shunchaki ball emas, balki HR va Senior muhandis kutgan aniq javob shabloni (STAR metodi va texnik asos) beriladi.',
        },
        {
          title: 'Xavfsizlik va Ko‘p Tillilik',
          desc: 'Telefon, email va manzillar avtomatik maskalanadi (PII Filter). O‘zbek, rus va ingliz tillarida mahalliy bozor rubrikasi ishlaydi.',
        },
      ],
    },
    setup: {
      heading: 'Intervyu sozlamalarini tanlang',
      subheading: 'Yo‘nalish, qiyinlik darajasi va suhbatdosh personasini belgilang — keyingi qadamda rezyume yuklanadi.',
      directionLabel: '1. Yo‘nalishni tanlang',
      difficultyLabel: '2. Qiyinlik darajasi',
      personaLabel: '3. Suhbatdosh personasi (AI xarakteri)',
      startBtn: 'Davom etish: Rezyume yuklash',
      mvpBadge: 'MVP v1.0 • 5 AI savol',
    },
    pipeline: {
      heading: '4 qadamda intervyuga to‘liq tayyorgarlik',
      steps: [
        { step: '01', title: 'Yo‘nalish va Persona', desc: 'Backend, Frontend, Marketing yoki Moliya hamda AI suhbatdosh xarakterini tanlash.' },
        { step: '02', title: 'PDF + PII Himoyasi', desc: 'Max 5MB PDF tekshiruvi, matn ajratish va shaxsiy raqamlarni avtomatik maskalash.' },
        { step: '03', title: '5 ta Chuqur Savol', desc: 'Tanishuv, rezyumedagi loyihalar bo‘yicha 3 ta texnik savol va 1 ta real case-study.' },
        { step: '04', title: 'Xatolar va Ideal Javob', desc: '10 ballik rubrika, zaif nuqtalar tahlili va har bir savol uchun mukammal javob.' },
      ],
    },
    footer: {
      teamTitle: 'Algorix Team — towork.uz',
      teamDesc:
        'PM & Tech Lead: Azizbek Abdunazarov (Axi) • Speaker & Research: @Baraka_bob, @durigul, r • Creator & Dev: @arozixon, @Madon_0111 • QA & Security: @Ravshanbe_6',
      mvpNote: 'MVP v1.0 • Vercel Deployment Ready • Local Privacy-First PII Masking',
    },
    resume: {
      back: 'Sozlamalarga qaytish',
      heading: 'PDF yoki DOCX rezyumeni yuklang',
      subheading: 'Fayl xavfsiz tekshiriladi, shaxsiy ma’lumotlar maskalanadi va loyihalar JSON profilga ajratiladi.',
      dropTitle: 'PDF yoki DOCX rezyumeni shu yerga tashlang yoki tanlang',
      dropSubtitle: '.pdf va .docx formatlar qabul qilinadi • Matn brauzerning o‘zida xavfsiz o‘qiladi',
      dropLimit: 'Maksimal hajm: 5 MB (Security Layer)',
      sampleBtn: 'Namuna rezyumeni 1 klikda yuklash',
      manualToggleShow: 'Yoki matnni qo‘lda kiritish / tahrirlash',
      manualToggleHide: 'Matn oynasini yopish',
      manualPlaceholder: 'Rezyume matnini shu yerga joylashtiring (tajriba, texnologiyalar, loyihalar)...',
      manualAnalyzeBtn: 'Matnni tahlil qilish',
      errorInvalidType: 'Xavfsizlik cheklovi: Faqat .pdf yoki .docx formatdagi fayllar qabul qilinadi.',
      errorTooLarge: 'Xavfsizlik cheklovi: Fayl hajmi 5 MB dan oshmasligi kerak.',
      errorEmptyPdf: 'Fayldan matn avtomatik ajratilmadi (skaner/rasmli PDF yoki himoyalangan fayl bo‘lishi mumkin). Iltimos, matnni qo‘lda kiriting yoki namuna rezyumeni ishlating.',
      errorEmptyText: 'Iltimos, rezyume matnini kiriting (kamida 30 ta belgi).',
      securityTitle: 'PII Masking & Xavfsizlik Qatlami Faol',
      securityDesc: 'Uchinchi tomonga chiqib ketishini oldini olish uchun shaxsiy kontaktlar avtomatik yashirildi:',
      phonesMasked: 'Telefon',
      emailsMasked: 'Email',
      addressesMasked: 'Manzil',
      skillsTitle: 'Aniqlangan ko‘nikmalar (Skills)',
      projectsTitle: 'Aniqlangan loyihalar va tajriba',
      jsonToggle: 'Tizimli JSON profilni ko‘rish',
      maskedTextTitle: 'Maskalangan matn ko‘rinishi',
      startInterviewBtn: 'Jonli AI Intervyuni boshlash',
      noResumeHint: 'Intervyuni boshlash uchun PDF / DOCX yuklang, matn kiriting yoki namuna rezyume tugmasini bosing.',
      parsingLabel: 'Fayl o‘qilmoqda va tahlil qilinmoqda...',
      analyzingAi: 'AI rezyumeni tekshirmoqda va tahlil qilmoqda...',
      aiVerifiedBadge: 'AI tasdiqlangan',
      generatingQuestions: 'Gemini AI rezyumengiz asosida noyob savollar tuzmoqda...',
      errorNotResume: 'Yuklangan fayl haqiqiy rezyume emas. Iltimos, tajriba, ko‘nikma va loyihalar yozilgan CV yuklang.',
      warningNotResumeTitle: 'Diqqat! Yuklangan fayl rezyume emas',
      warningChecklist: 'Haqiqiy rezyumeda ism-familiya, ko‘nikmalar (Skills), loyihalar yoki ish tajribasi bo‘lishi kerak.',
    },
    interview: {
      questionOf: 'Savol',
      elapsed: 'Vaqt',
      contextTitle: 'Rezyume Konteksti',
      targetSkillLabel: 'Tekshirilayotgan ko‘nikma:',
      detectedProjectsLabel: 'Rezyumedagi loyihalar:',
      hintToggle: 'Maslahat (Hint)',
      demoFillBtn: 'Demo javobni to‘ldirish',
      inputPlaceholder: 'Javobingizni aniq, tizimli va misollar bilan yozing (Ctrl+Enter yuboradi)...',
      sendBtn: 'Javobni yuborish',
      wordsLabel: 'so‘z',
      minWordsHint: 'Kamida 4 ta so‘z bilan javob bering',
      thinkingText: 'AI javobingizni tahlil qilmoqda...',
      buildingReportTitle: 'Yakuniy Coaching Hisoboti tayyorlanmoqda',
      buildingReportDesc: '5 ta javob 10 ballik rubrika, STAR tuzilmasi va texnik chuqurlik bo‘yicha baholanmoqda...',
      exitBtn: 'Intervyuni tugatish',
      hintPrefix: 'Maslahat:',
      piiMaskedBadge: 'PII himoyalangan',
      skillsHeading: 'Ko‘nikmalar',
      aiPoweredBadge: 'Gemini AI',
    },
    report: {
      heading: 'Yakuniy Intervyu Tahlili va Active Coaching',
      subheading: 'Har bir javobingiz tahlil qilindi. Quyida ballar, xatolar va Ideal javob shablonlari keltirilgan.',
      overallTitle: 'Umumiy natija',
      outOfTen: '/ 10',
      durationLabel: 'Intervyu davomiyligi',
      rubricTitle: '4 ta mezon bo‘yicha baho (Rubric)',
      rubricLabels: {
        technicalDepth: 'Texnik / Kasbiy chuqurlik',
        starStructure: 'STAR va tizimli javob',
        resumeDefense: 'Rezyumeni himoya qilish',
        communicationClarity: 'Muloqot aniqligi',
      },
      strengthsTitle: 'Kuchli tomonlaringiz',
      improvementsTitle: 'Rivojlantirish kerak bo‘lgan nuqtalar',
      coachingTitle: 'Savolma-savol tahlil va Ideal javoblar',
      yourAnswerLabel: 'Sizning javobingiz',
      mistakesLabel: 'Kamchiliklar va tavsiya',
      idealAnswerLabel: 'Qanday javob berish kerak edi? (Ideal javob)',
      printBtn: 'PDF / Chop etish',
      downloadJsonBtn: 'JSON hisobotni yuklab olish',
      tryPersonaBtn: 'Boshqa persona bilan sinash',
      restartBtn: 'Yangi intervyu boshlash',
    },
    auth: {
      navLogin: 'Kirish',
      navLogout: 'Chiqish',
      backHome: 'Bosh sahifa',
      poweredBy: 'Algorix Team loyihasi',
      heroTitleStart: 'Karyerangiz uchun yagona ',
      heroTitleHighlight: 'AI intervyu murabbiyi.',
      heroSubtitle:
        'Shaxsiy kabinetingizga kiring — rezyumelaringiz, suhbat tahlillari va coaching natijalari bir joyda.',
      features: [
        { title: 'Jonli AI', subtitle: 'Real intervyu.' },
        { title: 'PDF Rezyume', subtitle: 'Chuqur tahlil.' },
        { title: 'Active Coach', subtitle: 'Ideal javob.' },
        { title: 'PII Himoya', subtitle: 'Xavfsiz tizim.' },
      ],
      petStatus: {
        idle: 'Mushuk, it va xomyak sizni kuzatmoqda',
        shy: 'Maxfiylik uchun ko‘zlar yumildi',
        peek: 'Parol ochildi — o‘ng ko‘z bilan mo‘ralayapti!',
        happy: 'Xush kelibsiz! Muvaffaqiyatli kirildi',
      },
      loginTab: 'Kirish',
      registerTab: 'Ro‘yxatdan o‘tish',
      loginHeading: 'Xush kelibsiz',
      loginSubheading: 'towork.uz platformasida davom etish uchun kiring.',
      registerHeading: 'Hisob yaratish',
      registerSubheading: 'AI intervyu mashg‘ulotlarini boshlash uchun ro‘yxatdan o‘ting.',
      fullNameLabel: 'To‘liq ism',
      fullNamePlaceholder: 'Azizbek Abdunazarov',
      emailLabel: 'Email manzil',
      emailPlaceholder: 'siz@example.com',
      passwordLabel: 'Parol',
      passwordPlaceholder: 'Parolingizni kiriting',
      rememberMe: 'Eslab qolish',
      forgotPassword: 'Parolni unutdingizmi?',
      forgotHint: 'Demo kirish: demo@towork.uz / demo1234',
      submitLogin: 'Kirish',
      submitRegister: 'Ro‘yxatdan o‘tish',
      orDivider: 'yoki',
      quickDemoBtn: 'Demo hisob bilan kirish',
      guestAccessBtn: 'Mehmon sifatida davom etish',
      successMessage: 'Muvaffaqiyatli! Platformaga yo‘naltirilmoqda...',
      noAccountPrompt: 'Hisobingiz yo‘qmi?',
      noAccountAction: 'Ro‘yxatdan o‘tish',
      hasAccountPrompt: 'Allaqachon hisobingiz bormi?',
      hasAccountAction: 'Kirish',
      errors: {
        nameRequired: 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.',
        invalidEmail: 'Iltimos, to‘g‘ri email manzil kiriting.',
        passwordTooShort: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.',
        emailExists: 'Bu email bilan foydalanuvchi allaqachon ro‘yxatdan o‘tgan.',
        invalidCredentials: 'Email yoki parol noto‘g‘ri. (Demo: demo@towork.uz / demo1234)',
      },
    },
    guestLanding: {
      nav: {
        about: 'Imkoniyatlar',
        tracks: 'Yo‘nalishlar',
        process: 'Jarayon',
        faq: 'FAQ',
        enterApp: 'Platformaga o‘tish',
        login: 'Kirish',
        logout: 'Chiqish',
        home: 'Bosh sahifa',
      },
      hero: {
        eyebrow: 'ALGORIX AI INTERVIEW COACH • EDTECH / HRTECH',
        titleLine1: 'towork.uz',
        titleLine2: 'AI Interview',
        startBtn: 'Boshlash',
        loginBtn: 'Kirish',
      },
      stats: [
        { label: 'YO‘NALISHLAR', value: '4 ta soha' },
        { label: 'INTERVYU FORMATI', value: '5 ta AI savol' },
        { label: 'AI PERSONALAR', value: '3 xil xarakter' },
        { label: 'TILLAR', value: 'UZ / RU / EN' },
      ],
      benefits: {
        pill: 'Platforma haqida batafsil',
        heading: 'Siz uchun nima bor?',
        subheading:
          'Rezyumengiz asosida real texnik va HR suhbatlarga tayyorlaning — hayajonni kamaytirib, aniq natijaga erishing.',
        cards: [
          {
            number: '01',
            title: 'Amaliy Deep-Dive',
            desc: 'PDF rezyumengiz JSON profilga ajratiladi va AI aynan siz yozgan loyiha hamda texnologiyalar bo‘yicha chuqur savollar beradi.',
          },
          {
            number: '02',
            title: 'Active Coaching',
            desc: 'Har bir javobdan keyin shunchaki ball emas, balki HR va Senior muhandis kutgan STAR va texnik asosli Ideal javob beriladi.',
          },
          {
            number: '03',
            title: '3 xil AI Persona',
            desc: 'Do‘stona Mentor, Qattiqqo‘l HR yoki Senior Tech Lead bilan mashq qilib, istalgan suhbat muhitiga tayyor bo‘lasiz.',
          },
          {
            number: '04',
            title: 'PII Xavfsizlik Qatlami',
            desc: 'Telefon, email va manzillar avtomatik maskalanadi. Rezyume fayli max 5MB va .pdf tekshiruvidan xavfsiz o‘tadi.',
          },
        ],
      },
      tracksSection: {
        pill: 'Yo‘nalishni tanlang',
        heading: 'Yo‘nalishlar',
        subheading:
          'O‘z sohangizni tanlab, darhol platforma ichida AI intervyuni sozlash va boshlash mumkin.',
        startTrackBtn: 'Boshlash →',
      },
      processSection: {
        heading: 'Jarayon qanday ishlaydi?',
        subheading: 'Rezyume yuklashdan yakuniy coaching hisobotigacha bor-yo‘g‘i 4 ta qadam.',
      },
      faqSection: {
        heading: 'Ko‘p beriladigan savollar',
        items: [
          {
            q: 'Ro‘yxatdan o‘tmasdan sinab ko‘rish mumkinmi?',
            a: '«Boshlash» tugmasini bosganingizda Kirish / Ro‘yxatdan o‘tish oynasi ochiladi. U yerda yangi hisob ochishingiz yoki tayyor Demo hisob (1 klik) orqali kirishingiz mumkin.',
          },
          {
            q: 'Rezyumedagi shaxsiy ma’lumotlarim xavfsizmi?',
            a: 'Ha. Tizim telefon raqam, email va manzillarni avtomatik maskalaydi (PII Filter) va matn brauzerning o‘zida qayta ishlanadi.',
          },
          {
            q: 'Oddiy ChatGPT dan nimasi bilan farq qiladi?',
            a: 'towork.uz rezyumeni tuzilgan JSON profilga ajratib, 5 ta maqsadli savol beradi, 4 mezonli rubrikada baholaydi va STAR asosida Ideal javob tayyorlaydi.',
          },
          {
            q: 'Demo hisob ma’lumotlari qanday?',
            a: 'Kirish oynasida demo@towork.uz / demo1234 orqali kirishingiz yoki yangi hisob ochishingiz mumkin.',
          },
        ],
      },
      ctaBanner: {
        heading: 'Birinchi AI intervyungizga tayyormisiz?',
        subheading: 'PDF rezyumengizni yuklang va 5 daqiqada kuchli hamda zaif tomonlaringizni bilib oling.',
        startBtn: 'Hozir boshlash',
        loginBtn: 'Hisobga kirish',
      },
    },
  },
  ru: {
    brandTag: 'AI Interview Coach • MVP v1.0',
    steps: {
      1: '1. Направление',
      2: '2. Резюме',
      3: '3. Интервью',
      4: '4. Разбор',
    },
    hero: {
      badge: 'Algorix Team • EdTech / HRTech',
      titleStart: 'Проходите технические и HR-собеседования ',
      titleHighlight: 'уверенно по своему резюме',
      subtitle:
        'Загрузите PDF-резюме — AI разберёт ваши проекты и технологии, проведёт глубокое интервью из 5 вопросов, разберёт ошибки и покажет Идеальный ответ.',
      ctaPrimary: 'Начать интервью',
      ctaSecondary: 'Как это работает?',
      previewLabel: 'Пример Deep-Dive вопроса',
      previewResumeTag: 'PDF Резюме → JSON Профиль: PostgreSQL, FastAPI, Redis',
      previewQuestion:
        '«В резюме указан PostgreSQL. Как вы будете оптимизировать медленный запрос в таблице на 1 миллион строк?»',
      previewCoachingBadge: 'Active Coaching (STAR + Техника)',
      previewCoachingText:
        'EXPLAIN ANALYZE → B-Tree/Composite индекс → устранение N+1 → кеширование в Redis.',
    },
    differentiators: {
      heading: 'Почему towork.uz, а не обычный ChatGPT?',
      subheading: 'Вместо общих вопросов — глубокий разбор вашего резюме и система обучения ответам.',
      items: [
        {
          title: 'Deep-Dive по резюме',
          desc: 'Резюме превращается в структурированный JSON-профиль, и AI задаёт вопросы строго по вашим реальным проектам и стеку.',
        },
        {
          title: 'Active Coaching',
          desc: 'После каждого ответа вы получаете не просто оценку, а готовый шаблон идеального ответа по методу STAR и инженерной логике.',
        },
        {
          title: 'Безопасность и 3 языка',
          desc: 'Телефон, email и адрес автоматически маскируются (PII Filter). Поддержка узбекского, русского и английского языков.',
        },
      ],
    },
    setup: {
      heading: 'Настройте параметры интервью',
      subheading: 'Выберите направление, уровень сложности и характер интервьюера.',
      directionLabel: '1. Направление',
      difficultyLabel: '2. Уровень сложности',
      personaLabel: '3. Персона интервьюера',
      startBtn: 'Далее: Загрузить резюме',
      mvpBadge: 'MVP v1.0 • 5 AI-вопросов',
    },
    pipeline: {
      heading: '4 шага до уверенного оффера',
      steps: [
        { step: '01', title: 'Выбор роли и персоны', desc: 'Backend, Frontend, Маркетинг или Финансы и стиль интервьюера.' },
        { step: '02', title: 'PDF + PII защита', desc: 'Валидация PDF (до 5MB) и автоматическое маскирование контактов.' },
        { step: '03', title: '5 глубоких вопросов', desc: 'Знакомство, 3 вопроса по проектам из резюме и 1 кейс-задача.' },
        { step: '04', title: 'Ошибки и Идеальный ответ', desc: 'Оценка по 10-балльной шкале и готовый эталонный ответ.' },
      ],
    },
    footer: {
      teamTitle: 'Algorix Team — towork.uz',
      teamDesc:
        'PM & Tech Lead: Azizbek Abdunazarov (Axi) • Speaker & Research: @Baraka_bob, @durigul, r • Creator & Dev: @arozixon, @Madon_0111 • QA & Security: @Ravshanbe_6',
      mvpNote: 'MVP v1.0 • Vercel Deployment Ready • Local Privacy-First PII Masking',
    },
    resume: {
      back: 'Назад к настройкам',
      heading: 'Загрузите PDF или DOCX резюме',
      subheading: 'Файл проверяется по лимитам безопасности, личные данные скрываются, проекты извлекаются в JSON.',
      dropTitle: 'Перетащите PDF или DOCX резюме сюда или выберите файл',
      dropSubtitle: 'Поддерживаются форматы .pdf и .docx • Обработка проходит безопасно в браузере',
      dropLimit: 'Макс. размер: 5 MB (Security Layer)',
      sampleBtn: 'Загрузить демо-резюме в 1 клик',
      manualToggleShow: 'Или ввести / изменить текст вручную',
      manualToggleHide: 'Скрыть текстовое поле',
      manualPlaceholder: 'Вставьте текст вашего резюме (навыки, проекты, опыт)...',
      manualAnalyzeBtn: 'Анализировать текст',
      errorInvalidType: 'Ограничение безопасности: принимаются только файлы формата .pdf и .docx.',
      errorTooLarge: 'Ограничение безопасности: размер файла не должен превышать 5 MB.',
      errorEmptyPdf: 'Текст из файла не извлёкся (возможно, это скан/фото-PDF или защищённый документ). Вставьте текст вручную или выберите демо-резюме.',
      errorEmptyText: 'Пожалуйста, введите текст резюме (минимум 30 символов).',
      securityTitle: 'PII Masking & Слой безопасности активен',
      securityDesc: 'Личные данные автоматически скрыты перед передачей в AI-модуль:',
      phonesMasked: 'Телефон',
      emailsMasked: 'Email',
      addressesMasked: 'Адрес',
      skillsTitle: 'Обнаруженные навыки (Skills)',
      projectsTitle: 'Обнаруженные проекты и опыт',
      jsonToggle: 'Показать JSON-профиль',
      maskedTextTitle: 'Маскированный текст резюме',
      startInterviewBtn: 'Начать живое AI-интервью',
      noResumeHint: 'Загрузите PDF / DOCX, вставьте текст или нажмите кнопку демо-резюме.',
      parsingLabel: 'Чтение и анализ файла...',
      analyzingAi: 'AI проверяет и анализирует резюме...',
      aiVerifiedBadge: 'Проверено AI',
      generatingQuestions: 'Gemini AI формирует уникальные вопросы по резюме...',
      errorNotResume: 'Загруженный файл не является резюме. Пожалуйста, загрузите настоящее CV с опытом, навыками и проектами.',
      warningNotResumeTitle: 'Внимание! Загруженный файл не является резюме',
      warningChecklist: 'В настоящем резюме должны быть указаны имя, навыки (Skills), проекты или опыт работы.',
    },
    interview: {
      questionOf: 'Вопрос',
      elapsed: 'Время',
      contextTitle: 'Контекст резюме',
      targetSkillLabel: 'Проверяемый навык:',
      detectedProjectsLabel: 'Проекты из резюме:',
      hintToggle: 'Подсказка (Hint)',
      demoFillBtn: 'Подставить демо-ответ',
      inputPlaceholder: 'Напишите развёрнутый ответ с примерами (Ctrl+Enter для отправки)...',
      sendBtn: 'Отправить ответ',
      wordsLabel: 'слов',
      minWordsHint: 'Напишите минимум 4 слова',
      thinkingText: 'AI анализирует ваш ответ...',
      buildingReportTitle: 'Формируем финальный Coaching-отчёт',
      buildingReportDesc: 'Оцениваем все 5 ответов по 10-балльной шкале, структуре STAR и глубине...',
      exitBtn: 'Завершить',
      hintPrefix: 'Подсказка:',
      piiMaskedBadge: 'PII скрыты',
      skillsHeading: 'Навыки',
      aiPoweredBadge: 'Gemini AI',
    },
    report: {
      heading: 'Итоги интервью и Active Coaching',
      subheading: 'Все ответы разобраны. Ниже приведены баллы, ошибки и Идеальные ответы.',
      overallTitle: 'Общий балл',
      outOfTen: '/ 10',
      durationLabel: 'Длительность',
      rubricTitle: 'Оценка по 4 критериям (Rubric)',
      rubricLabels: {
        technicalDepth: 'Профессиональная глубина',
        starStructure: 'Структура STAR',
        resumeDefense: 'Защита резюме',
        communicationClarity: 'Чёткость изложения',
      },
      strengthsTitle: 'Ваши сильные стороны',
      improvementsTitle: 'Что нужно улучшить',
      coachingTitle: 'Разбор каждого вопроса и Идеальный ответ',
      yourAnswerLabel: 'Ваш ответ',
      mistakesLabel: 'Недочёты и рекомендация',
      idealAnswerLabel: 'Как нужно было ответить? (Идеальный ответ)',
      printBtn: 'PDF / Печать',
      downloadJsonBtn: 'Скачать JSON-отчёт',
      tryPersonaBtn: 'Сменить персону',
      restartBtn: 'Новое интервью',
    },
    auth: {
      navLogin: 'Войти',
      navLogout: 'Выйти',
      backHome: 'На главную',
      poweredBy: 'Проект Algorix Team',
      heroTitleStart: 'Единая система для ',
      heroTitleHighlight: 'успешных интервью.',
      heroSubtitle:
        'Войдите в свой кабинет, чтобы сохранять резюме, историю собеседований и рекомендации ИИ.',
      features: [
        { title: 'ИИ Интервью', subtitle: 'Живой диалог.' },
        { title: 'PDF Резюме', subtitle: 'Глубокий разбор.' },
        { title: 'Active Coach', subtitle: 'Идеальный ответ.' },
        { title: 'Защита PII', subtitle: 'Полная приватность.' },
      ],
      petStatus: {
        idle: 'Кот, пёс и хомяк следят за курсором',
        shy: 'Замерли и закрыли глаза ради приватности',
        peek: 'Пароль открыт — подглядывают одним глазом!',
        happy: 'Добро пожаловать! Вход выполнен',
      },
      loginTab: 'Вход',
      registerTab: 'Регистрация',
      loginHeading: 'С возвращением',
      loginSubheading: 'Войдите, чтобы продолжить в towork.uz.',
      registerHeading: 'Создать аккаунт',
      registerSubheading: 'Зарегистрируйтесь для персональных AI-тренировок.',
      fullNameLabel: 'Полное имя',
      fullNamePlaceholder: 'Азизбек Абдуназаров',
      emailLabel: 'Электронная почта',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Введите пароль',
      rememberMe: 'Запомнить меня',
      forgotPassword: 'Забыли пароль?',
      forgotHint: 'Демо-вход: demo@towork.uz / demo1234',
      submitLogin: 'Войти',
      submitRegister: 'Создать аккаунт',
      orDivider: 'или',
      quickDemoBtn: 'Войти через Демо-аккаунт',
      guestAccessBtn: 'Продолжить как гость',
      successMessage: 'Успешно! Возвращаемся на платформу...',
      noAccountPrompt: 'Впервые в towork.uz?',
      noAccountAction: 'Регистрация',
      hasAccountPrompt: 'Уже есть аккаунт?',
      hasAccountAction: 'Войти',
      errors: {
        nameRequired: 'Имя должно содержать не менее 2 символов.',
        invalidEmail: 'Пожалуйста, введите корректный email.',
        passwordTooShort: 'Пароль должен содержать минимум 6 символов.',
        emailExists: 'Пользователь с таким email уже существует.',
        invalidCredentials: 'Неверный email или пароль. (Демо: demo@towork.uz / demo1234)',
      },
    },
    guestLanding: {
      nav: {
        about: 'Возможности',
        tracks: 'Направления',
        process: 'Процесс',
        faq: 'FAQ',
        enterApp: 'Перейти в сервис',
        login: 'Войти',
        logout: 'Выйти',
        home: 'Главная',
      },
      hero: {
        eyebrow: 'ALGORIX AI INTERVIEW COACH • EDTECH / HRTECH',
        titleLine1: 'towork.uz',
        titleLine2: 'AI Interview',
        startBtn: 'Начать',
        loginBtn: 'Войти',
      },
      stats: [
        { label: 'НАПРАВЛЕНИЯ', value: '4 трека' },
        { label: 'ФОРМАТ ИНТЕРВЬЮ', value: '5 AI-вопросов' },
        { label: 'AI ПЕРСОНЫ', value: '3 стиля' },
        { label: 'ЯЗЫКИ', value: 'UZ / RU / EN' },
      ],
      benefits: {
        pill: 'Подробнее о платформе',
        heading: 'Что вы получите?',
        subheading:
          'Готовьтесь к реальным техническим и HR-собеседованиям по своему резюме — системно и без лишнего стресса.',
        cards: [
          {
            number: '01',
            title: 'Deep-Dive по резюме',
            desc: 'PDF-резюме превращается в JSON-профиль, и AI задаёт глубокие вопросы строго по вашим проектам и стеку.',
          },
          {
            number: '02',
            title: 'Active Coaching',
            desc: 'После каждого ответа вы получаете не только оценку, но и Идеальный ответ по методу STAR и инженерной логике.',
          },
          {
            number: '03',
            title: '3 AI-персоны',
            desc: 'Тренируйтесь с Дружелюбным Ментором, Строгим HR или Senior Tech Lead под любой формат собеседования.',
          },
          {
            number: '04',
            title: 'Защита PII-данных',
            desc: 'Телефон, email и адрес автоматически маскируются. Проверка только .pdf и лимит 5 МБ.',
          },
        ],
      },
      tracksSection: {
        pill: 'Выберите трек',
        heading: 'Направления',
        subheading:
          'Выберите сферу и сразу перейдите к настройке и запуску живого AI-интервью.',
        startTrackBtn: 'Начать →',
      },
      processSection: {
        heading: 'Как это работает?',
        subheading: 'Всего 4 шага от загрузки резюме до детального coaching-отчёта.',
      },
      faqSection: {
        heading: 'Частые вопросы',
        items: [
          {
            q: 'Можно ли попробовать без регистрации?',
            a: 'При нажатии «Начать» откроется окно входа и регистрации. Вы можете создать аккаунт или войти в 1 клик через готовый Демо-аккаунт.',
          },
          {
            q: 'Безопасны ли личные данные в резюме?',
            a: 'Да. PII Filter автоматически скрывает телефон, email и адрес, а обработка происходит в браузере.',
          },
          {
            q: 'Чем это лучше обычного ChatGPT?',
            a: 'towork.uz структурирует резюме в JSON, ведёт интервью из 5 вопросов, оценивает по 4 критериям и даёт эталонный ответ.',
          },
          {
            q: 'Какие данные для демо-входа?',
            a: 'На странице входа можно использовать demo@towork.uz / demo1234 или создать новый аккаунт.',
          },
        ],
      },
      ctaBanner: {
        heading: 'Готовы к первому AI-интервью?',
        subheading: 'Загрузите PDF-резюме и за 5 минут узнайте свои сильные стороны и зоны роста.',
        startBtn: 'Начать сейчас',
        loginBtn: 'Войти в аккаунт',
      },
    },
  },
  en: {
    brandTag: 'AI Interview Coach • MVP v1.0',
    steps: {
      1: '1. Track',
      2: '2. Resume',
      3: '3. Interview',
      4: '4. Report',
    },
    hero: {
      badge: 'Algorix Team • EdTech / HRTech',
      titleStart: 'Pass technical and HR interviews ',
      titleHighlight: 'with confidence from your resume',
      subtitle:
        'Upload your PDF resume — AI parses your real projects and skills, runs a 5-question deep-dive interview, flags weak spots, and teaches the Ideal Answer.',
      ctaPrimary: 'Start Interview',
      ctaSecondary: 'How it works?',
      previewLabel: 'Live Deep-Dive Question Sample',
      previewResumeTag: 'PDF Resume → JSON Profile: PostgreSQL, FastAPI, Redis',
      previewQuestion:
        '“Your resume lists PostgreSQL. If a table with 1 million rows slows down in production, how would you diagnose and optimize it?”',
      previewCoachingBadge: 'Active Coaching (STAR + Engineering)',
      previewCoachingText:
        'EXPLAIN ANALYZE → B-Tree/Composite index → eliminate N+1 queries → Redis caching.',
    },
    differentiators: {
      heading: 'Why towork.uz instead of generic ChatGPT?',
      subheading: 'Structured resume defense, local market rubrics, and active coaching instead of random Q&A.',
      items: [
        {
          title: 'Resume Deep-Dive',
          desc: 'Your resume is structured into a JSON profile so AI probes your actual listed projects, tech stack, and metrics.',
        },
        {
          title: 'Active Coaching Mode',
          desc: 'Get concrete answer blueprints (STAR method & senior reasoning) for every question rather than vague praise.',
        },
        {
          title: 'Privacy & Multilingual',
          desc: 'Automatic PII masking for phone numbers, emails, and addresses. Built for UZ, RU, and EN interview prep.',
        },
      ],
    },
    setup: {
      heading: 'Configure your interview session',
      subheading: 'Select your target track, seniority level, and AI interviewer persona.',
      directionLabel: '1. Choose track',
      difficultyLabel: '2. Difficulty level',
      personaLabel: '3. Interviewer persona',
      startBtn: 'Continue: Upload Resume',
      mvpBadge: 'MVP v1.0 • 5 AI Questions',
    },
    pipeline: {
      heading: '4 steps to interview readiness',
      steps: [
        { step: '01', title: 'Track & Persona', desc: 'Pick Backend, Frontend, Marketing, or Finance plus AI personality.' },
        { step: '02', title: 'PDF + PII Masking', desc: 'Strict 5MB PDF validation and automatic personal contact redaction.' },
        { step: '03', title: '5 Deep Questions', desc: 'Intro, 3 project/skill deep-dives, and 1 real-world case study.' },
        { step: '04', title: 'Gaps & Ideal Answer', desc: '10-point rubric breakdown and tailored Ideal Answer coaching.' },
      ],
    },
    footer: {
      teamTitle: 'Algorix Team — towork.uz',
      teamDesc:
        'PM & Tech Lead: Azizbek Abdunazarov (Axi) • Speaker & Research: @Baraka_bob, @durigul, r • Creator & Dev: @arozixon, @Madon_0111 • QA & Security: @Ravshanbe_6',
      mvpNote: 'MVP v1.0 • Vercel Deployment Ready • Local Privacy-First PII Masking',
    },
    resume: {
      back: 'Back to setup',
      heading: 'Upload & analyze your PDF or DOCX resume',
      subheading: 'Security checks run first, personal contacts are masked, and skills/projects are extracted to JSON.',
      dropTitle: 'Drop your PDF or DOCX resume here or browse',
      dropSubtitle: 'Accepts .pdf and .docx files • Processed safely in your browser',
      dropLimit: 'Max size: 5 MB (Security Layer)',
      sampleBtn: 'Load 1-click sample resume',
      manualToggleShow: 'Or paste / edit resume text manually',
      manualToggleHide: 'Hide manual text editor',
      manualPlaceholder: 'Paste your resume text here (experience, skills, projects)...',
      manualAnalyzeBtn: 'Analyze text',
      errorInvalidType: 'Security policy: Only .pdf and .docx files are accepted.',
      errorTooLarge: 'Security policy: File size must not exceed 5 MB.',
      errorEmptyPdf: 'Could not extract text from this file (it may be a scanned/image PDF or protected document). Please paste text manually or use a sample resume.',
      errorEmptyText: 'Please enter at least 30 characters of resume text.',
      securityTitle: 'PII Masking & Security Layer Active',
      securityDesc: 'Sensitive personal fields were automatically masked:',
      phonesMasked: 'Phone',
      emailsMasked: 'Email',
      addressesMasked: 'Address',
      skillsTitle: 'Detected Skills',
      projectsTitle: 'Detected Projects & Experience',
      jsonToggle: 'View structured JSON profile',
      maskedTextTitle: 'Masked resume preview',
      startInterviewBtn: 'Start Live AI Interview',
      noResumeHint: 'Upload a PDF / DOCX, paste text, or click the sample resume button to continue.',
      parsingLabel: 'Reading and analyzing file...',
      analyzingAi: 'AI is validating and analyzing your resume...',
      aiVerifiedBadge: 'AI Verified',
      generatingQuestions: 'Gemini AI is crafting unique resume-based questions...',
      errorNotResume: 'The uploaded file is not a resume. Please upload a real CV containing skills, projects, or work experience.',
      warningNotResumeTitle: 'Warning! Uploaded file is not a resume',
      warningChecklist: 'A real resume should include your name, skills, projects, or work experience.',
    },
    interview: {
      questionOf: 'Question',
      elapsed: 'Time',
      contextTitle: 'Resume Context',
      targetSkillLabel: 'Target skill:',
      detectedProjectsLabel: 'Resume projects:',
      hintToggle: 'Coaching Hint',
      demoFillBtn: 'Fill demo answer',
      inputPlaceholder: 'Write a structured, concrete answer (Ctrl+Enter to submit)...',
      sendBtn: 'Submit answer',
      wordsLabel: 'words',
      minWordsHint: 'Write at least 4 words',
      thinkingText: 'AI is evaluating your answer...',
      buildingReportTitle: 'Generating Final Coaching Report',
      buildingReportDesc: 'Scoring all 5 answers across technical depth, STAR structure, and resume defense...',
      exitBtn: 'End interview',
      hintPrefix: 'Hint:',
      piiMaskedBadge: 'PII Masked',
      skillsHeading: 'Skills',
      aiPoweredBadge: 'Gemini AI',
    },
    report: {
      heading: 'Final Interview Report & Active Coaching',
      subheading: 'Every response has been scored. Review your mistakes and Ideal Answer blueprints below.',
      overallTitle: 'Overall Score',
      outOfTen: '/ 10',
      durationLabel: 'Duration',
      rubricTitle: '4-Dimension Rubric',
      rubricLabels: {
        technicalDepth: 'Domain / Technical Depth',
        starStructure: 'STAR Structure',
        resumeDefense: 'Resume Defense',
        communicationClarity: 'Clarity & Conciseness',
      },
      strengthsTitle: 'Key Strengths',
      improvementsTitle: 'Areas to Improve',
      coachingTitle: 'Question-by-Question Coaching & Ideal Answers',
      yourAnswerLabel: 'Your Answer',
      mistakesLabel: 'Gaps & Recommendation',
      idealAnswerLabel: 'How should you answer? (Ideal Answer)',
      printBtn: 'Print / Save PDF',
      downloadJsonBtn: 'Download JSON Report',
      tryPersonaBtn: 'Try Another Persona',
      restartBtn: 'Start New Interview',
    },
    auth: {
      navLogin: 'Sign in',
      navLogout: 'Sign out',
      backHome: 'Back to home',
      poweredBy: 'Powered by Algorix Team',
      heroTitleStart: 'One connected system for ',
      heroTitleHighlight: 'every interview step.',
      heroSubtitle:
        'Sign in to access your AI interview workspace, resume insights, and coaching blueprints.',
      features: [
        { title: 'Live AI', subtitle: 'Real interviews.' },
        { title: 'PDF Resume', subtitle: 'Deep parsing.' },
        { title: 'Active Coach', subtitle: 'Ideal answers.' },
        { title: 'PII Shield', subtitle: 'Privacy first.' },
      ],
      petStatus: {
        idle: 'Cat, dog & hamster are watching your cursor',
        shy: 'Frozen & eyes shut for your privacy',
        peek: 'Password visible — peeking with one eye!',
        happy: 'Welcome aboard! Signed in',
      },
      loginTab: 'Sign in',
      registerTab: 'Sign up',
      loginHeading: 'Welcome back',
      loginSubheading: 'Sign in to continue to towork.uz.',
      registerHeading: 'Create account',
      registerSubheading: 'Start practicing resume-based AI interviews.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Azizbek Abdunazarov',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      forgotHint: 'Demo account: demo@towork.uz / demo1234',
      submitLogin: 'Sign in',
      submitRegister: 'Create account',
      orDivider: 'or',
      quickDemoBtn: 'Sign in with Demo Account',
      guestAccessBtn: 'Continue as Guest',
      successMessage: 'Success! Redirecting to workspace...',
      noAccountPrompt: 'New to towork.uz?',
      noAccountAction: 'Create an account',
      hasAccountPrompt: 'Already have an account?',
      hasAccountAction: 'Sign in',
      errors: {
        nameRequired: 'Full name must be at least 2 characters.',
        invalidEmail: 'Please enter a valid email address.',
        passwordTooShort: 'Password must be at least 6 characters.',
        emailExists: 'An account with this email already exists.',
        invalidCredentials: 'Invalid email or password. (Demo: demo@towork.uz / demo1234)',
      },
    },
    guestLanding: {
      nav: {
        about: 'Features',
        tracks: 'Tracks',
        process: 'Process',
        faq: 'FAQ',
        enterApp: 'Open Workspace',
        login: 'Sign in',
        logout: 'Sign out',
        home: 'Home',
      },
      hero: {
        eyebrow: 'ALGORIX AI INTERVIEW COACH • EDTECH / HRTECH',
        titleLine1: 'towork.uz',
        titleLine2: 'AI Interview',
        startBtn: 'Get started',
        loginBtn: 'Sign in',
      },
      stats: [
        { label: 'TRACKS', value: '4 domains' },
        { label: 'INTERVIEW', value: '5 AI questions' },
        { label: 'AI PERSONAS', value: '3 styles' },
        { label: 'LANGUAGES', value: 'UZ / RU / EN' },
      ],
      benefits: {
        pill: 'Learn more about us',
        heading: 'What’s in it for you?',
        subheading:
          'Practice real technical and HR interviews tailored to your resume — build clarity, confidence, and measurable answers.',
        cards: [
          {
            number: '01',
            title: 'Deep-Dive Parsing',
            desc: 'Your PDF resume is structured into JSON so AI probes the exact projects, metrics, and stack you listed.',
          },
          {
            number: '02',
            title: 'Active Coaching',
            desc: 'Receive actionable STAR and senior engineering Ideal Answer blueprints instead of generic scores.',
          },
          {
            number: '03',
            title: '3 AI Personas',
            desc: 'Switch between Friendly Mentor, Strict HR, and Senior Tech Lead to rehearse every real interview vibe.',
          },
          {
            number: '04',
            title: 'Privacy & PII Layer',
            desc: 'Phone numbers, emails, and addresses are auto-masked with strict .pdf and 5 MB validation.',
          },
        ],
      },
      tracksSection: {
        pill: 'Pick your track',
        heading: 'Tracks',
        subheading:
          'Choose a direction and jump directly into the interview setup workspace.',
        startTrackBtn: 'Start →',
      },
      processSection: {
        heading: 'How it works?',
        subheading: 'Four focused steps from PDF upload to your final coaching report.',
      },
      faqSection: {
        heading: 'Frequently asked questions',
        items: [
          {
            q: 'Can I try it without signing in?',
            a: 'Clicking “Get started” opens the Sign in / Sign up screen, where you can register or use the 1-click Demo account to access the workspace.',
          },
          {
            q: 'Is my resume data protected?',
            a: 'Yes. Our PII filter masks phone numbers, emails, and addresses right inside your browser.',
          },
          {
            q: 'How is this different from ChatGPT?',
            a: 'towork.uz extracts a structured profile, runs a 5-question rubric-scored session, and generates Ideal Answer blueprints.',
          },
          {
            q: 'What are the demo credentials?',
            a: 'Use demo@towork.uz / demo1234 on the Sign in screen, or register a new demo account.',
          },
        ],
      },
      ctaBanner: {
        heading: 'Ready for your first AI interview?',
        subheading: 'Upload your PDF resume and uncover strengths and gaps in under 5 minutes.',
        startBtn: 'Start now',
        loginBtn: 'Sign in',
      },
    },
  },
};
