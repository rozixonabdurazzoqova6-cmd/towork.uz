import type { Language } from '../types/interview';
import type { AgentPipelinePhase, ConversationStageId } from '../types/agent';

export interface AgentI18nDict {
  phases: Record<AgentPipelinePhase, { label: string; short: string; desc: string }>;
  stages: Record<ConversationStageId, string>;
  openingGreeting: string;
  engineBadge: {
    liveAi: string;
    localFallback: string;
    checking: string;
  };
  header: {
    switchToClassic: string;
    exit: string;
    virtualNotice: string;
    offlineWarning: string;
  };
  understand: {
    title: string;
    subtitle: string;
    selectVacancy: string;
    candidateInfo: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    languageLabel: string;
    resumeOptionalTitle: string;
    resumeOptionalHint: string;
    resumeParsedBadge: string;
    rubricPreviewTitle: string;
    interviewMetaDuration: string;
    interviewMetaQuestions: string;
    consentTitle: string;
    consentAi: string;
    consentVoice: string;
    consentFairness: string;
    fairnessPledge: string;
    retentionNote: string;
    startBtn: string;
    resumeFoundTitle: string;
    resumeFoundDesc: string;
    resumeContinueBtn: string;
    resumeStartNewBtn: string;
    validationNameEmail: string;
    validationConsent: string;
  };
  voiceStatus: {
    idle: string;
    aiSpeaking: string;
    listening: string;
    analyzing: string;
    paused: string;
  };
  interview: {
    micStart: string;
    micStop: string;
    voiceMode: string;
    textMode: string;
    pauseBtn: string;
    resumeBtn: string;
    ttsMute: string;
    ttsUnmute: string;
    finishEarlyBtn: string;
    placeholder: string;
    sendBtn: string;
    minWordsNote: string;
    transcriptTitle: string;
    memoryTitle: string;
    memorySkills: string;
    memoryProjects: string;
    memoryVerify: string;
    memoryEmpty: string;
    adaptationBadge: string;
    languageMismatchTitle: string;
    languageSwitchBtn: string;
    languageKeepBtn: string;
    micDeniedError: string;
    sttUnsupportedError: string;
    sttNetworkError: string;
    silenceHint: string;
    readyNextPhaseTitle: string;
    readyNextPhaseDesc: string;
    buildProfileBtn: string;
    progressLabel: string;
    aiIdentityTag: string;
  };
  personalize: {
    title: string;
    subtitle: string;
    buildingTitle: string;
    buildingDesc: string;
    experienceTitle: string;
    techTitle: string;
    projectsTitle: string;
    strongTitle: string;
    verifyTitle: string;
    goalsTitle: string;
    highlightsTitle: string;
    levelLabel: string;
    testFocusLabel: string;
    turnRefPrefix: string;
    generateTestBtn: string;
    generatingTestTitle: string;
    generatingTestDesc: string;
    transparencyNote: string;
  };
  assess: {
    title: string;
    subtitle: string;
    taskOf: string;
    personalizationReason: string;
    scenarioTitle: string;
    expectedOutcome: string;
    constraintsTitle: string;
    rubricTitle: string;
    timeRemaining: string;
    submitTaskBtn: string;
    finishAllBtn: string;
    nextTaskBtn: string;
    codeEditorLabel: string;
    explanationLabel: string;
    explanationPlaceholder: string;
    runLocalCheckBtn: string;
    localCheckPassed: string;
    localCheckHints: string;
    marketingMetricsTitle: string;
    marketingBudgetTitle: string;
    marketingTotalLabel: string;
    marketingProjectedRoas: string;
    marketingProjectedLeads: string;
    marketingStrategyLabel: string;
    roleplayTitle: string;
    roleplayClientBadge: string;
    roleplayPlaceholder: string;
    roleplaySendBtn: string;
    roleplayTurnCounter: string;
    roleplayFinalSummaryLabel: string;
    financeTableTitle: string;
    financeAuditLabel: string;
    financeDiscrepancyLabel: string;
    caseSolutionLabel: string;
    minResponseNote: string;
    submittingReportTitle: string;
    submittingReportDesc: string;
  };
  analyze: {
    title: string;
    subtitle: string;
    tabs: {
      interview: string;
      practical: string;
      final: string;
    };
    totalScoreLabel: string;
    interviewScoreLabel: string;
    practicalScoreLabel: string;
    separateNote: string;
    identifiedCompetencies: string;
    followUpTopics: string;
    completedItems: string;
    errorsOrGaps: string;
    interviewEvidence: string;
    practicalEvidence: string;
    strengthsTitle: string;
    developTitle: string;
    hrRecTitle: string;
    humanDecisionNotice: string;
    appealTitle: string;
    appealPlaceholder: string;
    appealSubmitBtn: string;
    appealSavedMsg: string;
    printPdfBtn: string;
    deleteDataBtn: string;
    deleteConfirmText: string;
    deletedSuccess: string;
    restartBtn: string;
  };
  hrPanel: {
    title: string;
    subtitle: string;
    kpis: {
      total: string;
      completed: string;
      inProgress: string;
      movedToTest: string;
    };
    searchPlaceholder: string;
    allVacancies: string;
    allPhases: string;
    emptyState: string;
    viewSessionBtn: string;
    demoTag: string;
    liveTag: string;
    aiTag: string;
    localTag: string;
    drawerTabs: {
      transcript: string;
      profile: string;
      practical: string;
      report: string;
    };
    hrOverrideTitle: string;
    hrOverrideScoreLabel: string;
    hrDecisionLabel: string;
    hrNoteLabel: string;
    saveReviewBtn: string;
    reviewSaved: string;
    printPdfBtn: string;
    candidateAppealLabel: string;
    noDataYet: string;
    viewAiTranscriptShortcut: string;
    interviewScoreShort: string;
    practicalScoreShort: string;
    durationLabel: string;
    questionsLabel: string;
  };
}

export const AGENT_I18N: Record<Language, AgentI18nDict> = {
  uz: {
    phases: {
      understand: { label: '1. Tushunish', short: 'Tushunish', desc: 'Vakansiya, rozilik va kontekst' },
      interview: { label: '2. AI Suhbat', short: 'Suhbat', desc: 'Moslashuvchan ovozli / matnli muloqot' },
      personalize: { label: '3. Profil & Test', short: 'Profil', desc: 'Kompetensiya profili va individual test' },
      assess: { label: '4. Amaliy Test', short: 'Simulyatsiya', desc: 'Real ish muhiti topshiriqlari' },
      analyze: { label: '5. Tahlil', short: 'Hisobot', desc: 'Dalilli uch qismli baholash hisoboti' },
    },
    stages: {
      greeting: 'Tanishuv',
      education_career: 'Ta’lim va tajriba',
      projects: 'Amaliy loyihalar',
      domain_knowledge: 'Kasbiy bilimlar',
      problem_solving: 'Muammoni yechish',
      workplace_scenario: 'Real ish vaziyati',
      strengths_gaps: 'Kuchli va rivojlanish jihatlari',
    },
    openingGreeting:
      'Assalomu alaykum! ToWork platformasiga xush kelibsiz. Men sizga ushbu lavozim uchun tayyorgarlik va baholash jarayonida yordam beradigan AI suhbatdoshingizman. Avval siz bilan qisqacha tanishib olamiz, keyin bilim va ko‘nikmalaringizni amaliy topshiriqlar orqali sinab ko‘ramiz. Tayyormisiz?',
    engineBadge: {
      liveAi: 'Gemini Live AI faol',
      localFallback: 'Lokal moslashuvchan dvigatel (GEMINI_API_KEY ulanmagan)',
      checking: 'AI ulanishi tekshirilmoqda...',
    },
    header: {
      switchToClassic: 'Klassik CV rejimi',
      exit: 'Chiqish',
      virtualNotice: 'Virtual AI suhbatdosh — yakuniy qarorni HR qabul qiladi',
      offlineWarning: 'Internet aloqasi uzildi. Javobingiz lokal saqlanadi, qayta ulanganda davom etishingiz mumkin.',
    },
    understand: {
      title: 'ToWork AI Interview Agent',
      subtitle: 'Avval sizni tabiiy suhbat orqali tushunamiz, so‘ng aynan sizga mos individual amaliy topshiriq yaratamiz.',
      selectVacancy: 'Vakansiyani tanlang',
      candidateInfo: 'Nomzod ma’lumotlari',
      fullNameLabel: 'Ism-familiya',
      fullNamePlaceholder: 'Masalan: Alisher Karimov',
      emailLabel: 'Email manzil',
      emailPlaceholder: 'alisher@example.uz',
      languageLabel: 'Suhbat tili',
      resumeOptionalTitle: 'Rezyume yuklash (ixtiyoriy — PDF / DOCX)',
      resumeOptionalHint: 'Shaxsiy kontaktlar avtomatik maskalanadi. Rezyume AI suhbatini chuqurroq moslashtirishga yordam beradi.',
      resumeParsedBadge: 'Rezyume yuklandi va PII maskalandi',
      rubricPreviewTitle: 'Oldindan belgilangan 100 ballik baholash mezonlari',
      interviewMetaDuration: 'Taxminiy vaqt',
      interviewMetaQuestions: 'Savollar soni',
      consentTitle: 'Maxfiylik, ovozli ishlov berish va adolatli baholash roziligi',
      consentAi: 'Men bu jarayon virtual AI suhbatdosh tomonidan olib borilishini va natijalar HR mutaxassisi ko‘rib chiqishi uchun saqlanishini tushunaman.',
      consentVoice: 'Ovozli rejimdan foydalanganimda mikrofondan faqat nutqni matnga aylantirish (STT) uchun foydalanilishiga roziman.',
      consentFairness: 'Jins, yosh, millat, tashqi ko‘rinish, ovoz ohangi yoki aksent baholanmasligi bilan tanishdim.',
      fairnessPledge: 'AI faqat lavozimga oid javob mazmuni va amaliy topshiriq dalillarini tahlil qiladi. Yakuniy ishga qabul qarorini doimo inson (HR) qabul qiladi.',
      retentionNote: 'Ma’lumotlarni saqlash muddati: 90 kun. Istalgan vaqtda hisobot sahifasida sessiyangiz ma’lumotlarini o‘chirishingiz mumkin.',
      startBtn: 'AI Suhbatni boshlash',
      resumeFoundTitle: 'Yakunlanmagan suhbat topildi',
      resumeFoundDesc: 'Oxirgi bosqichdan davom ettirishingiz yoki yangi sessiya boshlashingiz mumkin.',
      resumeContinueBtn: 'Davom ettirish',
      resumeStartNewBtn: 'Yangi boshlash',
      validationNameEmail: 'Iltimos, ism-familiya va to‘g‘ri email manzilni kiriting.',
      validationConsent: 'Davom etish uchun barcha rozilik bandlarini tasdiqlang.',
    },
    voiceStatus: {
      idle: 'Tayyor — gapiring yoki yozing',
      aiSpeaking: 'AI suhbatlashmoqda...',
      listening: 'Sizni tinglayapman...',
      analyzing: 'Javobingiz tahlil qilinmoqda...',
      paused: 'Suhbat vaqtincha to‘xtatilgan',
    },
    interview: {
      micStart: 'Mikrofonni yoqish',
      micStop: 'To‘xtatish va yuborish',
      voiceMode: 'Ovozli rejim',
      textMode: 'Matnli rejim',
      pauseBtn: 'Pauza',
      resumeBtn: 'Davom ettirish',
      ttsMute: 'Ovozni o‘chirish',
      ttsUnmute: 'Ovozni yoqish',
      finishEarlyBtn: 'Suhbatni yakunlash',
      placeholder: 'Javobingizni tabiiy ravishda yozing yoki mikrofon orqali ayting (Ctrl+Enter yuboradi)...',
      sendBtn: 'Yuborish',
      minWordsNote: 'Kamida 2 so‘z kiriting',
      transcriptTitle: 'Suhbat transkripti',
      memoryTitle: 'AI Xotira & Kontekst',
      memorySkills: 'Aniqlangan ko‘nikmalar',
      memoryProjects: 'Tilga olingan loyihalar',
      memoryVerify: 'Amaliy testda tekshiriladigan',
      memoryEmpty: 'Javoblaringiz davomida AI shu yerda muhim kontekstni to‘playdi.',
      adaptationBadge: 'Moslashuvchan savol',
      languageMismatchTitle: 'Boshqa tilda javob berildi',
      languageSwitchBtn: 'Tilga o‘tish',
      languageKeepBtn: 'Joriy tilda qolish',
      micDeniedError: 'Mikrofon ruxsati berilmadi. Brauzer sozlamalaridan ruxsat bering yoki matnli rejimdan foydalaning.',
      sttUnsupportedError: 'Brauzeringiz real-time ovoz tanishni (SpeechRecognition) qo‘llab-quvvatlamaydi. Matnli rejimda bemalol davom etishingiz mumkin.',
      sttNetworkError: 'Ovozni tanish xizmatida tarmoq xatoligi yuz berdi. Matnli rejimdan foydalaning.',
      silenceHint: 'Gapirib bo‘lganingizdan so‘ng 2.4 soniya jimlikda javob avtomatik yuboriladi.',
      readyNextPhaseTitle: 'Dastlabki AI suhbat yakunlandi!',
      readyNextPhaseDesc: 'Endi AI suhbat davomida yig‘ilgan dalillar asosida sizning kompetensiya profilingizni tuzadi va individual amaliy topshiriqlar yaratadi.',
      buildProfileBtn: 'Profil va individual test yaratish',
      progressLabel: 'Suhbat jarayoni',
      aiIdentityTag: 'ToWork Virtual AI',
    },
    personalize: {
      title: 'Candidate Intelligence Profile',
      subtitle: 'Quyidagi xulosalar faqat suhbatdagi aniq javoblaringizga bog‘langan — asossiz psixologik baholar kiritilmagan.',
      buildingTitle: 'Kompetensiya profili shakllantirilmoqda...',
      buildingDesc: 'Suhbat transkripti tahlil qilinmoqda va har bir xulosa javoblaringiz bilan bog‘lanmoqda.',
      experienceTitle: 'Kasbiy tajriba sharhi',
      techTitle: 'Aniqlangan texnologiya va vositalar',
      projectsTitle: 'Amaliy tajriba va loyihalar',
      strongTitle: 'Dalillangan kuchli kompetensiyalar',
      verifyTitle: 'Amaliy testda tekshirilishi kerak',
      goalsTitle: 'Rivojlanish maqsadlari',
      highlightsTitle: 'Suhbatdagi muhim javoblar',
      levelLabel: 'Aniqlangan daraja',
      testFocusLabel: 'Keyingi test uchun tavsiyalar',
      turnRefPrefix: 'Javob #',
      generateTestBtn: 'Individual amaliy testni boshlash',
      generatingTestTitle: 'Sizga mos amaliy topshiriqlar tayyorlanmoqda...',
      generatingTestDesc: 'Vakansiya mezonlari va suhbat natijalaringiz asosida real ish simulyatsiyasi tuzilmoqda.',
      transparencyNote: 'Har bir kompetensiya da’vosi aniq suhbat bosqichiga bog‘langan.',
    },
    assess: {
      title: 'Individual Amaliy Simulyatsiya',
      subtitle: 'Bu topshiriqlar aynan sizning AI suhbatingiz va vakansiya rubrikasiga moslashtirilgan.',
      taskOf: 'Topshiriq',
      personalizationReason: 'Nega bu topshiriq sizga berildi?',
      scenarioTitle: 'Vaziyat tavsifi',
      expectedOutcome: 'Kutilayotgan natija',
      constraintsTitle: 'Bajarish shartlari',
      rubricTitle: 'Baholash rubrikasi',
      timeRemaining: 'Qolgan vaqt',
      submitTaskBtn: 'Topshiriqni saqlash',
      nextTaskBtn: 'Keyingi topshiriq',
      finishAllBtn: 'Baholash va hisobot olish',
      codeEditorLabel: 'Kod / SQL tahrirlash muhiti',
      explanationLabel: 'Yechimingiz va o‘zgarishlar izohi',
      explanationPlaceholder: 'Muammoni qanday topdingiz, nimani o‘zgartirdingiz va performance/xavfsizlikka ta’siri qanday?',
      runLocalCheckBtn: 'Lokal diagnostika tekshiruvi',
      localCheckPassed: 'Asosiy optimizatsiya / tuzatish patternlari aniqlandi:',
      localCheckHints: 'Tekshirish uchun tavsiya:',
      marketingMetricsTitle: 'Kampaniya ko‘rsatkichlari (reference)',
      marketingBudgetTitle: 'Budjet taqsimoti (%)',
      marketingTotalLabel: 'Jami taqsimot',
      marketingProjectedRoas: 'Taxminiy ROAS',
      marketingProjectedLeads: 'Taxminiy lidlar',
      marketingStrategyLabel: 'Marketing strategiyasi va A/B gipotezalar',
      roleplayTitle: 'Jonli AI Mijoz Simulyatsiyasi',
      roleplayClientBadge: 'AI Mijoz',
      roleplayPlaceholder: 'Mijozga professional javob bering...',
      roleplaySendBtn: 'Javob yuborish',
      roleplayTurnCounter: 'Muloqot navbati',
      roleplayFinalSummaryLabel: 'Yakuniy muzokara / yechim xulosasi',
      financeTableTitle: 'Moliyaviy ma’lumotlar jadvali (P&L vs Cash Flow)',
      financeAuditLabel: 'Topilgan xatolar va tushuntirish',
      financeDiscrepancyLabel: 'Aniqlangan tafovut summasi ($)',
      caseSolutionLabel: 'Tahlil va amaliy yechimingiz',
      minResponseNote: 'Davom etish uchun kamida 15 belgi javob kiriting.',
      submittingReportTitle: 'Uch qismli baholash hisoboti tayyorlanmoqda...',
      submittingReportDesc: 'AI suhbat va amaliy topshiriq natijalari alohida baholanmoqda.',
    },
    analyze: {
      title: 'Yakuniy Dalilli Baholash Hisoboti',
      subtitle: 'Suhbatdagi javoblar va amaliy test natijalari alohida baholangan.',
      tabs: {
        interview: 'A. Suhbat hisoboti',
        practical: 'B. Amaliy test hisoboti',
        final: 'C. Yakuniy kompetensiya',
      },
      totalScoreLabel: 'Umumiy natija',
      interviewScoreLabel: 'AI Suhbat bali',
      practicalScoreLabel: 'Amaliy test bali',
      separateNote: 'Suhbatda yaxshi gapirish amaliy mahorat bilan tenglashtirilmaydi — ikki ko‘rsatkich alohida hisoblanadi.',
      identifiedCompetencies: 'Aniqlangan kompetensiyalar',
      followUpTopics: 'Qo‘shimcha tekshirish kerak',
      completedItems: 'To‘g‘ri bajarilgan jihatlar',
      errorsOrGaps: 'Xatolar va kamchiliklar',
      interviewEvidence: 'Suhbat dalili:',
      practicalEvidence: 'Amaliy dalil:',
      strengthsTitle: 'Kuchli tomonlar',
      developTitle: 'Rivojlantirish kerak',
      hrRecTitle: 'HR uchun tavsiya',
      humanDecisionNotice: 'AI yakuniy ishga qabul qarorini qabul qilmaydi. Bu hisobot HR mutaxassisi ko‘rib chiqishi uchun tayyorlandi.',
      appealTitle: 'Natija bo‘yicha izoh yoki e’tiroz bildirish',
      appealPlaceholder: 'Agar biror baho yoki topshiriq bo‘yicha izohingiz bo‘lsa, shu yerga yozing...',
      appealSubmitBtn: 'Izohni HR ga yuborish',
      appealSavedMsg: 'Izohingiz saqlandi va HR kabinetida ko‘rinadi.',
      printPdfBtn: 'PDF / Chop etish',
      deleteDataBtn: 'Sessiya ma’lumotlarini o‘chirish',
      deleteConfirmText: 'Ushbu suhbat transkripti va shaxsiy sessiya ma’lumotlaringizni o‘chirishni tasdiqlaysizmi?',
      deletedSuccess: 'Sessiya ma’lumotlaringiz o‘chirildi.',
      restartBtn: 'Yangi baholash boshlash',
    },
    hrPanel: {
      title: 'AI Suhbatlar va Individual Testlar',
      subtitle: 'Har bir nomzodning moslashuvchan suhbat transkripti, profili, amaliy simulyatsiyasi va yakuniy hisoboti.',
      kpis: {
        total: 'Jami AI suhbatlar',
        completed: 'Yakunlangan suhbatlar',
        inProgress: 'Jarayondagilar',
        movedToTest: 'Testga o‘tganlar',
      },
      searchPlaceholder: 'Nomzod ismi yoki email...',
      allVacancies: 'Barcha vakansiyalar',
      allPhases: 'Barcha bosqichlar',
      emptyState: 'Filtrga mos AI suhbat sessiyasi topilmadi.',
      viewSessionBtn: 'Ko‘rish',
      demoTag: 'DEMO',
      liveTag: 'REAL',
      aiTag: 'Gemini AI',
      localTag: 'Lokal dvigatel',
      drawerTabs: {
        transcript: 'Transkript',
        profile: 'Profil',
        practical: 'Amaliy Test',
        report: 'Hisobot & HR',
      },
      hrOverrideTitle: 'HR Tekshiruvi va Ballni tuzatish',
      hrOverrideScoreLabel: 'HR yakuniy bali (ixtiyoriy, 0–100)',
      hrDecisionLabel: 'HR qarori',
      hrNoteLabel: 'HR izohi',
      saveReviewBtn: 'HR qarorini saqlash',
      reviewSaved: 'HR qarori va ball saqlandi.',
      printPdfBtn: 'PDF hisobot',
      candidateAppealLabel: 'Nomzod izohi / e’tirozi',
      noDataYet: 'Bu bosqich hali yakunlanmagan.',
      viewAiTranscriptShortcut: 'AI Suhbat & Transkriptni ko‘rish',
      interviewScoreShort: 'Suhbat',
      practicalScoreShort: 'Amaliy',
      durationLabel: 'Suhbat vaqti (daq)',
      questionsLabel: 'AI savollar soni',
    },
  },
  ru: {
    phases: {
      understand: { label: '1. Понимание', short: 'Контекст', desc: 'Вакансия, согласие и профиль' },
      interview: { label: '2. AI-интервью', short: 'Интервью', desc: 'Адаптивный голосовой / текстовый диалог' },
      personalize: { label: '3. Профиль и Тест', short: 'Профиль', desc: 'Индивидуальный профиль и задачи' },
      assess: { label: '4. Практика', short: 'Практика', desc: 'Симуляция реальной работы' },
      analyze: { label: '5. Анализ', short: 'Отчёт', desc: 'Отчёт из 3 разделов с фактами' },
    },
    stages: {
      greeting: 'Знакомство',
      education_career: 'Образование и опыт',
      projects: 'Практические проекты',
      domain_knowledge: 'Проф. знания',
      problem_solving: 'Решение проблем',
      workplace_scenario: 'Рабочие ситуации',
      strengths_gaps: 'Сильные и слабые стороны',
    },
    openingGreeting:
      'Здравствуйте! Добро пожаловать на платформу ToWork. Я — ваш виртуальный AI-интервьюер, который поможет пройти предварительную беседу и оценку для этой вакансии. Сначала мы немного познакомимся, а затем проверим ваши навыки на индивидуальных практических заданиях. Вы готовы?',
    engineBadge: {
      liveAi: 'Gemini Live AI активен',
      localFallback: 'Локальный адаптивный движок (GEMINI_API_KEY не задан)',
      checking: 'Проверка подключения AI...',
    },
    header: {
      switchToClassic: 'Классический CV-режим',
      exit: 'Выйти',
      virtualNotice: 'Виртуальный AI-интервьюер — финальное решение принимает HR',
      offlineWarning: 'Нет соединения с интернетом. Ответ сохранён локально и будет доступен после восстановления сети.',
    },
    understand: {
      title: 'ToWork AI Interview Agent',
      subtitle: 'Сначала AI поймёт ваш опыт в естественной беседе, а затем создаст индивидуальные практические задания.',
      selectVacancy: 'Выберите вакансию',
      candidateInfo: 'Данные кандидата',
      fullNameLabel: 'Имя и фамилия',
      fullNamePlaceholder: 'Например: Алишер Каримов',
      emailLabel: 'Email',
      emailPlaceholder: 'alisher@example.uz',
      languageLabel: 'Язык интервью',
      resumeOptionalTitle: 'Загрузить резюме (необязательно — PDF / DOCX)',
      resumeOptionalHint: 'Личные контакты маскируются автоматически. Резюме помогает глубже адаптировать вопросы.',
      resumeParsedBadge: 'Резюме прочитано, PII замаскированы',
      rubricPreviewTitle: 'Заранее известная 100-балльная рубрика',
      interviewMetaDuration: 'Длительность',
      interviewMetaQuestions: 'Кол-во вопросов',
      consentTitle: 'Согласие на обработку данных и честную оценку',
      consentAi: 'Я понимаю, что интервью проводит виртуальный AI-интервьюер, а результаты сохраняются для проверки HR-специалистом.',
      consentVoice: 'При использовании голоса микрофон используется исключительно для преобразования речи в текст (STT).',
      consentFairness: 'Я ознакомлен, что пол, возраст, национальность, внешность, тон голоса и акцент не оцениваются.',
      fairnessPledge: 'AI оценивает только смысл ответов и практические решения. Финальное решение о найме принимает человек (HR).',
      retentionNote: 'Срок хранения данных: 90 дней. Вы можете удалить данные своей сессии на странице отчёта.',
      startBtn: 'Начать AI-интервью',
      resumeFoundTitle: 'Найдена незавершённая сессия',
      resumeFoundDesc: 'Вы можете продолжить с места остановки или начать заново.',
      resumeContinueBtn: 'Продолжить',
      resumeStartNewBtn: 'Начать заново',
      validationNameEmail: 'Пожалуйста, укажите имя и корректный email.',
      validationConsent: 'Подтвердите все пункты согласия, чтобы продолжить.',
    },
    voiceStatus: {
      idle: 'Готов — говорите или печатайте',
      aiSpeaking: 'AI ведёт беседу...',
      listening: 'Слушаю вас...',
      analyzing: 'Ваш ответ анализируется...',
      paused: 'Интервью на паузе',
    },
    interview: {
      micStart: 'Включить микрофон',
      micStop: 'Остановить и отправить',
      voiceMode: 'Голос',
      textMode: 'Текст',
      pauseBtn: 'Пауза',
      resumeBtn: 'Продолжить',
      ttsMute: 'Выкл. звук',
      ttsUnmute: 'Вкл. звук',
      finishEarlyBtn: 'Завершить беседу',
      placeholder: 'Отвечайте естественно или используйте микрофон (Ctrl+Enter для отправки)...',
      sendBtn: 'Отправить',
      minWordsNote: 'Введите минимум 2 слова',
      transcriptTitle: 'Транскрипт беседы',
      memoryTitle: 'Память и контекст AI',
      memorySkills: 'Навыки',
      memoryProjects: 'Проекты',
      memoryVerify: 'Для проверки в тесте',
      memoryEmpty: 'По ходу диалога AI собирает здесь ключевой контекст.',
      adaptationBadge: 'Адаптивный вопрос',
      languageMismatchTitle: 'Обнаружен ответ на другом языке',
      languageSwitchBtn: 'Переключить на',
      languageKeepBtn: 'Остаться на текущем',
      micDeniedError: 'Доступ к микрофону отклонён. Разрешите его в браузере или используйте текстовый режим.',
      sttUnsupportedError: 'Ваш браузер не поддерживает SpeechRecognition. Продолжайте в текстовом режиме.',
      sttNetworkError: 'Сетевая ошибка распознавания речи. Используйте текстовый режим.',
      silenceHint: 'После 2.4 сек тишины ответ отправится автоматически.',
      readyNextPhaseTitle: 'Предварительное AI-интервью завершено!',
      readyNextPhaseDesc: 'Теперь AI сформирует ваш профиль компетенций с привязкой к ответам и подготовит индивидуальные задания.',
      buildProfileBtn: 'Создать профиль и тест',
      progressLabel: 'Прогресс беседы',
      aiIdentityTag: 'ToWork Virtual AI',
    },
    personalize: {
      title: 'Candidate Intelligence Profile',
      subtitle: 'Каждый вывод привязан к конкретному ответу в транскрипте — без психологических догадок.',
      buildingTitle: 'Формирование профиля компетенций...',
      buildingDesc: 'Анализируем транскрипт и связываем факты с вашими ответами.',
      experienceTitle: 'Обзор опыта',
      techTitle: 'Выявленные технологии и инструменты',
      projectsTitle: 'Проекты и практика',
      strongTitle: 'Подтверждённые компетенции',
      verifyTitle: 'Требуют практической проверки',
      goalsTitle: 'Цели развития',
      highlightsTitle: 'Ключевые ответы',
      levelLabel: 'Определённый уровень',
      testFocusLabel: 'Рекомендации для теста',
      turnRefPrefix: 'Ответ #',
      generateTestBtn: 'Начать индивидуальный тест',
      generatingTestTitle: 'Готовим персональные задания...',
      generatingTestDesc: 'Подбираем рабочие симуляции по компетенциям вакансии и результатам диалога.',
      transparencyNote: 'Каждый вывод ссылается на номер ответа в интервью.',
    },
    assess: {
      title: 'Индивидуальная рабочая симуляция',
      subtitle: 'Задания адаптированы под ваше интервью и критерии вакансии.',
      taskOf: 'Задание',
      personalizationReason: 'Почему выбрано это задание?',
      scenarioTitle: 'Описание ситуации',
      expectedOutcome: 'Ожидаемый результат',
      constraintsTitle: 'Условия выполнения',
      rubricTitle: 'Рубрика оценки',
      timeRemaining: 'Осталось времени',
      submitTaskBtn: 'Сохранить задание',
      nextTaskBtn: 'Следующее задание',
      finishAllBtn: 'Оценить и получить отчёт',
      codeEditorLabel: 'Редактор кода / SQL',
      explanationLabel: 'Пояснение решения',
      explanationPlaceholder: 'Опишите причину проблемы, ваши изменения и влияние на производительность/безопасность.',
      runLocalCheckBtn: 'Локальная диагностика',
      localCheckPassed: 'Найдены ключевые паттерны решения:',
      localCheckHints: 'Рекомендуем проверить:',
      marketingMetricsTitle: 'Метрики кампании (справка)',
      marketingBudgetTitle: 'Распределение бюджета (%)',
      marketingTotalLabel: 'Сумма',
      marketingProjectedRoas: 'Прогноз ROAS',
      marketingProjectedLeads: 'Прогноз лидов',
      marketingStrategyLabel: 'Стратегия и A/B гипотезы',
      roleplayTitle: 'Живой AI-клиент',
      roleplayClientBadge: 'AI Клиент',
      roleplayPlaceholder: 'Ответьте клиенту профессионально...',
      roleplaySendBtn: 'Отправить',
      roleplayTurnCounter: 'Ход диалога',
      roleplayFinalSummaryLabel: 'Итог переговоров / решения',
      financeTableTitle: 'Финансовая таблица (P&L vs Cash Flow)',
      financeAuditLabel: 'Найденные ошибки и разбор',
      financeDiscrepancyLabel: 'Сумма расхождения ($)',
      caseSolutionLabel: 'Анализ и практическое решение',
      minResponseNote: 'Введите минимум 15 символов.',
      submittingReportTitle: 'Формируем отчёт из 3 разделов...',
      submittingReportDesc: 'Интервью и практический тест оцениваются раздельно.',
    },
    analyze: {
      title: 'Финальный отчёт с доказательствами',
      subtitle: 'Результаты интервью и практического теста рассчитаны раздельно.',
      tabs: {
        interview: 'A. Отчёт по интервью',
        practical: 'B. Отчёт по тесту',
        final: 'C. Итоговые компетенции',
      },
      totalScoreLabel: 'Общий балл',
      interviewScoreLabel: 'Балл за интервью',
      practicalScoreLabel: 'Балл за практику',
      separateNote: 'Убедительная речь на интервью не заменяет практику — показатели разделены.',
      identifiedCompetencies: 'Выявленные компетенции',
      followUpTopics: 'Для дополнительной проверки',
      completedItems: 'Выполнено верно',
      errorsOrGaps: 'Ошибки и пробелы',
      interviewEvidence: 'Факт из интервью:',
      practicalEvidence: 'Факт из практики:',
      strengthsTitle: 'Сильные стороны',
      developTitle: 'Зоны роста',
      hrRecTitle: 'Рекомендация для HR',
      humanDecisionNotice: 'AI не принимает финальное решение о найме. Отчёт предназначен для HR-специалиста.',
      appealTitle: 'Комментарий или апелляция по результату',
      appealPlaceholder: 'Напишите свой комментарий к оценке...',
      appealSubmitBtn: 'Отправить HR',
      appealSavedMsg: 'Комментарий сохранён и виден HR.',
      printPdfBtn: 'PDF / Печать',
      deleteDataBtn: 'Удалить данные сессии',
      deleteConfirmText: 'Подтверждаете удаление транскрипта и данных этой сессии?',
      deletedSuccess: 'Данные сессии удалены.',
      restartBtn: 'Начать заново',
    },
    hrPanel: {
      title: 'AI-интервью и персональные тесты',
      subtitle: 'Транскрипты адаптивных бесед, профили компетенций, рабочие симуляции и финальные отчёты.',
      kpis: {
        total: 'Всего AI-интервью',
        completed: 'Завершены',
        inProgress: 'В процессе',
        movedToTest: 'Допущены к тесту',
      },
      searchPlaceholder: 'Имя кандидата или email...',
      allVacancies: 'Все вакансии',
      allPhases: 'Все этапы',
      emptyState: 'Сессии AI-интервью не найдены.',
      viewSessionBtn: 'Открыть',
      demoTag: 'DEMO',
      liveTag: 'REAL',
      aiTag: 'Gemini AI',
      localTag: 'Локальный движок',
      drawerTabs: {
        transcript: 'Транскрипт',
        profile: 'Профиль',
        practical: 'Практика',
        report: 'Отчёт и HR',
      },
      hrOverrideTitle: 'Проверка HR и корректировка балла',
      hrOverrideScoreLabel: 'Итоговый балл HR (необяз., 0–100)',
      hrDecisionLabel: 'Решение HR',
      hrNoteLabel: 'Заметка HR',
      saveReviewBtn: 'Сохранить решение HR',
      reviewSaved: 'Решение и балл сохранены.',
      printPdfBtn: 'PDF отчёт',
      candidateAppealLabel: 'Комментарий кандидата',
      noDataYet: 'Этап ещё не завершён.',
      viewAiTranscriptShortcut: 'Открыть AI-интервью и транскрипт',
      interviewScoreShort: 'Интервью',
      practicalScoreShort: 'Практика',
      durationLabel: 'Длительность (мин)',
      questionsLabel: 'Кол-во вопросов AI',
    },
  },
  en: {
    phases: {
      understand: { label: '1. Understand', short: 'Understand', desc: 'Vacancy, consent & context' },
      interview: { label: '2. AI Interview', short: 'Interview', desc: 'Adaptive voice / text conversation' },
      personalize: { label: '3. Profile & Test', short: 'Profile', desc: 'Intelligence profile & tailored tasks' },
      assess: { label: '4. Practical Test', short: 'Simulation', desc: 'Real-world work simulations' },
      analyze: { label: '5. Analyze', short: 'Report', desc: '3-part evidence-backed report' },
    },
    stages: {
      greeting: 'Introduction',
      education_career: 'Education & Experience',
      projects: 'Practical Projects',
      domain_knowledge: 'Domain Knowledge',
      problem_solving: 'Problem Solving',
      workplace_scenario: 'Workplace Scenarios',
      strengths_gaps: 'Strengths & Growth Areas',
    },
    openingGreeting:
      'Hello! Welcome to ToWork. I am your virtual AI interviewer here to guide you through the preparation and assessment process for this role. First we will get to know each other briefly, then we will test your skills through personalized practical tasks. Are you ready?',
    engineBadge: {
      liveAi: 'Gemini Live AI Active',
      localFallback: 'Local Adaptive Engine (GEMINI_API_KEY not configured)',
      checking: 'Checking AI connection...',
    },
    header: {
      switchToClassic: 'Classic CV Mode',
      exit: 'Exit',
      virtualNotice: 'Virtual AI interviewer — human HR makes the final decision',
      offlineWarning: 'You are offline. Progress is saved locally and you can continue once reconnected.',
    },
    understand: {
      title: 'ToWork AI Interview Agent',
      subtitle: 'First our AI gets to know your real experience in natural conversation, then builds individualized practical tasks for you.',
      selectVacancy: 'Select vacancy',
      candidateInfo: 'Candidate details',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'e.g. Alisher Karimov',
      emailLabel: 'Email address',
      emailPlaceholder: 'alisher@example.uz',
      languageLabel: 'Interview language',
      resumeOptionalTitle: 'Upload resume (optional — PDF / DOCX)',
      resumeOptionalHint: 'Personal contacts are automatically masked. Adding a CV deepens adaptive follow-up questions.',
      resumeParsedBadge: 'Resume parsed & PII masked',
      rubricPreviewTitle: 'Predefined 100-point assessment rubric',
      interviewMetaDuration: 'Est. duration',
      interviewMetaQuestions: 'Question count',
      consentTitle: 'Privacy, voice processing & fairness consent',
      consentAi: 'I understand this interview is conducted by a virtual AI interviewer and saved for human HR review.',
      consentVoice: 'When using voice mode, my microphone is used solely for speech-to-text (STT) transcription.',
      consentFairness: 'I understand gender, age, nationality, appearance, vocal tone, and accent are never scored.',
      fairnessPledge: 'AI only evaluates job-relevant answer substance and practical evidence. A human HR reviewer always makes the final hiring decision.',
      retentionNote: 'Retention policy: 90 days. You may delete your session data anytime from the report screen.',
      startBtn: 'Start AI Interview',
      resumeFoundTitle: 'Unfinished session found',
      resumeFoundDesc: 'You can continue where you left off or start a fresh session.',
      resumeContinueBtn: 'Resume session',
      resumeStartNewBtn: 'Start fresh',
      validationNameEmail: 'Please enter your full name and a valid email address.',
      validationConsent: 'Please confirm all consent checkboxes to continue.',
    },
    voiceStatus: {
      idle: 'Ready — speak or type',
      aiSpeaking: 'AI is speaking...',
      listening: 'Listening to you...',
      analyzing: 'Analyzing your answer...',
      paused: 'Interview paused',
    },
    interview: {
      micStart: 'Turn on microphone',
      micStop: 'Stop & send',
      voiceMode: 'Voice mode',
      textMode: 'Text mode',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      ttsMute: 'Mute voice',
      ttsUnmute: 'Unmute voice',
      finishEarlyBtn: 'Finish interview',
      placeholder: 'Respond naturally or use the microphone (Ctrl+Enter to send)...',
      sendBtn: 'Send',
      minWordsNote: 'Enter at least 2 words',
      transcriptTitle: 'Live transcript',
      memoryTitle: 'AI Memory & Context',
      memorySkills: 'Detected skills',
      memoryProjects: 'Mentioned projects',
      memoryVerify: 'Queued for practical test',
      memoryEmpty: 'Key context from your answers appears here as you converse.',
      adaptationBadge: 'Adaptive follow-up',
      languageMismatchTitle: 'Reply detected in another language',
      languageSwitchBtn: 'Switch to',
      languageKeepBtn: 'Keep current',
      micDeniedError: 'Microphone permission was denied. Allow mic access in browser settings or switch to text mode.',
      sttUnsupportedError: 'Your browser does not support SpeechRecognition. You can continue seamlessly in text mode.',
      sttNetworkError: 'Speech recognition encountered a network error. Please use text mode.',
      silenceHint: 'After 2.4s of silence, your spoken response submits automatically.',
      readyNextPhaseTitle: 'Initial AI interview complete!',
      readyNextPhaseDesc: 'Next, AI builds your evidence-linked competency profile and generates individualized practical tasks.',
      buildProfileBtn: 'Build profile & tailored test',
      progressLabel: 'Interview progress',
      aiIdentityTag: 'ToWork Virtual AI',
    },
    personalize: {
      title: 'Candidate Intelligence Profile',
      subtitle: 'Every insight is linked directly to your transcript — zero unsupported psychological claims.',
      buildingTitle: 'Building your competency profile...',
      buildingDesc: 'Analyzing transcript turns and linking evidence to every finding.',
      experienceTitle: 'Experience overview',
      techTitle: 'Detected technologies & tools',
      projectsTitle: 'Practical projects & work',
      strongTitle: 'Evidenced strengths',
      verifyTitle: 'Competencies to verify practically',
      goalsTitle: 'Stated growth goals',
      highlightsTitle: 'Key interview highlights',
      levelLabel: 'Estimated level',
      testFocusLabel: 'Recommended test focus',
      turnRefPrefix: 'Turn #',
      generateTestBtn: 'Launch personalized practical test',
      generatingTestTitle: 'Generating tailored practical tasks...',
      generatingTestDesc: 'Crafting realistic simulations anchored to vacancy rubrics and interview signals.',
      transparencyNote: 'Every claim references an exact interview turn.',
    },
    assess: {
      title: 'Personalized Work Simulation',
      subtitle: 'Tasks are customized to your AI interview and vacancy competencies.',
      taskOf: 'Task',
      personalizationReason: 'Why was this task chosen for you?',
      scenarioTitle: 'Scenario',
      expectedOutcome: 'Expected outcome',
      constraintsTitle: 'Constraints',
      rubricTitle: 'Grading rubric',
      timeRemaining: 'Time remaining',
      submitTaskBtn: 'Save task',
      nextTaskBtn: 'Next task',
      finishAllBtn: 'Evaluate & view report',
      codeEditorLabel: 'Code / SQL editor',
      explanationLabel: 'Your solution explanation',
      explanationPlaceholder: 'Explain root cause, changes made, and performance/security impact.',
      runLocalCheckBtn: 'Run local diagnostic check',
      localCheckPassed: 'Key solution patterns detected:',
      localCheckHints: 'Consider checking:',
      marketingMetricsTitle: 'Campaign metrics (reference)',
      marketingBudgetTitle: 'Budget allocation (%)',
      marketingTotalLabel: 'Total allocation',
      marketingProjectedRoas: 'Projected ROAS',
      marketingProjectedLeads: 'Projected leads',
      marketingStrategyLabel: 'Strategy & A/B hypotheses',
      roleplayTitle: 'Live AI Client Role-Play',
      roleplayClientBadge: 'AI Client',
      roleplayPlaceholder: 'Reply professionally to the client...',
      roleplaySendBtn: 'Send reply',
      roleplayTurnCounter: 'Exchange',
      roleplayFinalSummaryLabel: 'Final resolution / negotiation summary',
      financeTableTitle: 'Financial table (P&L vs Cash Flow)',
      financeAuditLabel: 'Identified errors & explanation',
      financeDiscrepancyLabel: 'Discrepancy amount ($)',
      caseSolutionLabel: 'Analysis & practical solution',
      minResponseNote: 'Please enter at least 15 characters.',
      submittingReportTitle: 'Generating 3-part competency report...',
      submittingReportDesc: 'Interview and practical test are evaluated separately.',
    },
    analyze: {
      title: 'Evidence-Backed Assessment Report',
      subtitle: 'Interview performance and practical test results are scored independently.',
      tabs: {
        interview: 'A. Interview Report',
        practical: 'B. Practical Test Report',
        final: 'C. Final Competency Report',
      },
      totalScoreLabel: 'Overall score',
      interviewScoreLabel: 'Interview score',
      practicalScoreLabel: 'Practical score',
      separateNote: 'Strong verbal answers are never equated with hands-on skill — both scores remain separate.',
      identifiedCompetencies: 'Identified competencies',
      followUpTopics: 'Topics needing follow-up',
      completedItems: 'Completed correctly',
      errorsOrGaps: 'Errors & gaps',
      interviewEvidence: 'Interview evidence:',
      practicalEvidence: 'Practical evidence:',
      strengthsTitle: 'Strengths',
      developTitle: 'Areas to develop',
      hrRecTitle: 'HR recommendation',
      humanDecisionNotice: 'AI does not make final hiring decisions. This report supports human HR review.',
      appealTitle: 'Submit comment or appeal',
      appealPlaceholder: 'Share any context or objection regarding your assessment...',
      appealSubmitBtn: 'Send to HR',
      appealSavedMsg: 'Your comment has been saved for HR review.',
      printPdfBtn: 'Print / PDF',
      deleteDataBtn: 'Delete my session data',
      deleteConfirmText: 'Are you sure you want to delete this interview transcript and personal session data?',
      deletedSuccess: 'Your session data has been deleted.',
      restartBtn: 'Start new assessment',
    },
    hrPanel: {
      title: 'AI Interviews & Tailored Tests',
      subtitle: 'Inspect adaptive transcripts, intelligence profiles, work simulations, and final evidence-backed reports.',
      kpis: {
        total: 'Total AI Interviews',
        completed: 'Completed',
        inProgress: 'In Progress',
        movedToTest: 'Advanced to Test',
      },
      searchPlaceholder: 'Candidate name or email...',
      allVacancies: 'All vacancies',
      allPhases: 'All phases',
      emptyState: 'No AI interview sessions match your filters.',
      viewSessionBtn: 'Inspect',
      demoTag: 'DEMO',
      liveTag: 'LIVE',
      aiTag: 'Gemini AI',
      localTag: 'Local Engine',
      drawerTabs: {
        transcript: 'Transcript',
        profile: 'Profile',
        practical: 'Practical Test',
        report: 'Report & HR',
      },
      hrOverrideTitle: 'HR Review & Score Override',
      hrOverrideScoreLabel: 'HR final score override (optional, 0–100)',
      hrDecisionLabel: 'HR decision',
      hrNoteLabel: 'HR notes',
      saveReviewBtn: 'Save HR review',
      reviewSaved: 'HR review saved.',
      printPdfBtn: 'PDF report',
      candidateAppealLabel: 'Candidate comment / appeal',
      noDataYet: 'This phase has not been completed yet.',
      viewAiTranscriptShortcut: 'View AI Interview & Transcript',
      interviewScoreShort: 'Interview',
      practicalScoreShort: 'Practical',
      durationLabel: 'Duration (min)',
      questionsLabel: 'AI questions',
    },
  },
};
