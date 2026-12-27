import type { DifficultyLevel, DirectionId, Language } from '../types/interview';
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
      createdAt: '2026-02-12T12:40:00.000Z',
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
  };
}

export function loadPlatformState(): PlatformState {
  try {
    const raw = window.localStorage.getItem(PLATFORM_STORAGE_KEY);
    if (!raw) {
      const seed = makeSeedState();
      window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as PlatformState;
    if (!parsed || !Array.isArray(parsed.vacancies) || !Array.isArray(parsed.candidates)) {
      const seed = makeSeedState();
      window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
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
