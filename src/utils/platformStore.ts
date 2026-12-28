import type { DifficultyLevel, DirectionId, Language } from '../types/interview';
import type { AgentInterviewSession, VacancyInterviewConfig } from '../types/agent';
import type {
  AssessmentTask,
  AuditLogEntry,
  CandidateRecord,
  CompanyProfile,
  CompetencyCriterion,
  HrDecision,
  PlanDefinition,
  PlatformState,
  ProfessionTrack,
  Vacancy,
  VacancyStatus,
} from '../types/platform';

function makeDefaultInterviewConfig(
  level: DifficultyLevel,
  language: Language,
  skills: string[]
): VacancyInterviewConfig {
  return {
    durationMinutes: 8,
    maxQuestions: 6,
    difficulty: level,
    language,
    focusCompetencies: skills.slice(0, 5),
  };
}

const PLATFORM_STORAGE_KEY = 'towork_b2b_store_v1';

export const DEFAULT_RUBRIC: CompetencyCriterion[] = [
  { id: 'tech', label: { uz: 'Texnik / Kasbiy bilim', ru: 'Проф. знания', en: 'Technical Knowledge' }, weight: 30 },
  { id: 'practice', label: { uz: 'Amaliy topshiriq', ru: 'Практическое задание', en: 'Practical Task' }, weight: 30 },
  { id: 'problem', label: { uz: 'Muammoni yechish', ru: 'Решение проблем', en: 'Problem Solving' }, weight: 20 },
  { id: 'comm', label: { uz: 'Kasbiy muloqot', ru: 'Деловая коммуникация', en: 'Communication' }, weight: 10 },
  { id: 'analysis', label: { uz: 'Tahliliy fikrlash', ru: 'Аналитика', en: 'Analytical Thinking' }, weight: 10 },
];

export const TRACK_TO_DIRECTION: Record<ProfessionTrack, DirectionId> = {
  it_software: 'backend',
  marketing_smm: 'marketing',
  sales_support: 'marketing',
  finance_accounting: 'finance',
  ui_ux: 'frontend',
};

export const PLANS: PlanDefinition[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceMonthlyUsd: 49,
    vacanciesLimit: 3,
    assessmentsLimit: 50,
    voiceAi: false,
    teamSeats: 2,
  },
  {
    id: 'professional',
    name: 'Professional',
    priceMonthlyUsd: 149,
    vacanciesLimit: 15,
    assessmentsLimit: 300,
    voiceAi: true,
    teamSeats: 8,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceMonthlyUsd: null,
    vacanciesLimit: 999,
    assessmentsLimit: 5000,
    voiceAi: true,
    teamSeats: 50,
  },
];

export function generateStarterTasks(
  title: string,
  track: ProfessionTrack,
  skills: string[],
  level: DifficultyLevel
): AssessmentTask[] {
  const skillText = skills.slice(0, 3).join(', ') || title;
  const uid = () => Math.random().toString(36).slice(2, 8);

  if (track === 'it_software') {
    return [
      {
        id: `task-${uid()}`,
        title: `${title}: API & Performance Debugging (${level.toUpperCase()})`,
        type: 'debug',
        prompt: `${skillText} stekida sekin ishlayotgan endpointni diagnostika qiling va 1M+ yozuv uchun optimizatsiya rejasini yozing.`,
        durationMinutes: 20,
        approved: true,
      },
      {
        id: `task-${uid()}`,
        title: 'Amaliy Mini-Arxitektura',
        type: 'practical',
        prompt: `Yuqori yuklamali tizimda rate limiting, xatoliklar nazorati va xavfsiz validatsiya oqimini loyihalang.`,
        durationMinutes: 20,
        approved: true,
      },
    ];
  }

  if (track === 'marketing_smm') {
    return [
      {
        id: `task-${uid()}`,
        title: 'Growth Voronka va Budjet Taqsimoti',
        type: 'case',
        prompt: `$1,500 budjet bilan 14 kunlik kampaniya rejasini tuzing: auditoriya, kreativ gipotezalar, kutilayotgan CPL, ROAS va CAC/LTV.`,
        durationMinutes: 20,
        approved: true,
      },
      {
        id: `task-${uid()}`,
        title: 'Kampaniya Audit Topshirig‘i',
        type: 'practical',
        prompt: `${skillText} ko‘rsatkichlari pasayganda diagnostika qadamlarini va A/B test gipotezalarini tayyorlang.`,
        durationMinutes: 15,
        approved: true,
      },
    ];
  }

  if (track === 'sales_support') {
    return [
      {
        id: `task-${uid()}`,
        title: 'Ovozli Mijoz Simulyatsiyasi (Voice AI)',
        type: 'voice',
        prompt: `“Mahsulotingiz raqobatchilarnikidan qimmatroq” degan e’tirozga AI mijoz bilan jonli suhbatda javob bering va qiymatni asoslang.`,
        durationMinutes: 15,
        approved: true,
      },
      {
        id: `task-${uid()}`,
        title: 'Murakkab Mijoz Muammosini Yechish',
        type: 'case',
        prompt: `Norozilik bildirgan B2B mijozni saqlab qolish bo‘yicha muzokara ssenariysini va taklifingizni yozing.`,
        durationMinutes: 15,
        approved: true,
      },
    ];
  }

  if (track === 'finance_accounting') {
    return [
      {
        id: `task-${uid()}`,
        title: 'P&L vs Cash Flow Diagnostikasi',
        type: 'case',
        prompt: `Foydada turgan korxonada kassa uzilishi (Cash Gap) sabablarini toping va 13 haftalik to‘lov kalendari taklifini bering.`,
        durationMinutes: 20,
        approved: true,
      },
      {
        id: `task-${uid()}`,
        title: `${skillText} Xatolar Auditi`,
        type: 'practical',
        prompt: `Hisobotdagi dublikat va formulaviy xatolarni reconciliation orqali aniqlash usulingizni tushuntiring.`,
        durationMinutes: 15,
        approved: true,
      },
    ];
  }

  return [
    {
      id: `task-${uid()}`,
      title: 'UX Muammo Tahlili va Redesign',
      type: 'practical',
      prompt: `Ro‘yxatdan o‘tish oqimida konversiya 42% ga tushib ketgan. Foydalanuvchi muammosini aniqlab, yangi UX yechim bering.`,
      durationMinutes: 20,
      approved: true,
    },
    {
      id: `task-${uid()}`,
      title: 'Dizayn Qarorini Himoya Qilish',
      type: 'case',
      prompt: `${skillText} asosida komponentlar tizimi va mobil responsivlik qarorlarini biznes metrikalari bilan asoslang.`,
      durationMinutes: 15,
      approved: true,
    },
  ];
}

function makeSeedState(): PlatformState {
  const companies: CompanyProfile[] = [
    {
      id: 'comp-algorix',
      name: 'Algorix Digital LLC',
      industry: 'IT & FinTech',
      website: 'https://towork.uz',
      location: 'Toshkent, O‘zbekiston',
      plan: 'professional',
      status: 'approved',
      assessmentsUsed: 42,
      assessmentsLimit: 300,
      vacanciesLimit: 15,
      createdAt: '2026-01-05T09:00:00.000Z',
      isDemo: true,
      members: [
        { id: 'mem-1', fullName: 'Dilshoda Karimova', email: 'hr@towork.uz', role: 'owner', addedAt: '2026-01-05T09:00:00.000Z' },
        { id: 'mem-2', fullName: 'Azizbek Abdunazarov', email: 'axi@towork.uz', role: 'reviewer', addedAt: '2026-01-12T10:30:00.000Z' },
      ],
    },
    {
      id: 'comp-silkroad',
      name: 'SilkRoad Commerce',
      industry: 'E-Commerce & Retail',
      website: 'https://example.uz',
      location: 'Samarqand, O‘zbekiston',
      plan: 'starter',
      status: 'approved',
      assessmentsUsed: 27,
      assessmentsLimit: 50,
      vacanciesLimit: 3,
      createdAt: '2026-02-01T08:00:00.000Z',
      isDemo: true,
      members: [
        { id: 'mem-3', fullName: 'Nodira Yusupova', email: 'hr@silkroad.uz', role: 'owner', addedAt: '2026-02-01T08:00:00.000Z' },
      ],
    },
    {
      id: 'comp-nexamed',
      name: 'NexaMed Group',
      industry: 'Healthcare & Services',
      website: 'https://nexamed.uz',
      location: 'Andijon, O‘zbekiston',
      plan: 'enterprise',
      status: 'pending',
      assessmentsUsed: 0,
      assessmentsLimit: 5000,
      vacanciesLimit: 999,
      createdAt: '2026-02-18T11:20:00.000Z',
      isDemo: true,
      members: [
        { id: 'mem-4', fullName: 'Kamoliddin Rasulov', email: 'talent@nexamed.uz', role: 'owner', addedAt: '2026-02-18T11:20:00.000Z' },
      ],
    },
  ];

  const vacancies: Vacancy[] = [
    {
      id: 'vac-backend-1',
      companyId: 'comp-algorix',
      title: 'Senior Python Backend Engineer',
      track: 'it_software',
      legacyDirection: 'backend',
      level: 'middle',
      description: 'Yuqori yuklamali FastAPI mikroservislari, PostgreSQL va Redis arxitekturasini qurish.',
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
      deadlineDays: 7,
      maxCandidates: 40,
      language: 'uz',
      inviteToken: 'py-backend-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Senior Python Backend Engineer', 'it_software', ['Python', 'FastAPI', 'PostgreSQL'], 'middle'),
      voiceEnabled: true,
      createdAt: '2026-02-02T10:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-mkt-1',
      companyId: 'comp-algorix',
      title: 'Growth & Digital Marketer',
      track: 'marketing_smm',
      legacyDirection: 'marketing',
      level: 'junior',
      description: 'Meta/Telegram Ads kampaniyalari, ROAS va CRM savdo voronkasini boshqarish.',
      skills: ['Meta Ads', 'ROAS', 'CRM Funnel', 'A/B Testing'],
      deadlineDays: 5,
      maxCandidates: 30,
      language: 'uz',
      inviteToken: 'growth-mkt-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Growth & Digital Marketer', 'marketing_smm', ['Meta Ads', 'ROAS', 'CRM Funnel'], 'junior'),
      voiceEnabled: false,
      createdAt: '2026-02-05T14:20:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-sales-1',
      companyId: 'comp-algorix',
      title: 'B2B Sales Account Manager',
      track: 'sales_support',
      legacyDirection: 'marketing',
      level: 'middle',
      description: 'Korporativ mijozlar bilan muzokara, e’tirozlarni yopish va Voice AI simulyatsiyasi.',
      skills: ['B2B Sales', 'Negotiation', 'CRM', 'Objection Handling'],
      deadlineDays: 5,
      maxCandidates: 25,
      language: 'uz',
      inviteToken: 'b2b-sales-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('B2B Sales Account Manager', 'sales_support', ['B2B Sales', 'Negotiation', 'CRM'], 'middle'),
      voiceEnabled: true,
      createdAt: '2026-02-08T09:15:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-fin-1',
      companyId: 'comp-algorix',
      title: 'Moliyaviy Tahlilchi (FP&A)',
      track: 'finance_accounting',
      legacyDirection: 'finance',
      level: 'junior',
      description: 'P&L, Cash Flow va Unit Economics modellarini tayyorlash hamda xatolarni topish.',
      skills: ['P&L', 'Cash Flow', 'Excel', 'SQL', 'Unit Economics'],
      deadlineDays: 10,
      maxCandidates: 20,
      language: 'uz',
      inviteToken: 'fpa-analyst-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Moliyaviy Tahlilchi (FP&A)', 'finance_accounting', ['P&L', 'Cash Flow', 'Excel'], 'junior'),
      voiceEnabled: false,
      createdAt: '2026-02-11T16:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-uiux-1',
      companyId: 'comp-algorix',
      title: 'Senior Product UI/UX Designer',
      track: 'ui_ux',
      legacyDirection: 'frontend',
      level: 'middle',
      description: 'B2B SaaS dizayn tizimi, Figma prototiplar va UX tadqiqotlar.',
      skills: ['Figma', 'Design System', 'UX Audit', 'Prototyping'],
      deadlineDays: 7,
      maxCandidates: 20,
      language: 'uz',
      inviteToken: 'uiux-lead-2026',
      status: 'paused',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Senior Product UI/UX Designer', 'ui_ux', ['Figma', 'Design System', 'UX Audit'], 'middle'),
      voiceEnabled: false,
      interviewConfig: makeDefaultInterviewConfig('middle', 'uz', ['Figma', 'Design System', 'UX Audit', 'Prototyping']),
      createdAt: '2026-02-12T12:40:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-frontend-1',
      companyId: 'comp-algorix',
      title: 'Frontend React & TypeScript Developer',
      track: 'it_software',
      legacyDirection: 'frontend',
      level: 'middle',
      description: 'React, TypeScript va zamonaviy UI performance optimizatsiyasi bo‘yicha amaliy baholash.',
      skills: ['React', 'TypeScript', 'Next.js', 'REST API', 'Performance'],
      deadlineDays: 7,
      maxCandidates: 35,
      language: 'uz',
      inviteToken: 'react-fe-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Frontend React & TypeScript Developer', 'it_software', ['React', 'TypeScript', 'Performance'], 'middle'),
      voiceEnabled: true,
      interviewConfig: makeDefaultInterviewConfig('middle', 'uz', ['React', 'TypeScript', 'Next.js', 'REST API', 'Performance']),
      createdAt: '2026-02-14T10:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'vac-support-1',
      companyId: 'comp-algorix',
      title: 'Customer Support & Retention Specialist',
      track: 'sales_support',
      legacyDirection: 'marketing',
      level: 'junior',
      description: 'Mijozlar murojaatini yumshatish, SLA nazorati va Voice AI eskalatsiya simulyatsiyasi.',
      skills: ['Customer Empathy', 'SLA Resolution', 'CRM', 'De-escalation'],
      deadlineDays: 5,
      maxCandidates: 25,
      language: 'uz',
      inviteToken: 'support-sla-2026',
      status: 'active',
      rubric: DEFAULT_RUBRIC,
      tasks: generateStarterTasks('Customer Support & Retention Specialist', 'sales_support', ['Customer Empathy', 'SLA Resolution', 'CRM'], 'junior'),
      voiceEnabled: true,
      interviewConfig: makeDefaultInterviewConfig('junior', 'uz', ['Customer Empathy', 'SLA Resolution', 'CRM', 'De-escalation']),
      createdAt: '2026-02-16T09:00:00.000Z',
      isDemo: true,
    },
  ];

  const candidates: CandidateRecord[] = [
    {
      id: 'cand-1',
      companyId: 'comp-algorix',
      vacancyId: 'vac-backend-1',
      fullName: 'Jasur Karimov',
      email: 'jasur.k@example.uz',
      phone: '+998 90 *** ** 67',
      status: 'recommended',
      totalScore: 91,
      interviewScore: 88,
      practicalScore: 93,
      sessionId: 'sess-demo-jasur',
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 28, weight: 30, evidence: 'EXPLAIN ANALYZE va B-Tree/Composite indekslashni aniq tushuntirdi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 27, weight: 30, evidence: 'FastAPI + Redis TTL jitter arxitekturasini to‘g‘ri loyihaladi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 18, weight: 20, evidence: '502/504 incident uchun rollback + post-mortem rejasini berdi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 9, weight: 10, evidence: 'Qisqa, strukturalangan STAR javoblar.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 9, weight: 10, evidence: 'Javob vaqti metrikalarini (420ms -> 85ms) asosladi.' },
      ],
      strengths: ['PostgreSQL optimizatsiyasi kuchli', 'Production incident boshqaruvi tizimli', 'Aniq raqamlar bilan gapirdi'],
      improvements: ['Kubernetes monitoring tafsilotlarini chuqurlashtirish mumkin'],
      aiSummary: 'Backend arxitektura va ma’lumotlar bazasi optimizatsiyasi bo‘yicha kuchli amaliy ko‘nikmaga ega. Yakuniy texnik suhbatga tavsiya etiladi.',
      hrDecision: 'recommended',
      hrNote: 'Tech Lead bilan 2-bosqich suhbatga chaqirildi.',
      completedAt: '2026-02-20T14:25:00.000Z',
      invitedAt: '2026-02-19T09:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-2',
      companyId: 'comp-algorix',
      vacancyId: 'vac-backend-1',
      fullName: 'Bekzod Mirzayev',
      email: 'bekzod.m@example.uz',
      phone: '+998 93 *** ** 12',
      status: 'completed',
      totalScore: 76,
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 23, weight: 30, evidence: 'Django ORM asoslarini biladi, indekslarda umumiy javob berdi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 22, weight: 30, evidence: 'Circuit Breaker mexanizmini qisman yoritdi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 15, weight: 20, evidence: 'Loglarni tekshirishni aytdi, lekin rollback rejasini kech keltirdi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 8, weight: 10, evidence: 'Ravon va tushunarli muloqot.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 8, weight: 10, evidence: 'Metrikalarni tanlashda mantiq bor.' },
      ],
      strengths: ['Toza Python/Django tajribasi', 'Yaxshi kommunikatsiya'],
      improvements: ['Keshlash va DB query profilingni kuchaytirish kerak'],
      aiSummary: 'Junior+ / Middle darajasidagi barqaror nomzod. Qo‘shimcha texnik tekshiruv bilan ko‘rib chiqish mumkin.',
      hrDecision: 'hold',
      hrNote: 'Zaxira ro‘yxatda saqlanmoqda.',
      completedAt: '2026-02-21T10:15:00.000Z',
      invitedAt: '2026-02-19T11:30:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-3',
      companyId: 'comp-algorix',
      vacancyId: 'vac-mkt-1',
      fullName: 'Sardor Alimov',
      email: 'sardor.growth@example.uz',
      phone: '+998 97 *** ** 10',
      status: 'recommended',
      totalScore: 88,
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 26, weight: 30, evidence: 'Meta/Telegram Ads va GA4 atributsiyasini to‘g‘ri ajratdi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 27, weight: 30, evidence: '70/20/10 budjet taqsimoti va A/B kreativlar rejasini tuzdi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 17, weight: 20, evidence: 'CPL oshganda CTR -> CR -> CRM ketma-ketlikda diagnostika qildi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 9, weight: 10, evidence: 'Aniq biznes tilida izohladi.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 9, weight: 10, evidence: 'ROAS 3.8x va LTV/CAC 3:1 mezonini asosladi.' },
      ],
      strengths: ['Analitik voronka fikrlashi', 'Aniq A/B test intizomi'],
      improvements: ['B2B kontent strategiya misollarini boyitish'],
      aiSummary: 'Performance marketing bo‘yicha natijaga yo‘naltirilgan kuchli mutaxassis.',
      hrDecision: 'recommended',
      hrNote: 'Final taklif bosqichiga o‘tkazildi.',
      completedAt: '2026-02-22T16:40:00.000Z',
      invitedAt: '2026-02-20T08:45:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-4',
      companyId: 'comp-algorix',
      vacancyId: 'vac-sales-1',
      fullName: 'Shahzod Tursunov',
      email: 'shahzod.s@example.uz',
      status: 'completed',
      totalScore: 84,
      interviewScore: 82,
      practicalScore: 86,
      sessionId: 'sess-demo-shahzod',
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 25, weight: 30, evidence: 'SPIN savollar texnikasini e’tirozga javobda ishlatdi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 25, weight: 30, evidence: 'Voice AI mijoz bilan xotirjam muzokara olib bordi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 16, weight: 20, evidence: 'Narx e’tirozini ROI bilan yopdi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 9, weight: 10, evidence: 'Hurmatli va ishonchli professional muloqot.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 9, weight: 10, evidence: 'Mijoz byudjetini aniq baholadi.' },
      ],
      strengths: ['E’tirozlar bilan ishlash mahorati', 'Mijoz ehtiyojini eshitadi'],
      improvements: ['Yakuniy bitimni (closing) tezlashtirish'],
      aiSummary: 'B2B muzokaralarda kuchli natija ko‘rsatdi (faqat javob mazmuni baholandi).',
      hrDecision: 'pending',
      hrNote: '',
      completedAt: '2026-02-23T12:05:00.000Z',
      invitedAt: '2026-02-21T10:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-5',
      companyId: 'comp-algorix',
      vacancyId: 'vac-fin-1',
      fullName: 'Dilnoza Toshmatova',
      email: 'dilnoza.fin@example.uz',
      phone: '+998 91 *** ** 15',
      status: 'recommended',
      totalScore: 93,
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 29, weight: 30, evidence: 'Accrual P&L va Cash Flow farqini mukammal izohladi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 28, weight: 30, evidence: '13 haftalik rolling to‘lov kalendari modelini tuzdi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 18, weight: 20, evidence: 'Muzlatilgan kapitalni 16% qisqartirish strategiyasini ko‘rsatdi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 9, weight: 10, evidence: 'Rahbariyat uchun tushunarli xulosa.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 9, weight: 10, evidence: 'SQL reconciliation CHECK = 0 qoidasini qo‘lladi.' },
      ],
      strengths: ['Kuchli moliyaviy modellashtirish', 'SQL va Excel/BI integratsiyasi'],
      improvements: ['IFRS standartlari bo‘yicha qo‘shimcha savol berish mumkin'],
      aiSummary: 'FP&A lavozimi uchun yuqori aniqlikdagi va dalillarga boy natija.',
      hrDecision: 'recommended',
      hrNote: 'CEO bilan suhbatga tavsiya qilindi.',
      completedAt: '2026-02-23T17:10:00.000Z',
      invitedAt: '2026-02-20T13:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-6',
      companyId: 'comp-algorix',
      vacancyId: 'vac-uiux-1',
      fullName: 'Madina Rustamova',
      email: 'madina.ux@example.uz',
      status: 'completed',
      totalScore: 81,
      competencies: [
        { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, score: 24, weight: 30, evidence: 'Figma tokens va responsive grid qoidalarini yaxshi biladi.' },
        { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, score: 25, weight: 30, evidence: 'Onboarding oqimidagi ishqalanish nuqtalarini aniq topdi.' },
        { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, score: 16, weight: 20, evidence: 'Konversiyani oshirish uchun 3 ta UX gipoteza berdi.' },
        { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, score: 8, weight: 10, evidence: 'Dizayn qarorlarini mantiqan himoya qildi.' },
        { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, score: 8, weight: 10, evidence: 'Usability test natijalariga tayandi.' },
      ],
      strengths: ['Tizimli UI komponent fikrlashi', 'Foydalanuvchi empatiyasi'],
      improvements: ['Analytics event tracking haqida chuqurroq so‘rash'],
      aiSummary: 'Dizayn tizimlari va UX auditda barqaror ko‘rsatkich.',
      hrDecision: 'pending',
      hrNote: '',
      completedAt: '2026-02-24T09:20:00.000Z',
      invitedAt: '2026-02-21T14:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-7',
      companyId: 'comp-algorix',
      vacancyId: 'vac-backend-1',
      fullName: 'Otabek Xolmatov',
      email: 'otabek.dev@example.uz',
      status: 'in_progress',
      totalScore: null,
      sessionId: 'sess-demo-otabek',
      competencies: [],
      strengths: [],
      improvements: [],
      aiSummary: 'Nomzod hozirda amaliy topshiriqlarni bajarmoqda.',
      hrDecision: 'pending',
      hrNote: '',
      completedAt: null,
      invitedAt: '2026-02-25T10:15:00.000Z',
      isDemo: true,
    },
    {
      id: 'cand-8',
      companyId: 'comp-algorix',
      vacancyId: 'vac-sales-1',
      fullName: 'Zilola Rahimova',
      email: 'zilola.r@example.uz',
      status: 'invited',
      totalScore: null,
      competencies: [],
      strengths: [],
      improvements: [],
      aiSummary: 'Taklif havolasi yuborilgan, boshlanishi kutilmoqda.',
      hrDecision: 'pending',
      hrNote: '',
      completedAt: null,
      invitedAt: '2026-02-26T15:00:00.000Z',
      isDemo: true,
    },
  ];

  const interviewSessions: AgentInterviewSession[] = [
    {
      id: 'sess-demo-jasur',
      companyId: 'comp-algorix',
      vacancyId: 'vac-backend-1',
      candidateId: 'cand-1',
      candidateName: 'Jasur Karimov',
      candidateEmail: 'jasur.k@example.uz',
      language: 'uz',
      phase: 'analyze',
      consent: {
        aiAssessmentAccepted: true,
        voiceProcessingAccepted: true,
        fairnessNoticeRead: true,
        consentedAt: '2026-02-20T13:55:00.000Z',
        dataRetentionDays: 90,
      },
      memory: {
        candidateName: 'Jasur Karimov',
        verifiedSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
        strongTopics: ['PostgreSQL Indexing', 'Redis Caching'],
        topicsNeedingVerification: ['N+1 Query Elimination'],
        mentionedProjects: ['FinTech Billing API (420ms -> 85ms latency reduction)'],
        selfReportedWeaknesses: ['Kubernetes autoscaling monitoring'],
        turnsCompleted: 4,
      },
      turns: [
        {
          id: 'jasur-t0',
          turnIndex: 0,
          stage: 'greeting',
          targetCompetency: 'Intro',
          aiQuestion: 'Assalomu alaykum! ToWork platformasiga xush kelibsiz. Men sizga ushbu lavozim uchun tayyorgarlik va baholash jarayonida yordam beradigan AI suhbatdoshingizman. Tayyormisiz?',
          candidateAnswer: 'Va alaykum assalom, ha tayyorman. 3 yildan beri Python va FastAPI da backend tizimlar yarataman.',
          answerMode: 'voice',
          detectedLanguage: 'uz',
          answerSignal: 'strong',
          detectedSkills: ['Python', 'FastAPI'],
          evidenceQuote: '3 yildan beri Python va FastAPI da backend tizimlar yarataman.',
          timestamp: '2026-02-20T13:56:00.000Z',
        },
        {
          id: 'jasur-t1',
          turnIndex: 1,
          stage: 'projects',
          targetCompetency: 'PostgreSQL',
          aiAcknowledgment: '3 yillik FastAPI tajribasi ajoyib.',
          aiQuestion: 'Eng murakkab PostgreSQL loyihangiz va optimallashtirish natijangiz haqida gapirib bering.',
          adaptationReason: 'Chuqurroq savol: kuchli tajriba tilga olindi',
          candidateAnswer: 'To‘lov API da EXPLAIN ANALYZE bilan Seq Scan topib, composite indeks va Redis TTL jitter qo‘shib javob vaqtini 420ms dan 85ms ga tushirdim.',
          answerMode: 'voice',
          detectedLanguage: 'uz',
          answerSignal: 'strong',
          detectedSkills: ['PostgreSQL', 'Redis'],
          evidenceQuote: 'EXPLAIN ANALYZE bilan composite indeks va Redis TTL jitter qo‘shib 420ms -> 85ms.',
          timestamp: '2026-02-20T13:58:00.000Z',
        },
        {
          id: 'jasur-t2',
          turnIndex: 2,
          stage: 'problem_solving',
          targetCompetency: 'Incident Management',
          aiAcknowledgment: 'Aniq metrikalar (420ms -> 85ms) juda qimmatli.',
          aiQuestion: 'Production da 502/504 xatolar ko‘paygan vaziyatda qanday qadamlar bilan muammoni hal qilgansiz?',
          adaptationReason: 'Real muammoni yechish tajribasini tekshirish',
          candidateAnswer: 'Avval rollback qildim, loglardan timeout sababini topib httpx timeout va idempotency key qo‘ydim, keyin post-mortem yozdik.',
          answerMode: 'text',
          detectedLanguage: 'uz',
          answerSignal: 'strong',
          detectedSkills: ['Docker'],
          evidenceQuote: 'rollback + httpx timeout + idempotency key + post-mortem.',
          timestamp: '2026-02-20T14:01:00.000Z',
        },
        {
          id: 'jasur-t3',
          turnIndex: 3,
          stage: 'strengths_gaps',
          targetCompetency: 'Growth Areas',
          aiAcknowledgment: 'Tizimli incident yondashuvi.',
          aiQuestion: 'Qaysi mavzuni amaliyotda yana chuqurlashtirmoqchisiz?',
          adaptationReason: 'Amaliy test fokusini aniqlash',
          candidateAnswer: 'N+1 SQL batch so‘rovlarni murakkab JOIN bilan yozish va Kubernetes monitoringni kuchaytirmoqchiman.',
          answerMode: 'text',
          detectedLanguage: 'uz',
          answerSignal: 'moderate',
          detectedSkills: ['SQL'],
          topicToVerify: 'N+1 Query Optimization',
          evidenceQuote: 'N+1 SQL batch so‘rovlar va Kubernetes monitoring.',
          timestamp: '2026-02-20T14:03:00.000Z',
        },
      ],
      elapsedInterviewSeconds: 420,
      intelligenceProfile: {
        experienceOverview: '3 yillik Python / FastAPI va PostgreSQL production tajribasiga ega Middle Backend muhandis.',
        detectedTechnologies: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'SQL'],
        practicalExperiences: ['To‘lov API kechikishini 420ms dan 85ms ga tushirish'],
        strongCompetencies: [
          { competency: 'PostgreSQL Indexing', evidence: 'EXPLAIN ANALYZE va composite indeks bilan 420ms -> 85ms.', turnRef: 2 },
          { competency: 'Incident Recovery', evidence: 'Rollback, timeout va idempotency key qo‘llanilgan.', turnRef: 3 },
        ],
        needsVerificationCompetencies: [
          { competency: 'N+1 Query Optimization', reason: 'Nomzod murakkab JOIN optimizatsiyasini chuqurlashtirishni qayd etdi.', turnRef: 4 },
        ],
        growthGoals: ['Kubernetes monitoring va batch SQL'],
        keyAnswerHighlights: [
          { turnRef: 2, questionSummary: 'PostgreSQL optimization', takeaway: 'EXPLAIN ANALYZE + Redis TTL jitter (420ms -> 85ms)' },
          { turnRef: 3, questionSummary: 'Production 502/504', takeaway: 'Rollback + idempotency key + post-mortem' },
        ],
        estimatedLevel: 'middle',
        recommendedTestFocus: ['N+1 Query Optimization', 'Redis TTL Jitter'],
        generatedByAi: false,
      },
      personalizedTasks: [
        {
          id: 'demo-pt-jasur-1',
          title: 'N+1 so‘rov va sekin endpointni optimallashtirish',
          simulationType: 'code_debug',
          targetCompetency: 'N+1 Query Optimization',
          personalizationReason: 'Suhbatning 4-javobiga asoslanib amaliy SQL/FastAPI optimizatsiyasi tekshirildi.',
          scenario: '/api/vacancies/{id}/candidates endpointi 10,000 qatorda 2.4s ishlayapti.',
          starterArtifact: 'for cand in candidates:\n    scores = await db.fetch_all("SELECT * FROM competency_scores WHERE candidate_id = $1", cand["id"])',
          expectedOutcome: 'JOIN / IN batch query, keyset pagination va Redis TTL kesh.',
          constraints: ['Parameterized SQL', 'No breaking response change'],
          timeLimitMinutes: 15,
          rubricCriteria: [{ criterion: 'N+1 Fix', maxPoints: 50 }, { criterion: 'Index & Cache', maxPoints: 50 }],
          difficulty: 'middle',
        },
      ],
      submissions: [
        {
          taskId: 'demo-pt-jasur-1',
          solutionText: 'Sikldagi so‘rov o‘rniga WHERE candidate_id = ANY($1) batch query va LIMIT 50 pagination ishlatdim, composite index (vacancy_id, created_at) va Redis TTL jitter 60s qo‘shdim.',
          artifactEdit: 'SELECT c.*, s.* FROM candidates c LEFT JOIN competency_scores s ON s.candidate_id = c.id WHERE c.vacancy_id = $1 LIMIT 50;',
          timeSpentSeconds: 510,
          submittedAt: '2026-02-20T14:22:00.000Z',
        },
      ],
      interviewReport: {
        overallInterviewScore: 88,
        summary: 'Suhbatda aniq metrikalar va tizimli fikrlash namoyish etildi.',
        qaBreakdown: [
          { turnRef: 1, stage: 'greeting', competency: 'Intro', signal: 'strong', evidenceNote: '3 yil Python/FastAPI tajriba' },
          { turnRef: 2, stage: 'projects', competency: 'PostgreSQL', signal: 'strong', evidenceNote: '420ms -> 85ms EXPLAIN ANALYZE' },
          { turnRef: 3, stage: 'problem_solving', competency: 'Incident Management', signal: 'strong', evidenceNote: 'Rollback + idempotency key' },
          { turnRef: 4, stage: 'strengths_gaps', competency: 'Growth Areas', signal: 'moderate', evidenceNote: 'N+1 & K8s monitoring' },
        ],
        identifiedCompetencies: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
        followUpTopics: ['Kubernetes autoscaling monitoring'],
        generatedByAi: false,
      },
      practicalReport: {
        overallPracticalScore: 93,
        summary: 'N+1 muammosi LEFT JOIN va pagination bilan to‘g‘ri hal qilindi.',
        taskResults: [
          {
            taskId: 'demo-pt-jasur-1',
            taskTitle: 'N+1 so‘rov va sekin endpointni optimallashtirish',
            score: 93,
            completedItems: ['Batch/JOIN query', 'Composite index', 'Redis TTL jitter'],
            errorsOrGaps: ['Keyset pagination afzalligini ham qayd etish mumkin'],
            problemSolvingNote: 'Toza va xavfsiz SQL optimizatsiyasi.',
          },
        ],
        generatedByAi: false,
      },
      finalReport: {
        totalScore: 91,
        interviewScore: 88,
        practicalScore: 93,
        competencies: [
          { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, weight: 30, score: 28, interviewEvidence: 'EXPLAIN ANALYZE tahlili (2-javob).', practicalEvidence: 'Composite index va batch query.' },
          { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, weight: 30, score: 27, interviewEvidence: 'Redis TTL jitter tajribasi.', practicalEvidence: 'N+1 xatolik amalda bartaraf etildi.' },
          { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, weight: 20, score: 18, interviewEvidence: 'Rollback va post-mortem.', practicalEvidence: 'Pagination va xavfsiz parametrlar.' },
          { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, weight: 10, score: 9, interviewEvidence: 'Qisqa, dalilli javoblar.', practicalEvidence: 'Tushunarli arxitektura izohi.' },
          { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, weight: 10, score: 9, interviewEvidence: '420ms -> 85ms o‘lchovi.', practicalEvidence: 'Sekin endpoint tahlili.' },
        ],
        strengths: ['PostgreSQL optimizatsiyasi kuchli', 'Production incident boshqaruvi tizimli'],
        areasToDevelop: ['Kubernetes monitoring tafsilotlarini chuqurlashtirish'],
        evidenceSummary: 'Umumiy natija: 91/100 (Suhbat: 88 • Amaliy test: 93).',
        hrRecommendation: 'Tech Lead bilan yakuniy bosqichga tavsiya etiladi (qaror HR da).',
        generatedByAi: false,
      },
      poweredByAi: false,
      createdAt: '2026-02-20T13:55:00.000Z',
      updatedAt: '2026-02-20T14:25:00.000Z',
      completedAt: '2026-02-20T14:25:00.000Z',
      isDemo: true,
    },
    {
      id: 'sess-demo-shahzod',
      companyId: 'comp-algorix',
      vacancyId: 'vac-sales-1',
      candidateId: 'cand-4',
      candidateName: 'Shahzod Tursunov',
      candidateEmail: 'shahzod.s@example.uz',
      language: 'uz',
      phase: 'analyze',
      consent: {
        aiAssessmentAccepted: true,
        voiceProcessingAccepted: true,
        fairnessNoticeRead: true,
        consentedAt: '2026-02-23T11:30:00.000Z',
        dataRetentionDays: 90,
      },
      memory: {
        candidateName: 'Shahzod Tursunov',
        verifiedSkills: ['B2B', 'SPIN', 'Negotiation', 'CRM'],
        strongTopics: ['Objection Handling'],
        topicsNeedingVerification: ['Pilot Closing'],
        mentionedProjects: ['SaaS CRM 18 ta korporativ shartnoma yopilishi'],
        selfReportedWeaknesses: ['Bitimni tezroq yopish'],
        turnsCompleted: 3,
      },
      turns: [
        {
          id: 'shahzod-t0',
          turnIndex: 0,
          stage: 'greeting',
          targetCompetency: 'Intro',
          aiQuestion: 'Assalomu alaykum! ToWork platformasiga xush kelibsiz. Men virtual AI suhbatdoshingizman. B2B savdo tajribangiz haqida qisqacha ayting.',
          candidateAnswer: '2 yildan beri SaaS B2B savdoda ishlayman, 18 ta korporativ mijozni jalb qilganman.',
          answerMode: 'voice',
          detectedLanguage: 'uz',
          answerSignal: 'strong',
          detectedSkills: ['B2B', 'CRM'],
          evidenceQuote: '2 yil SaaS B2B savdo, 18 ta korporativ mijoz.',
          timestamp: '2026-02-23T11:32:00.000Z',
        },
        {
          id: 'shahzod-t1',
          turnIndex: 1,
          stage: 'domain_knowledge',
          targetCompetency: 'Objection Handling',
          aiAcknowledgment: '18 ta korporativ mijoz yaxshi natija.',
          aiQuestion: 'Mijoz “raqobatchingiz arzonroq” desa qanday javob berasiz?',
          adaptationReason: 'Asosiy sotuv kompetensiyasini tekshirish',
          candidateAnswer: 'Narxni darhol tushirmayman, SPIN savollar bilan ularning vaqt yo‘qotishini hisoblab ROI ko‘rsataman.',
          answerMode: 'voice',
          detectedLanguage: 'uz',
          answerSignal: 'strong',
          detectedSkills: ['SPIN', 'Negotiation'],
          evidenceQuote: 'SPIN savollar va ROI hisob-kitobi bilan javob.',
          timestamp: '2026-02-23T11:36:00.000Z',
        },
      ],
      elapsedInterviewSeconds: 300,
      intelligenceProfile: {
        experienceOverview: 'B2B SaaS muzokara va e’tirozlarni yopishda kuchli amaliy tajribaga ega.',
        detectedTechnologies: ['B2B', 'SPIN', 'Negotiation', 'CRM'],
        practicalExperiences: ['18 ta korporativ SaaS bitimi'],
        strongCompetencies: [
          { competency: 'Objection Handling', evidence: 'SPIN va ROI asosli muzokara.', turnRef: 2 },
        ],
        needsVerificationCompetencies: [
          { competency: 'Closing Speed', reason: 'Jonli AI mijoz bilan narx e’tirozini yopishni sinash.', turnRef: 2 },
        ],
        growthGoals: ['Bitimni pilot taklifi bilan tez yopish'],
        keyAnswerHighlights: [
          { turnRef: 2, questionSummary: 'Narx e’tirozi', takeaway: 'Chegirma bermasdan ROI bilan qiymat asoslash' },
        ],
        estimatedLevel: 'middle',
        recommendedTestFocus: ['Sales Price Objection Role-Play'],
        generatedByAi: false,
      },
      personalizedTasks: [
        {
          id: 'demo-pt-shahzod-1',
          title: 'Jonli AI Mijoz: narx bo‘yicha e’tirozni yopish',
          simulationType: 'sales_roleplay',
          targetCompetency: 'Objection Handling',
          personalizationReason: 'Narx e’tirozini amaliy ovozli/matnli role-play da sinash.',
          scenario: 'HR direktor $149/oy tarifni qimmat deb hisoblayapti.',
          starterArtifact: '«Nega oddiy test saytlaridan ko‘ra aynan sizga $149 to‘lashimiz kerak?»',
          expectedOutcome: 'Empathy + ROI + 14 kunlik pilot taklifi.',
          constraints: ['Chegirmasiz asoslash'],
          timeLimitMinutes: 12,
          rubricCriteria: [{ criterion: 'Value & ROI', maxPoints: 50 }, { criterion: 'Closing', maxPoints: 50 }],
          difficulty: 'middle',
        },
      ],
      submissions: [
        {
          taskId: 'demo-pt-shahzod-1',
          solutionText: 'Mijozga noto‘g‘ri yollash narxini ko‘rsatib, 14 kunlik pilot sinovni taklif qildim.',
          roleplayTranscript: [
            { sender: 'client_ai', text: '«Nega oddiy test saytlaridan ko‘ra aynan sizga $149 to‘lashimiz kerak?»', timestamp: '11:42' },
            { sender: 'candidate', text: 'Tushunaman. Bir oy ichida 30 ta nomzodni qo‘lda saralashga 20 soat ketadi. 14 kunlik pilot orqali o‘zingiz ROI ni ko‘rishingiz mumkin.', timestamp: '11:44' },
            { sender: 'client_ai', text: 'Asosli chiqdi. Iltimos, 14 kunlik pilot taklifini yuboring.', timestamp: '11:45' },
          ],
          timeSpentSeconds: 360,
          submittedAt: '2026-02-23T12:04:00.000Z',
        },
      ],
      interviewReport: {
        overallInterviewScore: 82,
        summary: 'Muzokara nazariyasi va B2B tajribasi aniq ifodalangan.',
        qaBreakdown: [
          { turnRef: 1, stage: 'greeting', competency: 'Intro', signal: 'strong', evidenceNote: '18 ta B2B mijoz' },
          { turnRef: 2, stage: 'domain_knowledge', competency: 'Objection Handling', signal: 'strong', evidenceNote: 'SPIN + ROI yondashuvi' },
        ],
        identifiedCompetencies: ['B2B', 'SPIN', 'Negotiation', 'CRM'],
        followUpTopics: ['Enterprise yillik shartnoma yopish'],
        generatedByAi: false,
      },
      practicalReport: {
        overallPracticalScore: 86,
        summary: 'Jonli AI mijoz e’tirozi chegirmasiz, ROI va pilot taklifi bilan hal qilindi.',
        taskResults: [
          {
            taskId: 'demo-pt-shahzod-1',
            taskTitle: 'Jonli AI Mijoz: narx bo‘yicha e’tirozni yopish',
            score: 86,
            completedItems: ['Empathy', 'ROI qiymat asoslash', 'Pilot CTA'],
            errorsOrGaps: ['Aniq SLA raqamini ham keltirish mumkin'],
            problemSolvingNote: 'Xotirjam va natijaga yo‘naltirilgan muzokara.',
          },
        ],
        generatedByAi: false,
      },
      finalReport: {
        totalScore: 84,
        interviewScore: 82,
        practicalScore: 86,
        competencies: [
          { criterionId: 'tech', label: DEFAULT_RUBRIC[0].label, weight: 30, score: 25, interviewEvidence: 'SPIN savollar.', practicalEvidence: 'ROI argumenti.' },
          { criterionId: 'practice', label: DEFAULT_RUBRIC[1].label, weight: 30, score: 25, interviewEvidence: '18 ta B2B mijoz.', practicalEvidence: 'AI mijoz pilotga rozi bo‘ldi.' },
          { criterionId: 'problem', label: DEFAULT_RUBRIC[2].label, weight: 20, score: 16, interviewEvidence: 'Narx e’tirozini tahlil qilish.', practicalEvidence: 'Chegirmasiz yechim.' },
          { criterionId: 'comm', label: DEFAULT_RUBRIC[3].label, weight: 10, score: 9, interviewEvidence: 'Professional muloqot.', practicalEvidence: 'Hurmatli va aniq javob.' },
          { criterionId: 'analysis', label: DEFAULT_RUBRIC[4].label, weight: 10, score: 9, interviewEvidence: 'Mijoz byudjetini baholash.', practicalEvidence: '20 soat tejalish hisobi.' },
        ],
        strengths: ['E’tirozlar bilan ishlash kuchli', 'Pilot taklifi orqali yopish'],
        areasToDevelop: ['Enterprise SLA tafsilotlari'],
        evidenceSummary: 'Umumiy: 84/100 (Suhbat: 82 • Amaliy: 86).',
        hrRecommendation: 'HR ko‘rib chiqishi uchun tavsiya etiladi.',
        generatedByAi: false,
      },
      poweredByAi: false,
      createdAt: '2026-02-23T11:30:00.000Z',
      updatedAt: '2026-02-23T12:05:00.000Z',
      completedAt: '2026-02-23T12:05:00.000Z',
      isDemo: true,
    },
    {
      id: 'sess-demo-otabek',
      companyId: 'comp-algorix',
      vacancyId: 'vac-backend-1',
      candidateId: 'cand-7',
      candidateName: 'Otabek Xolmatov',
      candidateEmail: 'otabek.dev@example.uz',
      language: 'uz',
      phase: 'assess',
      consent: {
        aiAssessmentAccepted: true,
        voiceProcessingAccepted: false,
        fairnessNoticeRead: true,
        consentedAt: '2026-02-25T10:15:00.000Z',
        dataRetentionDays: 90,
      },
      memory: {
        candidateName: 'Otabek Xolmatov',
        verifiedSkills: ['Python', 'Django'],
        strongTopics: ['REST API'],
        topicsNeedingVerification: ['PostgreSQL Indexing'],
        mentionedProjects: ['Inventory CRM'],
        selfReportedWeaknesses: [],
        turnsCompleted: 2,
      },
      turns: [
        {
          id: 'otabek-t0',
          turnIndex: 0,
          stage: 'greeting',
          targetCompetency: 'Intro',
          aiQuestion: 'Assalomu alaykum! ToWork platformasiga xush kelibsiz. Tajribangiz haqida ayting.',
          candidateAnswer: 'Python va Django bilan 1 yildan beri ishlayman.',
          answerMode: 'text',
          detectedLanguage: 'uz',
          answerSignal: 'moderate',
          detectedSkills: ['Python', 'Django'],
          evidenceQuote: 'Python va Django 1 yil.',
          timestamp: '2026-02-25T10:17:00.000Z',
        },
      ],
      elapsedInterviewSeconds: 185,
      personalizedTasks: [
        {
          id: 'demo-pt-otabek-1',
          title: 'Sekin SQL so‘rovini tekshirish',
          simulationType: 'code_debug',
          targetCompetency: 'PostgreSQL Indexing',
          personalizationReason: 'Indekslash bo‘yicha amaliy ko‘nikmani aniqlash.',
          scenario: '100k qatorli jadvalda filter sekin ishlamoqda.',
          starterArtifact: 'SELECT * FROM orders WHERE status = $1 ORDER BY created_at DESC;',
          expectedOutcome: 'Composite index va keyset pagination.',
          constraints: ['Xavfsiz SQL'],
          timeLimitMinutes: 15,
          rubricCriteria: [{ criterion: 'Indexing', maxPoints: 100 }],
          difficulty: 'junior',
        },
      ],
      submissions: [],
      poweredByAi: false,
      createdAt: '2026-02-25T10:15:00.000Z',
      updatedAt: '2026-02-25T10:25:00.000Z',
      isDemo: true,
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    { id: 'log-1', companyId: 'comp-algorix', actorName: 'Dilshoda Karimova', action: 'VACANCY_CREATED', target: 'Senior Python Backend Engineer', createdAt: '2026-02-02T10:00:00.000Z' },
    { id: 'log-2', companyId: 'comp-algorix', actorName: 'ToWork AI Engine', action: 'ASSESSMENT_SCORED', target: 'Jasur Karimov (91/100)', createdAt: '2026-02-20T14:25:00.000Z' },
    { id: 'log-3', companyId: 'comp-algorix', actorName: 'Dilshoda Karimova', action: 'CANDIDATE_RECOMMENDED', target: 'Dilnoza Toshmatova (93/100)', createdAt: '2026-02-23T17:45:00.000Z' },
    { id: 'log-4', companyId: 'comp-algorix', actorName: 'Dilshoda Karimova', action: 'INVITE_SENT', target: 'Zilola Rahimova', createdAt: '2026-02-26T15:00:00.000Z' },
  ];

  return {
    companies,
    activeCompanyId: 'comp-algorix',
    vacancies,
    candidates,
    auditLogs,
    plans: PLANS,
    interviewSessions,
  };
}

export function loadPlatformState(): PlatformState {
  try {
    const seed = makeSeedState();
    const raw = window.localStorage.getItem(PLATFORM_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    if (!parsed || !Array.isArray(parsed.vacancies) || !Array.isArray(parsed.candidates)) {
      window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    // Backwards-compatible migration for existing saved workspaces
    const existingVacIds = new Set(parsed.vacancies.map((v) => v.id));
    const missingDemoVacs = seed.vacancies.filter(
      (v) => (v.id === 'vac-frontend-1' || v.id === 'vac-support-1') && !existingVacIds.has(v.id)
    );
    const migratedVacancies = [...parsed.vacancies, ...missingDemoVacs].map((v) => ({
      ...v,
      interviewConfig:
        v.interviewConfig ?? makeDefaultInterviewConfig(v.level, v.language, v.skills),
    }));

    const migratedSessions = Array.isArray(parsed.interviewSessions)
      ? parsed.interviewSessions
      : seed.interviewSessions;

    const migratedState: PlatformState = {
      companies: Array.isArray(parsed.companies) ? parsed.companies : seed.companies,
      activeCompanyId: parsed.activeCompanyId ?? seed.activeCompanyId,
      vacancies: migratedVacancies,
      candidates: parsed.candidates.map((c) => {
        if (!c.sessionId) {
          const matchedSess = migratedSessions.find((s) => s.candidateId === c.id);
          if (matchedSess) {
            return {
              ...c,
              sessionId: matchedSess.id,
              interviewScore: c.interviewScore ?? matchedSess.finalReport?.interviewScore ?? null,
              practicalScore: c.practicalScore ?? matchedSess.finalReport?.practicalScore ?? null,
            };
          }
        }
        return c;
      }),
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : seed.auditLogs,
      plans: Array.isArray(parsed.plans) ? parsed.plans : PLANS,
      interviewSessions: migratedSessions,
    };

    window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(migratedState));
    return migratedState;
  } catch {
    return makeSeedState();
  }
}

export function savePlatformState(state: PlatformState): void {
  try {
    window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetPlatformDemoData(): PlatformState {
  const fresh = makeSeedState();
  savePlatformState(fresh);
  return fresh;
}

export function createVacancyInStore(
  state: PlatformState,
  input: {
    title: string;
    track: ProfessionTrack;
    level: DifficultyLevel;
    description: string;
    skills: string[];
    deadlineDays: number;
    maxCandidates: number;
    language: Language;
    rubric: CompetencyCriterion[];
    voiceEnabled: boolean;
    interviewDurationMinutes?: number;
    interviewMaxQuestions?: number;
    actorName: string;
  }
): PlatformState {
  const id = `vac-${Date.now()}`;
  const slug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 22);
  const inviteToken = `${slug || 'role'}-${Math.random().toString(36).slice(2, 6)}`;

  const newVacancy: Vacancy = {
    id,
    companyId: state.activeCompanyId,
    title: input.title.trim(),
    track: input.track,
    legacyDirection: TRACK_TO_DIRECTION[input.track],
    level: input.level,
    description: input.description.trim(),
    skills: input.skills.filter(Boolean),
    deadlineDays: input.deadlineDays,
    maxCandidates: input.maxCandidates,
    language: input.language,
    inviteToken,
    status: 'active',
    rubric: input.rubric,
    tasks: generateStarterTasks(input.title.trim(), input.track, input.skills, input.level),
    voiceEnabled: input.voiceEnabled,
    interviewConfig: {
      durationMinutes: input.interviewDurationMinutes ?? 8,
      maxQuestions: input.interviewMaxQuestions ?? 6,
      difficulty: input.level,
      language: input.language,
      focusCompetencies: input.skills.filter(Boolean).slice(0, 6),
    },
    createdAt: new Date().toISOString(),
    isDemo: false,
  };

  const log: AuditLogEntry = {
    id: `log-${Date.now()}`,
    companyId: state.activeCompanyId,
    actorName: input.actorName,
    action: 'VACANCY_CREATED',
    target: newVacancy.title,
    createdAt: new Date().toISOString(),
  };

  const next: PlatformState = {
    ...state,
    vacancies: [newVacancy, ...state.vacancies],
    auditLogs: [log, ...state.auditLogs],
  };
  savePlatformState(next);
  return next;
}

export function updateVacancyStatusInStore(
  state: PlatformState,
  vacancyId: string,
  status: VacancyStatus,
  actorName: string
): PlatformState {
  const vac = state.vacancies.find((v) => v.id === vacancyId);
  const log: AuditLogEntry = {
    id: `log-${Date.now()}`,
    companyId: state.activeCompanyId,
    actorName,
    action: `VACANCY_${status.toUpperCase()}`,
    target: vac?.title ?? vacancyId,
    createdAt: new Date().toISOString(),
  };
  const next: PlatformState = {
    ...state,
    vacancies: state.vacancies.map((v) => (v.id === vacancyId ? { ...v, status } : v)),
    auditLogs: [log, ...state.auditLogs],
  };
  savePlatformState(next);
  return next;
}

export function inviteCandidateInStore(
  state: PlatformState,
  input: {
    vacancyId: string;
    fullName: string;
    email: string;
    phone?: string;
    actorName: string;
  }
): PlatformState {
  const newCand: CandidateRecord = {
    id: `cand-${Date.now()}`,
    companyId: state.activeCompanyId,
    vacancyId: input.vacancyId,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || undefined,
    status: 'invited',
    totalScore: null,
    competencies: [],
    strengths: [],
    improvements: [],
    aiSummary: 'Taklif havolasi yuborildi, topshiriq boshlanishi kutilmoqda.',
    hrDecision: 'pending',
    hrNote: '',
    completedAt: null,
    invitedAt: new Date().toISOString(),
    isDemo: false,
  };
  const log: AuditLogEntry = {
    id: `log-${Date.now()}`,
    companyId: state.activeCompanyId,
    actorName: input.actorName,
    action: 'INVITE_SENT',
    target: `${newCand.fullName} (${newCand.email})`,
    createdAt: new Date().toISOString(),
  };
  const next: PlatformState = {
    ...state,
    candidates: [newCand, ...state.candidates],
    auditLogs: [log, ...state.auditLogs],
  };
  savePlatformState(next);
  return next;
}

export function updateCandidateDecisionInStore(
  state: PlatformState,
  candidateId: string,
  decision: HrDecision,
  hrNote: string,
  actorName: string
): PlatformState {
  const cand = state.candidates.find((c) => c.id === candidateId);
  const mappedStatus =
    decision === 'recommended'
      ? 'recommended'
      : decision === 'rejected'
        ? 'rejected'
        : cand?.status === 'recommended' || cand?.status === 'rejected'
          ? 'completed'
          : cand?.status ?? 'completed';

  const log: AuditLogEntry = {
    id: `log-${Date.now()}`,
    companyId: state.activeCompanyId,
    actorName,
    action: `CANDIDATE_${decision.toUpperCase()}`,
    target: cand?.fullName ?? candidateId,
    createdAt: new Date().toISOString(),
  };

  const next: PlatformState = {
    ...state,
    candidates: state.candidates.map((c) =>
      c.id === candidateId
        ? { ...c, hrDecision: decision, hrNote: hrNote.trim(), status: mappedStatus }
        : c
    ),
    auditLogs: [log, ...state.auditLogs],
  };
  savePlatformState(next);
  return next;
}

export function updateCompanyProfileInStore(
  state: PlatformState,
  updates: Partial<Pick<CompanyProfile, 'name' | 'industry' | 'website' | 'location' | 'plan'>>,
  actorName: string
): PlatformState {
  const next: PlatformState = {
    ...state,
    companies: state.companies.map((c) => {
      if (c.id !== state.activeCompanyId) return c;
      const planDef = updates.plan ? PLANS.find((p) => p.id === updates.plan) : undefined;
      return {
        ...c,
        ...updates,
        vacanciesLimit: planDef ? planDef.vacanciesLimit : c.vacanciesLimit,
        assessmentsLimit: planDef ? planDef.assessmentsLimit : c.assessmentsLimit,
      };
    }),
    auditLogs: [
      {
        id: `log-${Date.now()}`,
        companyId: state.activeCompanyId,
        actorName,
        action: 'COMPANY_UPDATED',
        target: updates.name ?? 'Company Profile',
        createdAt: new Date().toISOString(),
      },
      ...state.auditLogs,
    ],
  };
  savePlatformState(next);
  return next;
}

export function inviteHrMemberInStore(
  state: PlatformState,
  fullName: string,
  email: string,
  role: 'hr_manager' | 'reviewer',
  actorName: string
): PlatformState {
  const next: PlatformState = {
    ...state,
    companies: state.companies.map((c) =>
      c.id !== state.activeCompanyId
        ? c
        : {
            ...c,
            members: [
              ...c.members,
              {
                id: `mem-${Date.now()}`,
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                role,
                addedAt: new Date().toISOString(),
              },
            ],
          }
    ),
    auditLogs: [
      {
        id: `log-${Date.now()}`,
        companyId: state.activeCompanyId,
        actorName,
        action: 'MEMBER_INVITED',
        target: `${fullName.trim()} (${role})`,
        createdAt: new Date().toISOString(),
      },
      ...state.auditLogs,
    ],
  };
  savePlatformState(next);
  return next;
}

export function toggleCompanyStatusInStore(
  state: PlatformState,
  companyId: string,
  status: CompanyProfile['status'],
  actorName: string
): PlatformState {
  const comp = state.companies.find((c) => c.id === companyId);
  const next: PlatformState = {
    ...state,
    companies: state.companies.map((c) => (c.id === companyId ? { ...c, status } : c)),
    auditLogs: [
      {
        id: `log-${Date.now()}`,
        companyId,
        actorName,
        action: `COMPANY_${status.toUpperCase()}`,
        target: comp?.name ?? companyId,
        createdAt: new Date().toISOString(),
      },
      ...state.auditLogs,
    ],
  };
  savePlatformState(next);
  return next;
}

export function exportCandidatesCsv(candidates: CandidateRecord[], vacancies: Vacancy[]): void {
  const vacMap = new Map(vacancies.map((v) => [v.id, v.title]));
  const escape = (val: string | number | null | undefined) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const header = ['Full Name', 'Email', 'Phone', 'Vacancy', 'Status', 'Total Score (100)', 'HR Decision', 'Completed At'];
  const rows = candidates.map((c) =>
    [
      escape(c.fullName),
      escape(c.email),
      escape(c.phone ?? ''),
      escape(vacMap.get(c.vacancyId) ?? ''),
      escape(c.status),
      escape(c.totalScore ?? 'N/A'),
      escape(c.hrDecision),
      escape(c.completedAt ?? ''),
    ].join(',')
  );

  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `towork-uz-candidates-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// =============================================================================
// AI Interview Agent Session Helpers (checkpoint, sync to HR, privacy deletion)
// =============================================================================

export function findResumableSession(
  state: PlatformState,
  vacancyId: string,
  candidateEmail: string
): AgentInterviewSession | null {
  const normalizedEmail = candidateEmail.trim().toLowerCase();
  if (!normalizedEmail) return null;
  return (
    state.interviewSessions.find(
      (s) =>
        s.vacancyId === vacancyId &&
        s.candidateEmail === normalizedEmail &&
        s.phase !== 'analyze' &&
        s.turns.some((t) => Boolean(t.candidateAnswer))
    ) ?? null
  );
}

export function upsertInterviewSessionInStore(
  state: PlatformState,
  session: AgentInterviewSession
): PlatformState {
  const existingIdx = state.interviewSessions.findIndex((s) => s.id === session.id);
  const previouslyCompleted =
    existingIdx >= 0 && state.interviewSessions[existingIdx].phase === 'analyze';

  const nextSessions =
    existingIdx >= 0
      ? state.interviewSessions.map((s) => (s.id === session.id ? session : s))
      : [session, ...state.interviewSessions];

  let nextCandidates = state.candidates;
  let nextCompanies = state.companies;
  let nextLogs = state.auditLogs;

  // Sync completed session to CandidateRecord & increment usage counter once
  if (session.phase === 'analyze' && session.finalReport) {
    const fr = session.finalReport;
    const matchCand = state.candidates.find(
      (c) =>
        c.sessionId === session.id ||
        (session.candidateId && c.id === session.candidateId) ||
        (c.companyId === session.companyId &&
          c.vacancyId === session.vacancyId &&
          c.email.toLowerCase() === session.candidateEmail.toLowerCase())
    );

    const mappedCompetencies = fr.competencies.map((comp) => ({
      criterionId: comp.criterionId,
      label: comp.label,
      score: comp.score,
      weight: comp.weight,
      evidence: `Suhbat: ${comp.interviewEvidence} | Amaliy: ${comp.practicalEvidence}`,
    }));

    if (matchCand) {
      nextCandidates = state.candidates.map((c) =>
        c.id === matchCand.id
          ? {
              ...c,
              sessionId: session.id,
              status: c.hrDecision === 'pending' ? 'completed' : c.status,
              totalScore: fr.totalScore,
              interviewScore: fr.interviewScore,
              practicalScore: fr.practicalScore,
              competencies: mappedCompetencies,
              strengths: fr.strengths,
              improvements: fr.areasToDevelop,
              aiSummary: fr.evidenceSummary,
              completedAt: session.completedAt ?? new Date().toISOString(),
              isDemo: false,
            }
          : c
      );
    } else {
      const newCandidate: CandidateRecord = {
        id: session.candidateId ?? `cand-${Date.now()}`,
        companyId: session.companyId,
        vacancyId: session.vacancyId,
        fullName: session.candidateName,
        email: session.candidateEmail,
        status: 'completed',
        totalScore: fr.totalScore,
        interviewScore: fr.interviewScore,
        practicalScore: fr.practicalScore,
        sessionId: session.id,
        competencies: mappedCompetencies,
        strengths: fr.strengths,
        improvements: fr.areasToDevelop,
        aiSummary: fr.evidenceSummary,
        hrDecision: 'pending',
        hrNote: '',
        completedAt: session.completedAt ?? new Date().toISOString(),
        invitedAt: session.createdAt,
        isDemo: false,
      };
      nextCandidates = [newCandidate, ...state.candidates];
    }

    if (!previouslyCompleted) {
      nextCompanies = state.companies.map((comp) =>
        comp.id === session.companyId
          ? { ...comp, assessmentsUsed: comp.assessmentsUsed + 1 }
          : comp
      );
      nextLogs = [
        {
          id: `log-${Date.now()}`,
          companyId: session.companyId,
          actorName: session.poweredByAi ? 'Gemini AI Agent' : 'ToWork Local Agent',
          action: 'AI_INTERVIEW_COMPLETED',
          target: `${session.candidateName} (${fr.totalScore}/100 • Suhbat ${fr.interviewScore} / Amaliy ${fr.practicalScore})`,
          createdAt: new Date().toISOString(),
        },
        ...state.auditLogs,
      ];
    }
  }

  const next: PlatformState = {
    ...state,
    companies: nextCompanies,
    candidates: nextCandidates,
    auditLogs: nextLogs,
    interviewSessions: nextSessions,
  };
  savePlatformState(next);
  return next;
}

export function submitCandidateSessionCommentInStore(
  state: PlatformState,
  sessionId: string,
  comment: string
): PlatformState {
  const trimmed = comment.trim();
  const next: PlatformState = {
    ...state,
    interviewSessions: state.interviewSessions.map((s) =>
      s.id === sessionId ? { ...s, candidateComment: trimmed, updatedAt: new Date().toISOString() } : s
    ),
    candidates: state.candidates.map((c) =>
      c.sessionId === sessionId ? { ...c, candidateAppeal: trimmed } : c
    ),
  };
  savePlatformState(next);
  return next;
}

export function deleteCandidateSessionInStore(
  state: PlatformState,
  sessionId: string
): PlatformState {
  const target = state.interviewSessions.find((s) => s.id === sessionId);
  const next: PlatformState = {
    ...state,
    interviewSessions: state.interviewSessions.filter((s) => s.id !== sessionId),
    candidates: state.candidates.map((c) =>
      c.sessionId === sessionId
        ? { ...c, sessionId: undefined, candidateAppeal: undefined, aiSummary: 'Candidate session data deleted upon request.' }
        : c
    ),
    auditLogs: target
      ? [
          {
            id: `log-${Date.now()}`,
            companyId: target.companyId,
            actorName: target.candidateName,
            action: 'CANDIDATE_DATA_DELETED',
            target: `Session ${sessionId}`,
            createdAt: new Date().toISOString(),
          },
          ...state.auditLogs,
        ]
      : state.auditLogs,
  };
  savePlatformState(next);
  return next;
}

export function saveHrSessionReviewInStore(
  state: PlatformState,
  input: {
    sessionId: string;
    overrideTotalScore?: number;
    decision: HrDecision;
    hrNote: string;
    actorName: string;
  }
): PlatformState {
  const target = state.interviewSessions.find((s) => s.id === input.sessionId);
  if (!target) return state;

  const cleanScore =
    typeof input.overrideTotalScore === 'number' && !Number.isNaN(input.overrideTotalScore)
      ? Math.max(0, Math.min(100, Math.round(input.overrideTotalScore)))
      : undefined;

  const nextSessions = state.interviewSessions.map((s) =>
    s.id === input.sessionId
      ? {
          ...s,
          hrOverrideTotalScore: cleanScore,
          hrOverrideNote: input.hrNote.trim(),
          updatedAt: new Date().toISOString(),
        }
      : s
  );

  const mappedStatus =
    input.decision === 'recommended'
      ? 'recommended'
      : input.decision === 'rejected'
        ? 'rejected'
        : 'completed';

  const nextCandidates = state.candidates.map((c) =>
    c.sessionId === input.sessionId || (target.candidateId && c.id === target.candidateId)
      ? {
          ...c,
          hrDecision: input.decision,
          hrNote: input.hrNote.trim(),
          hrOverrideScore: cleanScore ?? c.hrOverrideScore,
          status: mappedStatus as CandidateRecord['status'],
        }
      : c
  );

  const next: PlatformState = {
    ...state,
    interviewSessions: nextSessions,
    candidates: nextCandidates,
    auditLogs: [
      {
        id: `log-${Date.now()}`,
        companyId: target.companyId,
        actorName: input.actorName,
        action: 'HR_ASSESSMENT_REVIEWED',
        target: `${target.candidateName} (${input.decision}${cleanScore !== undefined ? ` • ${cleanScore}/100` : ''})`,
        createdAt: new Date().toISOString(),
      },
      ...state.auditLogs,
    ],
  };
  savePlatformState(next);
  return next;
}
