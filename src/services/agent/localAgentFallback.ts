import type { Language } from '../../types/interview';
import type { Vacancy } from '../../types/platform';
import type {
  AgentConversationTurn,
  AgentMemoryContext,
  CandidateIntelligenceProfile,
  ConversationStageId,
  FinalCompetencyReport,
  InterviewSubReport,
  NextTurnResponsePayload,
  PersonalizedTask,
  PersonalizedTaskSubmission,
  PracticalSubReport,
} from '../../types/agent';

const STAGE_ORDER: ConversationStageId[] = [
  'greeting',
  'education_career',
  'projects',
  'domain_knowledge',
  'problem_solving',
  'workplace_scenario',
  'strengths_gaps',
];

const KNOWN_SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Next.js', 'Redux', 'Tailwind', 'HTML', 'CSS', 'Vite',
  'Python', 'FastAPI', 'Django', 'Flask', 'Node.js', 'PostgreSQL', 'MySQL', 'SQL', 'Redis',
  'Docker', 'Kubernetes', 'REST API', 'GraphQL', 'JWT', 'Celery', 'Nginx', 'Git',
  'Meta Ads', 'Google Ads', 'Telegram Ads', 'GA4', 'ROAS', 'CAC', 'LTV', 'CPL', 'CTR', 'CRM',
  'A/B testing', 'SEO', 'SMM', 'Copywriting',
  'SPIN', 'B2B', 'Negotiation', 'Objection', 'SLA', 'Zendesk', 'Escalation', 'Retention',
  'Excel', 'P&L', 'Cash Flow', 'Power BI', 'Unit Economics', 'DCF', 'IFRS', 'Reconciliation',
  'Figma', 'Design System', 'UX', 'UI', 'Prototyping', 'Wireframe', 'Usability',
];

function detectSkillsInText(text: string): string[] {
  const lower = text.toLowerCase();
  return KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });
}

function getSimulationRole(vacancy: Vacancy): 'frontend' | 'backend' | 'marketing' | 'sales' | 'support' | 'finance' | 'ui_ux' {
  const titleLower = vacancy.title.toLowerCase();
  if (vacancy.track === 'it_software') {
    if (vacancy.legacyDirection === 'frontend' || /react|frontend|front-end|vue|next|angular|ui dev/i.test(titleLower)) {
      return 'frontend';
    }
    return 'backend';
  }
  if (vacancy.track === 'marketing_smm') return 'marketing';
  if (vacancy.track === 'sales_support') {
    if (/support|yordam|podderzh|retention|service|care|operator/i.test(titleLower)) {
      return 'support';
    }
    return 'sales';
  }
  if (vacancy.track === 'finance_accounting') return 'finance';
  return 'ui_ux';
}

function extractFirstYearsMention(text: string): string | null {
  const m = text.match(/(\d+(?:[.,]\d+)?)\s*(?:yil|yildan|год|года|лет|year|years|oy|месяц|month)/i);
  return m ? m[0] : null;
}

function pickStagePrompt(
  role: ReturnType<typeof getSimulationRole>,
  stage: ConversationStageId,
  lang: Language,
  refSkill: string,
  hasStrongPrevious: boolean
): string {
  const deep = hasStrongPrevious;

  if (stage === 'education_career') {
    if (lang === 'ru') {
      return role === 'frontend'
        ? 'Расскажите коротко, с какого времени вы работаете с React/TypeScript и какие задачи обычно решаете?'
        : role === 'backend'
          ? 'Сколько времени вы работаете с серверной разработкой и каким стеком пользуетесь чаще всего?'
          : `Расскажите о вашем опыте и образовании в направлении ${refSkill}. Как вы пришли в эту сферу?`;
    }
    if (lang === 'en') {
      return role === 'frontend'
        ? 'Briefly share how long you have worked with React/TypeScript and what kinds of products you build.'
        : role === 'backend'
          ? 'How long have you been working with backend systems, and which core stack do you use most often?'
          : `Could you share your background and how long you have been working with ${refSkill}?`;
    }
    return role === 'frontend'
      ? `React va TypeScript bilan qancha vaqtdan beri ishlaysiz? Odatda qanday loyihalarda qatnashasiz?`
      : role === 'backend'
        ? `Backend dasturlash bilan qancha vaqtdan beri ishlaysiz va asosiy stekingiz qaysi texnologiyalardan iborat?`
        : `${refSkill} yo‘nalishidagi ta’limingiz va amaliy tajribangiz haqida qisqacha gapirib bering.`;
  }

  if (stage === 'projects') {
    if (lang === 'ru') {
      return `Какой самый сложный или интересный проект с использованием ${refSkill} вы реализовали, и какая часть была лично вашей зоной ответственности?`;
    }
    if (lang === 'en') {
      return `What is the most challenging project you built involving ${refSkill}, and what specific part did you personally own?`;
    }
    return `${refSkill} yordamida amalga oshirgan eng murakkab yoki esda qolarli loyihangiz haqida gapirib bering. Aynan qaysi qism uchun o‘zingiz mas’ul bo‘lgansiz?`;
  }

  if (stage === 'domain_knowledge') {
    const prompts: Record<typeof role, Record<Language, string>> = {
      frontend: {
        uz: deep
          ? 'Katta ma’lumotli React komponentda keraksiz re-renderlar yuz bersa, uni qaysi instrumentlar va patternlar bilan aniqlab, optimallashtirasiz?'
          : 'React da state, props va API dan kelgan ma’lumotlarni boshqarishda eng ko‘p qaysi qiyinchiliklarga duch kelgansiz?',
        ru: deep
          ? 'Если в крупном React-компоненте возникают лишние ре-рендеры, как вы диагностируете и оптимизируете производительность?'
          : 'С какими сложностями вы чаще всего сталкивались при работе с API и состоянием (state) в React?',
        en: deep
          ? 'When a large React component triggers excessive re-renders, how do you diagnose the cause and optimize rendering?'
          : 'What challenges have you faced when managing state and integrating REST APIs in React?',
      },
      backend: {
        uz: deep
          ? 'PostgreSQL jadvalida 1M+ qator bo‘lganda sekin so‘rovni qanday diagnostika qilasiz va API qatlamida keshlashni qanday tashkil etasiz?'
          : 'API yaratishda ma’lumotlar bazasi, validatsiya va xatoliklarni qayta ishlashda qaysi yondashuvlarni qo‘llaysiz?',
        ru: deep
          ? 'Как вы диагностируете медленный запрос в PostgreSQL на таблице с 1M+ строк и как выстраиваете кеширование в API?'
          : 'Какие подходы вы используете при проектировании API, валидации и обработке ошибок?',
        en: deep
          ? 'How do you diagnose a slow PostgreSQL query on a 1M+ row table and design caching at the API layer?'
          : 'What approaches do you follow for API validation, database design, and error handling?',
      },
      marketing: {
        uz: deep
          ? 'Meta yoki Telegram Ads da CPL keskin oshib, ROAS tushsa, muammoni qaysi metrikalar zanjiri bo‘yicha tekshirasiz?'
          : 'Reklama budjetini kanallar o‘rtasida taqsimlashda qaysi ko‘rsatkichlarga tayanasiz?',
        ru: deep
          ? 'Если CPL резко вырос, а ROAS упал, в какой последовательности метрик вы будете искать причину?'
          : 'На какие показатели вы опираетесь при распределении рекламного бюджета между каналами?',
        en: deep
          ? 'If CPL spikes and ROAS drops mid-campaign, in what order do you inspect funnel metrics to find the bottleneck?'
          : 'Which metrics guide your budget allocation across acquisition channels?',
      },
      sales: {
        uz: deep
          ? 'B2B mijoz “raqobatchilaringiz arzonroq” desa, narxni tushirmasdan qiymatni qanday asoslab berasiz?'
          : 'Yangi mijoz bilan ilk suhbatda ehtiyojni aniqlash uchun qanday savollar berasiz?',
        ru: deep
          ? 'Если B2B-клиент говорит «у конкурентов дешевле», как вы защищаете ценность без немедленной скидки?'
          : 'Какие вопросы вы задаёте клиенту на первом звонке, чтобы выявить его потребность?',
        en: deep
          ? 'When a B2B prospect says “your competitor is cheaper,” how do you defend value without immediately discounting?'
          : 'What discovery questions do you ask early in a sales conversation to uncover true buyer pain?',
      },
      support: {
        uz: deep
          ? 'SLA muddati buzilgani sababli juda norozi mijoz yozsa, eskalatsiyani pasaytirish uchun birinchi 3 qadamingiz qanday bo‘ladi?'
          : 'Qaysi vaziyatlarda mijoz murojaatini o‘zingiz hal qilasiz va qachon texnik jamoaga uzatasiz?',
        ru: deep
          ? 'Если клиент крайне недоволен нарушением SLA, какие первые 3 шага вы сделаете для деэскалации?'
          : 'Как вы понимаете, что обращение нужно решить самостоятельно, а когда эскалировать команде?',
        en: deep
          ? 'If a customer is frustrated over a missed SLA, what are your first 3 concrete steps to de-escalate?'
          : 'How do you decide when to resolve a ticket yourself versus escalating it to engineering?',
      },
      finance: {
        uz: deep
          ? 'P&L hisoboti foyda ko‘rsatib turgan bo‘lsa-da, kompaniyada kassa uzilishi (Cash Gap) yuzaga kelsa, qanday tekshirasiz?'
          : 'Moliyaviy hisobotlarda dublikat va formulaviy xatolarni topish uchun qaysi tekshiruvlarni qilasiz?',
        ru: deep
          ? 'Почему компания может показывать прибыль в P&L, но испытывать кассовый разрыв (Cash Gap)? Как вы это проверите?'
          : 'Какие сверки (reconciliation) вы используете для поиска ошибок в таблицах и отчётах?',
        en: deep
          ? 'Why can a profitable company on P&L still run into a Cash Gap, and how would you investigate it?'
          : 'What reconciliation checks do you apply to catch formula or duplicate errors in financial reports?',
      },
      ui_ux: {
        uz: deep
          ? 'Ro‘yxatdan o‘tish oqimida konversiya 40% tushib ketsa, dizaynni o‘zgartirishdan oldin qaysi UX tadqiqot va metrikalarni tekshirasiz?'
          : 'Komponentlar tizimi (Design System) yaratishda izchillik va moslashuvchanlikni qanday saqlaysiz?',
        ru: deep
          ? 'Если конверсия регистрации упала на 40%, какие данные и UX-проверки вы выполните до редизайна?'
          : 'Как вы поддерживаете единую систему компонентов (Design System) в растущем продукте?',
        en: deep
          ? 'If onboarding conversion drops by 40%, what evidence and UX checks do you run before redesigning?'
          : 'How do you maintain consistency and scalability across a product Design System?',
      },
    };
    return prompts[role][lang];
  }

  if (stage === 'problem_solving') {
    if (lang === 'ru') {
      return `Вспомните конкретный случай, когда в ${refSkill} что-то пошло не по плану. Как вы нашли первопричину и какой результат получили?`;
    }
    if (lang === 'en') {
      return `Tell me about a real situation where something went wrong with ${refSkill}. How did you diagnose root cause and measure the outcome?`;
    }
    return `${refSkill} bilan bog‘liq biror kutilmagan muammo yoki xatolik chiqqan vaziyatni eslang. Tub sababini qanday topgansiz va natija qanday bo‘lgan?`;
  }

  if (stage === 'workplace_scenario') {
    if (lang === 'ru') {
      return 'Представьте: дедлайн завтра, а требования изменились на 30%. Как вы расставите приоритеты и согласуете решение с командой или заказчиком?';
    }
    if (lang === 'en') {
      return 'Imagine a key deadline is tomorrow and requirements shift by 30%. How do you prioritize and communicate trade-offs with stakeholders?';
    }
    return 'Tasavvur qiling: topshiriq muddati ertaga, lekin talablarning 30 foizi o‘zgarib qoldi. Qaysi qadamlar bilan ustuvorlik berasiz va jamoa/rahbar bilan kelishasiz?';
  }

  // strengths_gaps
  if (lang === 'ru') {
    return 'В каких темах этой вакансии вы чувствуете себя наиболее уверенно, а какие хотели бы дополнительно проверить или усилить на практике?';
  }
  if (lang === 'en') {
    return 'Which areas of this role do you feel most confident about, and which topics would you like to strengthen or validate further in practice?';
  }
  return 'Ushbu lavozim talablari orasida o‘zingizni qaysi mavzularda eng kuchli his qilasiz va qaysi jihatlarda hali amaliy tajribani oshirmoqchisiz?';
}

export function generateLocalNextTurn(params: {
  vacancy: Vacancy;
  currentStage: ConversationStageId;
  turnIndex: number;
  maxQuestions: number;
  lastAnswer: string;
  detectedLanguage: Language;
  memory: AgentMemoryContext;
  lang: Language;
}): NextTurnResponsePayload {
  const { vacancy, currentStage, turnIndex, maxQuestions, lastAnswer, detectedLanguage, memory, lang } = params;
  const trimmed = lastAnswer.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+\s*(%|ms|s|x|k|m|\$|usd|so['‘]m|qator|row|lead|roas)/i.test(trimmed);
  const foundSkills = detectSkillsInText(trimmed);
  const yearsMention = extractFirstYearsMention(trimmed);
  const isVague = turnIndex > 0 && wordCount < 9 && foundSkills.length === 0 && !hasMetrics;

  const answerSignal: NextTurnResponsePayload['answerSignal'] =
    foundSkills.length >= 2 || hasMetrics || wordCount >= 28
      ? 'strong'
      : wordCount >= 12 || foundSkills.length >= 1
        ? 'moderate'
        : 'needs_verification';

  const shouldConclude = turnIndex + 1 >= maxQuestions;
  const currentPos = STAGE_ORDER.indexOf(currentStage);
  const nextStage: ConversationStageId = shouldConclude
    ? 'strengths_gaps'
    : isVague && turnIndex > 0
      ? currentStage
      : STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, Math.max(0, currentPos) + 1)];

  const role = getSimulationRole(vacancy);
  const refSkill =
    foundSkills[0] ??
    memory.verifiedSkills[memory.verifiedSkills.length - 1] ??
    vacancy.skills[turnIndex % Math.max(1, vacancy.skills.length)] ??
    vacancy.title;

  const topicToVerify =
    answerSignal === 'needs_verification'
      ? refSkill
      : foundSkills[1] ?? vacancy.skills.find((s) => !memory.verifiedSkills.includes(s)) ?? refSkill;

  let acknowledgment = '';
  let adaptationReason = '';
  let nextQuestion = '';

  if (shouldConclude) {
    acknowledgment =
      lang === 'ru'
        ? 'Спасибо за подробные и честные ответы в ходе нашего знакомства.'
        : lang === 'en'
          ? 'Thank you for your thoughtful and clear answers throughout our conversation.'
          : 'Suhbat davomidagi aniq va samimiy javoblaringiz uchun rahmat.';
    nextQuestion =
      lang === 'ru'
        ? 'Я собрал достаточно контекста о вашем опыте. Теперь сформируем профиль компетенций и создадим индивидуальные практические задания.'
        : lang === 'en'
          ? 'I have gathered enough context about your experience. Next, let us build your intelligence profile and generate individualized practical tasks.'
          : 'Tajribangiz va ko‘nikmalaringiz bo‘yicha yetarli ma’lumot yig‘dim. Endi profilingizni shakllantirib, aynan sizga mos amaliy topshiriqlar tayyorlaymiz.';
    adaptationReason =
      lang === 'ru'
        ? 'Достигнут лимит вопросов — переход к профилю и тесту'
        : lang === 'en'
          ? 'Configured question count reached — moving to profile & personalized test'
          : 'Belgilangan savollar soniga yetildi — profil va individual testga o‘tilmoqda';
  } else if (isVague) {
    acknowledgment =
      lang === 'ru'
        ? 'Понял ваш ответ.'
        : lang === 'en'
          ? 'I appreciate that overview.'
          : 'Javobingiz tushunarli.';
    nextQuestion =
      lang === 'ru'
        ? `Чтобы я точнее понял ваш практический уровень в ${refSkill}, приведите, пожалуйста, один конкретный пример: какую задачу вы решали и какой получился результат?`
        : lang === 'en'
          ? `To better understand your hands-on depth with ${refSkill}, could you share one concrete example: what problem did you tackle and what was the outcome?`
          : `${refSkill} bo‘yicha amaliy tajribangizni aniqroq tushunishim uchun bitta konkret misol keltira olasizmi: qanday muammo bo‘lgan va nima natija oldingiz?`;
    adaptationReason =
      lang === 'ru'
        ? 'Уточняющий вопрос: ответ был слишком кратким'
        : lang === 'en'
          ? 'Clarifying follow-up: previous answer lacked concrete detail'
          : 'Aniqlashtiruvchi savol: oldingi javob qisqa bo‘lgani uchun misol so‘raldi';
  } else {
    if (yearsMention) {
      acknowledgment =
        lang === 'ru'
          ? `Отлично, ${yearsMention} практического опыта — хороший ориентир.`
          : lang === 'en'
            ? `Great — ${yearsMention} of experience gives us a clear baseline.`
            : `Ajoyib, ${yearsMention} tajriba yaxshi asos.`;
    } else if (foundSkills.length > 0) {
      acknowledgment =
        lang === 'ru'
          ? `Спасибо, вы упомянули ${foundSkills.slice(0, 2).join(' и ')}.`
          : lang === 'en'
            ? `Thanks for highlighting ${foundSkills.slice(0, 2).join(' and ')}.`
            : `Rahmat, javobingizda ${foundSkills.slice(0, 2).join(' va ')} ni tilga oldingiz.`;
    } else {
      acknowledgment =
        lang === 'ru'
          ? 'Хорошо, я зафиксировал ваш подход.'
          : lang === 'en'
            ? 'Got it — I have noted your approach.'
            : 'Tushunarli, yondashuvingizni qayd etdim.';
    }

    nextQuestion = pickStagePrompt(
      role,
      nextStage,
      lang,
      refSkill,
      answerSignal === 'strong'
    );
    adaptationReason =
      answerSignal === 'strong'
        ? lang === 'ru'
          ? `Углубление: сильный ответ по ${refSkill}`
          : lang === 'en'
            ? `Depth increase: strong signal on ${refSkill}`
            : `Chuqurroq savol: ${refSkill} bo‘yicha kuchli javob berildi`
        : lang === 'ru'
          ? `Проверка компетенции: ${refSkill}`
          : lang === 'en'
            ? `Probing core competency: ${refSkill}`
            : `Asosiy kompetensiyani tekshirish: ${refSkill}`;
  }

  return {
    acknowledgment,
    nextQuestion,
    nextStage,
    targetCompetency: refSkill,
    adaptationReason,
    answerSignal,
    detectedSkills: foundSkills,
    topicToVerify,
    evidenceQuote: trimmed.slice(0, 120),
    detectedLanguage,
    shouldConclude,
  };
}

export function buildLocalIntelligenceProfile(
  vacancy: Vacancy,
  turns: AgentConversationTurn[],
  resumeSkills: string[],
  resumeProjects: string[],
  lang: Language
): CandidateIntelligenceProfile {
  const answered = turns.filter((t) => Boolean(t.candidateAnswer?.trim()));
  const strongTurns = answered.filter((t) => t.answerSignal === 'strong');
  const weakOrModTurns = answered.filter((t) => t.answerSignal !== 'strong');

  const allSkills = Array.from(
    new Set([
      ...resumeSkills,
      ...answered.flatMap((t) => t.detectedSkills ?? []),
    ])
  ).slice(0, 12);

  const fallbackSkills = allSkills.length > 0 ? allSkills : vacancy.skills.slice(0, 4);

  const strongCompetencies = (strongTurns.length > 0 ? strongTurns : answered.slice(0, 1)).map((t) => ({
    competency: t.targetCompetency,
    evidence: t.evidenceQuote || (t.candidateAnswer ?? '').slice(0, 110),
    turnRef: t.turnIndex + 1,
  }));

  const needsVerificationCompetencies = (
    weakOrModTurns.length > 0
      ? weakOrModTurns.slice(0, 3)
      : [answered[answered.length - 1]].filter(Boolean)
  ).map((t) => ({
    competency: t.topicToVerify || t.targetCompetency,
    reason:
      lang === 'ru'
        ? 'На интервью дана общая формулировка — требуется проверка в практическом задании.'
        : lang === 'en'
          ? 'Interview answer warranted hands-on verification in a practical simulation.'
          : 'Suhbatdagi javob bo‘yicha amaliy topshiriqda dalil bilan tekshirish tavsiya etiladi.',
    turnRef: t.turnIndex + 1,
  }));

  const lastTurn = answered[answered.length - 1];
  const strongRatio = answered.length ? strongTurns.length / answered.length : 0;
  const estimatedLevel: CandidateIntelligenceProfile['estimatedLevel'] =
    strongRatio >= 0.65 && vacancy.level === 'middle'
      ? 'middle'
      : strongRatio >= 0.45
        ? vacancy.level === 'intern'
          ? 'junior'
          : vacancy.level
        : 'junior';

  return {
    experienceOverview:
      lang === 'ru'
        ? `Кандидат ответил на ${answered.length} вопросов по вакансии «${vacancy.title}». Оценка сформирована исключительно по тексту ответов.`
        : lang === 'en'
          ? `Candidate completed ${answered.length} interview turns for "${vacancy.title}". Profile strictly reflects explicit transcript evidence.`
          : `Nomzod «${vacancy.title}» vakansiyasi bo‘yicha ${answered.length} ta savolga javob berdi. Profil faqat transkriptdagi aniq dalillarga asoslangan.`,
    detectedTechnologies: fallbackSkills,
    practicalExperiences:
      resumeProjects.length > 0
        ? resumeProjects.slice(0, 4)
        : answered
            .filter((t) => t.stage === 'projects' || t.stage === 'problem_solving')
            .map((t) => (t.candidateAnswer ?? '').slice(0, 140)),
    strongCompetencies,
    needsVerificationCompetencies,
    growthGoals: lastTurn?.candidateAnswer
      ? [lastTurn.candidateAnswer.slice(0, 140)]
      : [
          lang === 'ru'
            ? 'Углубление практического опыта по ключевым навыкам роли'
            : lang === 'en'
              ? 'Deepen hands-on depth across core role competencies'
              : 'Lavozimning asosiy kompetensiyalari bo‘yicha amaliy chuqurlikni oshirish',
        ],
    keyAnswerHighlights: answered.slice(0, 4).map((t) => ({
      turnRef: t.turnIndex + 1,
      questionSummary: t.targetCompetency,
      takeaway: (t.candidateAnswer ?? '').slice(0, 120),
    })),
    estimatedLevel,
    recommendedTestFocus: needsVerificationCompetencies.map((n) => n.competency),
    generatedByAi: false,
  };
}

export function generateLocalPersonalizedTasks(
  vacancy: Vacancy,
  profile: CandidateIntelligenceProfile,
  lang: Language
): PersonalizedTask[] {
  const role = getSimulationRole(vacancy);
  const focusTopic =
    profile.needsVerificationCompetencies[0]?.competency ||
    vacancy.skills[0] ||
    vacancy.title;
  const secondaryTopic =
    profile.strongCompetencies[0]?.competency ||
    vacancy.skills[1] ||
    focusTopic;

  const reasonPrefix =
    lang === 'ru'
      ? `Создано по итогам интервью для практической проверки: ${focusTopic}`
      : lang === 'en'
        ? `Tailored from your interview signals to practically verify: ${focusTopic}`
        : `Suhbat natijalariga ko‘ra amaliy tekshirish uchun tanlandi: ${focusTopic}`;

  if (role === 'frontend') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Оптимизация лишних ре-рендеров React'
            : lang === 'en'
              ? 'Optimize Unnecessary React Re-renders'
              : 'React komponentda keraksiz re-renderlarni optimallashtirish',
        simulationType: 'code_debug',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'При вводе в поле поиска список из 5000 кандидатов тормозит, а каждая карточка перерисовывается. Найдите проблемы и оптимизируйте компонент.'
            : lang === 'en'
              ? 'Typing into the search bar causes a 5,000-row candidate table to lag because every row re-renders unnecessarily. Identify root causes and optimize.'
              : 'Qidiruv maydoniga yozganda 5,000 qatorli nomzodlar ro‘yxati qotib qolmoqda va barcha qatorlar qayta render bo‘lmoqda. Muammoni toping va komponentni optimallashtiring.',
        starterArtifact: `import { useState } from 'react';

export function CandidateList({ items, onSelect }) {
  const [query, setQuery] = useState('');

  // Problem: runs expensive filter + sort on every unrelated render
  const filtered = items
    .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.score - a.score);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {filtered.map((item, idx) => (
        <CandidateRow
          key={idx}
          item={item}
          style={{ padding: 12 }}
          onClick={() => onSelect(item.id)}
        />
      ))}
    </div>
  );
}`,
        expectedOutcome:
          lang === 'ru'
            ? 'Использовать useMemo, React.memo, useCallback, стабильный key (item.id) и debounce/useDeferredValue.'
            : lang === 'en'
              ? 'Apply useMemo, React.memo, useCallback, stable item.id keys, and debounce/useDeferredValue (plus virtualization for large lists).'
              : 'useMemo, React.memo, useCallback, barqaror key (item.id), debounce/useDeferredValue va virtualizatsiyani asoslash.',
        constraints: ['TypeScript / React 19', 'No external data mutation', 'Explain trade-offs clearly'],
        timeLimitMinutes: 15,
        rubricCriteria: [
          { criterion: 'Root cause identification', maxPoints: 35 },
          { criterion: 'React optimization code', maxPoints: 40 },
          { criterion: 'Clarity of explanation', maxPoints: 25 },
        ],
        difficulty: vacancy.level,
      },
      {
        id: `pt-${Date.now()}-2`,
        title:
          lang === 'ru'
            ? 'Обработка ошибок API и состояний загрузки'
            : lang === 'en'
              ? 'API Error Handling & Resilient UX States'
              : 'API xatoliklari va loading/retry oqimini loyihalash',
        simulationType: 'case_workspace',
        targetCompetency: secondaryTopic,
        personalizationReason:
          lang === 'ru'
            ? `Проверка устойчивости UX на базе упомянутого навыка: ${secondaryTopic}`
            : lang === 'en'
              ? `Validates production UX architecture around ${secondaryTopic}`
              : `${secondaryTopic} bo‘yicha real production UX arxitekturasini tekshiradi`,
        scenario:
          lang === 'ru'
            ? 'Во время отправки формы бэкенд возвращает 429 или 504 с задержкой 10 сек. Опишите архитектуру запроса, AbortController, retry и UX-состояния.'
            : lang === 'en'
              ? 'When submitting a candidate form, the backend intermittently returns 429 or 504 after 10s. Design request cancellation, retry logic, and accessible error states.'
              : 'Forma yuborilayotganda backend gohida 429 yoki 504 qaytaradi. AbortController, retry strategiyasi, loading va xatolik UX holatlarini loyihalang.',
        starterArtifact: '',
        expectedOutcome: 'Resilient fetch wrapper + clear user feedback states',
        constraints: ['Prevent duplicate submits', 'Respect rate limits', 'Accessible status messages'],
        timeLimitMinutes: 10,
        rubricCriteria: [
          { criterion: 'Failure handling design', maxPoints: 50 },
          { criterion: 'UX & accessibility', maxPoints: 50 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  if (role === 'backend') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Отладка N+1 запроса и оптимизация API'
            : lang === 'en'
              ? 'Debug N+1 Query & Slow API Endpoint'
              : 'N+1 so‘rov va sekin endpointni optimallashtirish',
        simulationType: 'code_debug',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'Endpoint /api/vacancies/{id}/candidates занимает 2.4 сек при 10 000 записях. Исправьте узкое место и добавьте индекс/кеширование.'
            : lang === 'en'
              ? 'Endpoint /api/vacancies/{id}/candidates takes 2.4s with 10,000 rows. Fix the bottleneck in code and propose PostgreSQL indexing + caching.'
              : '/api/vacancies/{id}/candidates endpointi 10,000 qator bilan 2.4 soniya ishlayapti. Koddagi muammoni toping, SQL indeks va keshlash taklifini yozing.',
        starterArtifact: `async def list_candidates(vacancy_id: str, db):
    # Problem: returns all rows with no pagination or index filter
    candidates = await db.fetch_all(
        "SELECT * FROM candidates WHERE vacancy_id = $1", vacancy_id
    )
    results = []
    for cand in candidates:
        # N+1 query inside loop!
        scores = await db.fetch_all(
            "SELECT * FROM competency_scores WHERE candidate_id = $1", cand["id"]
        )
        results.append({ "candidate": cand, "scores": scores })
    return results`,
        expectedOutcome: 'Eliminate N+1 with JOIN/IN batch query, add pagination (LIMIT/OFFSET or keyset), composite index, and Redis TTL caching.',
        constraints: ['PostgreSQL safe parameterized SQL', 'Keep response backward compatible', 'Explain EXPLAIN ANALYZE'],
        timeLimitMinutes: 15,
        rubricCriteria: [
          { criterion: 'N+1 elimination & SQL fix', maxPoints: 45 },
          { criterion: 'Indexing & pagination', maxPoints: 30 },
          { criterion: 'Caching & trade-offs', maxPoints: 25 },
        ],
        difficulty: vacancy.level,
      },
      {
        id: `pt-${Date.now()}-2`,
        title:
          lang === 'ru'
            ? 'Защита платёжного webhook и идемпотентность'
            : lang === 'en'
              ? 'Idempotent Webhook & Security Design'
              : 'Idempotent Webhook va Rate Limiting arxitekturasi',
        simulationType: 'case_workspace',
        targetCompetency: secondaryTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'Провайдер оплаты присылает один и тот же webhook дважды за 200 мс. Как гарантировать однократное начисление подписки и защитить endpoint?'
            : lang === 'en'
              ? 'A payment provider sends duplicate webhooks 200ms apart. Design signature verification, idempotency keys, and database transaction locks.'
              : 'To‘lov provayderi bitta webhookni 200ms ichida ikki marta yubordi. Imzo tekshiruvi, idempotency key va DB transaction himoyasini loyihalang.',
        starterArtifact: '',
        expectedOutcome: 'Signature check + unique idempotency constraint + transactional update',
        constraints: ['Zero double-billing', 'Audit logging', 'Retry-safe HTTP status'],
        timeLimitMinutes: 10,
        rubricCriteria: [
          { criterion: 'Security & idempotency', maxPoints: 60 },
          { criterion: 'Reliability under retries', maxPoints: 40 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  if (role === 'marketing') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Распределение бюджета и оптимизация ROAS'
            : lang === 'en'
              ? 'Budget Reallocation & ROAS Optimization'
              : 'Reklama budjetini qayta taqsimlash va ROAS tahlili',
        simulationType: 'marketing_sim',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'У вас бюджет $3,000 на 14 дней для B2B HR-платформы. Распределите доли между каналами так, чтобы улучшить ROAS и снизить CAC.'
            : lang === 'en'
              ? 'You have $3,000 over 14 days to acquire B2B HR leads. Reallocate channel budgets to maximize qualified leads and ROAS.'
              : 'B2B HR platformasi uchun 14 kunga $3,000 reklama budjeti berildi. Kanallar o‘rtasida budjetni taqsimlab, ROAS ni oshiring va CAC ni pasaytiring.',
        starterArtifact: `Channel | Current Spend | CTR | CPL | ROAS
Meta Ads | $1,400 | 1.1% | $14.0 | 1.9x
Telegram Ads | $900 | 2.3% | $8.5 | 3.4x
Google Search | $700 | 4.0% | $16.0 | 2.8x`,
        expectedOutcome: 'Balanced 100% channel allocation + concrete A/B creative tests + LTV/CAC rationale.',
        constraints: ['Total budget = 100%', 'State 2 measurable A/B hypotheses', 'Include retargeting funnel'],
        timeLimitMinutes: 15,
        rubricCriteria: [
          { criterion: 'Budget efficiency logic', maxPoints: 40 },
          { criterion: 'Funnel KPI diagnosis', maxPoints: 35 },
          { criterion: 'Actionable A/B tests', maxPoints: 25 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  if (role === 'sales') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Переговоры с AI-клиентом: возражение по цене'
            : lang === 'en'
              ? 'Live AI Client Objection Handling (Pricing)'
              : 'Jonli AI Mijoz: narx bo‘yicha e’tirozni yopish',
        simulationType: 'sales_roleplay',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'Вы предлагаете годовую подписку ToWork ($149/мес). Директор по персоналу сомневается в цене и сравнивает с более дешёвыми тестами.'
            : lang === 'en'
              ? 'You are pitching ToWork Professional ($149/mo) to an HR Director who says cheaper online quiz tools exist.'
              : 'Siz HR direktorga ToWork Professional ($149/oy) tarifini taklif qilyapsiz. Mijoz narx qimmatligini aytib, oddiy test saytlari bilan solishtirmoqda.',
        starterArtifact:
          lang === 'ru'
            ? '«Честно говоря, ваше решение дороже обычных онлайн-тестов. Зачем нам платить $149 в месяц?»'
            : lang === 'en'
              ? '"Honestly, your platform costs more than simple online quiz tools. Why should we pay $149/month?"'
              : '«To‘g‘risini aytsam, sizning platformangiz oddiy test saytlaridan qimmatroq. Nega aynan sizga oyiga $149 to‘lashimiz kerak?»',
        roleplayPersonaPrompt: 'Skeptical B2B HR Director comparing ToWork against cheap generic multiple-choice quizzes.',
        expectedOutcome: 'Acknowledge concern, quantify hiring cost savings / ROI, uncover buyer priority, propose pilot next step.',
        constraints: ['No premature discounting', 'Professional & respectful tone', 'Clear closing CTA'],
        timeLimitMinutes: 12,
        rubricCriteria: [
          { criterion: 'Objection empathy & discovery', maxPoints: 35 },
          { criterion: 'ROI & value articulation', maxPoints: 40 },
          { criterion: 'Next-step closing', maxPoints: 25 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  if (role === 'support') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Деэскалация недовольного клиента (SLA инцидент)'
            : lang === 'en'
              ? 'De-escalate Upset Enterprise Client (SLA Breach)'
              : 'Norozi korporativ mijoz bilan SLA eskalatsiyasini hal qilish',
        simulationType: 'support_roleplay',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'Заказчик потерял доступ к отчётам на 3 часа перед совещанием. Успокойте клиента и предложите чёткий план решения.'
            : lang === 'en'
              ? 'An enterprise customer lost access to candidate reports 3 hours before a board meeting. Calm the situation and offer a concrete recovery plan.'
              : 'Korporativ mijoz muhim yig‘ilishdan 3 soat oldin hisobotlarga kira olmay qoldi. Vaziyatni yumshating va aniq yechim rejasini bering.',
        starterArtifact:
          lang === 'ru'
            ? '«Мы уже 3 часа не можем открыть отчёты! У нас встреча с директором через час, за что мы вообще платим?»'
            : lang === 'en'
              ? '"We have been locked out of our reports for 3 hours! Our leadership review starts in an hour — what are we paying for?"'
              : '«3 soatdan beri hisobotlarni ocha olmayapmiz! 1 soatdan keyin rahbar bilan uchrashuvimiz bor, nega pul to‘layapmiz o‘zi?!»',
        roleplayPersonaPrompt: 'Stressed enterprise HR manager facing an urgent leadership review after a 3-hour outage.',
        expectedOutcome: 'Validate urgency, provide immediate workaround (CSV/PDF export), commit realistic ETA, prevent churn.',
        constraints: ['Do not blame the customer', 'Avoid empty promises', 'Concrete escalation timeline'],
        timeLimitMinutes: 12,
        rubricCriteria: [
          { criterion: 'Empathy & calm ownership', maxPoints: 35 },
          { criterion: 'Workaround & ETA clarity', maxPoints: 40 },
          { criterion: 'Follow-up prevention', maxPoints: 25 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  if (role === 'finance') {
    return [
      {
        id: `pt-${Date.now()}-1`,
        title:
          lang === 'ru'
            ? 'Сверка P&L и Cash Flow (поиск кассового разрыва)'
            : lang === 'en'
              ? 'P&L vs Cash Flow Reconciliation Audit'
              : 'P&L va Cash Flow jadvalida tafovutni topish',
        simulationType: 'finance_sim',
        targetCompetency: focusTopic,
        personalizationReason: reasonPrefix,
        scenario:
          lang === 'ru'
            ? 'Компания показала чистую прибыль $18,000, но остаток денег на счёте упал на $6,500. Найдите ошибку/разницу в таблице.'
            : lang === 'en'
              ? 'Net income shows +$18,000 while bank cash dropped -$6,500. Identify the reconciliation discrepancies and propose working-capital actions.'
              : 'Hisobotda sof foyda +$18,000 ko‘rinmoqda, lekin kassadagi pul -$6,500 ga kamaygan. Tafovut sabablarini toping va 13 haftalik reja taklif eting.',
        starterArtifact: `Item | P&L ($) | Cash Flow ($)
Revenue (invoiced) | +80,000 | +52,000 (AR grew +$28,000)
Operating Expenses | -42,000 | -42,000
Duplicate Vendor Bill | -12,000 | -6,000 (unreconciled!)
Tax / Depreciation | -8,000 | -10,500
Result | +18,000 | -6,500`,
        expectedOutcome: 'Pinpoint $28,000 AR lag + $6,000 duplicate vendor entry mismatch + recommend rolling cash calendar.',
        constraints: ['Show exact dollar reconciliation', 'Separate accrual vs cash effects', 'Recommend preventive control'],
        timeLimitMinutes: 15,
        rubricCriteria: [
          { criterion: 'Discrepancy accuracy', maxPoints: 45 },
          { criterion: 'Accrual vs cash explanation', maxPoints: 35 },
          { criterion: 'Preventive controls', maxPoints: 20 },
        ],
        difficulty: vacancy.level,
      },
    ];
  }

  return [
    {
      id: `pt-${Date.now()}-1`,
      title:
        lang === 'ru'
          ? 'UX-аудит падения конверсии на 42%'
          : lang === 'en'
            ? 'UX Audit: Recover 42% Onboarding Drop-off'
            : 'Onboarding oqimida 42% konversiya pasayishini tiklash',
      simulationType: 'case_workspace',
      targetCompetency: focusTopic,
      personalizationReason: reasonPrefix,
      scenario:
        lang === 'ru'
          ? 'После редизайна мобильного онбординга пользователи уходят на шаге загрузки резюме. Предложите UX-решение и план тестирования.'
          : lang === 'en'
            ? 'After a mobile redesign, 42% of candidates drop off at the resume upload step. Propose prioritized UX fixes and success metrics.'
            : 'Mobil qayta dizayndan keyin nomzodlarning 42% qismi rezyume yuklash qadamida chiqib ketmoqda. Sabablarni taxmin qilib, ustuvor UX yechim va test rejasini bering.',
      starterArtifact: '',
      expectedOutcome: 'Friction hypotheses + progressive flow redesign + measurable A/B metric plan.',
      constraints: ['Mobile-first accessibility', 'Clear CTA hierarchy', 'Track completion rate'],
      timeLimitMinutes: 15,
      rubricCriteria: [
        { criterion: 'Problem diagnosis', maxPoints: 40 },
        { criterion: 'UX solution clarity', maxPoints: 40 },
        { criterion: 'Validation metrics', maxPoints: 20 },
      ],
      difficulty: vacancy.level,
    },
  ];
}

export function generateLocalRoleplayReply(params: {
  simulationType: 'sales_roleplay' | 'support_roleplay';
  candidateMessage: string;
  turnNumber: number;
  lang: Language;
}): { clientReply: string; isResolved: boolean } {
  const { simulationType, candidateMessage, turnNumber, lang } = params;
  const lower = candidateMessage.toLowerCase();
  const strongSignal =
    /roi|pilots?|trial|sla|csv|pdf|soat|hour|час|минут|minut|export|team|jamoa|команд|tejam|эконом|save|value|qiymat|ценност|uzr|sorry|извин/i.test(
      lower
    );

  if (turnNumber >= 3 || (turnNumber >= 2 && strongSignal && candidateMessage.length > 45)) {
    return {
      isResolved: true,
      clientReply:
        simulationType === 'sales_roleplay'
          ? lang === 'ru'
            ? 'Хорошо, аргументы по экономии времени и пилотному запуску звучат убедительно. Отправьте предложение на 14-дневный пилот.'
            : lang === 'en'
              ? 'That ROI breakdown and low-risk pilot make sense. Please send over the 14-day pilot proposal for our team.'
              : 'Vaqt tejalishi va pilot taklifingiz asosli chiqdi. Iltimos, 14 kunlik sinov (pilot) taklifini yuboring.'
          : lang === 'ru'
            ? 'Спасибо за быструю реакцию, резервный экспорт и чёткие сроки. Буду ждать обновления в указанное время.'
            : lang === 'en'
              ? 'Thank you for owning the issue, sharing the immediate export workaround, and giving a clear ETA. I look forward to your update.'
              : 'Muammoni darhol nazoratga olganingiz, vaqtinchalik eksport yechimi va aniq muddat berganingiz uchun rahmat. Yangilanishni kutaman.',
    };
  }

  return {
    isResolved: false,
    clientReply:
      simulationType === 'sales_roleplay'
        ? lang === 'ru'
          ? 'Допустим, функционал интересный, но сколько времени займёт внедрение и как я докажу руководству окупаемость?'
          : lang === 'en'
            ? 'Fair point, though how quickly can our team launch this, and what exact metric should I show leadership to justify the budget?'
            : 'Yaxshi fikr, lekin jamoamiz buni qancha vaqtda ishga tushira oladi va rahbariyatga qaysi aniq raqam bilan oqlab beraman?'
        : lang === 'ru'
          ? 'Понимаю, но мне нужно что-то показать директору уже через 40 минут. Что вы можете сделать прямо сейчас и когда точно почините?'
          : lang === 'en'
            ? 'I understand, but I still need numbers for my director in 40 minutes. What workaround can you provide right now, and what is your exact ETA?'
            : 'Tushundim, lekin 40 daqiqadan keyin rahbarga natija ko‘rsatishim kerak. Hozirning o‘zida qanday yordam bera olasiz va muammo aynan qachon tuzaladi?',
  };
}

export function evaluateLocalFullAssessment(params: {
  vacancy: Vacancy;
  turns: AgentConversationTurn[];
  tasks: PersonalizedTask[];
  submissions: PersonalizedTaskSubmission[];
  lang: Language;
}): {
  interviewReport: InterviewSubReport;
  practicalReport: PracticalSubReport;
  finalReport: FinalCompetencyReport;
} {
  const { vacancy, turns, tasks, submissions, lang } = params;
  const answered = turns.filter((t) => Boolean(t.candidateAnswer?.trim()));

  // 1. Score Interview Independently
  const qaBreakdown = answered.map((t) => {
    const signal = t.answerSignal ?? 'moderate';
    return {
      turnRef: t.turnIndex + 1,
      stage: t.stage,
      competency: t.targetCompetency,
      signal,
      evidenceNote: (t.evidenceQuote || t.candidateAnswer || '').slice(0, 130),
    };
  });

  const interviewScore = Math.round(
    answered.length
      ? answered.reduce((sum, t) => {
          const pts = t.answerSignal === 'strong' ? 88 : t.answerSignal === 'moderate' ? 72 : 52;
          return sum + pts;
        }, 0) / answered.length
      : 50
  );

  const interviewReport: InterviewSubReport = {
    overallInterviewScore: interviewScore,
    summary:
      lang === 'ru'
        ? `Оценка диалога основана на ${answered.length} ответах (локальный эвристический анализ без Gemini API).`
        : lang === 'en'
          ? `Interview score reflects ${answered.length} transcript responses (local heuristic evaluation without live Gemini API).`
          : `Suhbat bali ${answered.length} ta javob mazmuniga asoslandi (Gemini API ulanmagan lokal baholash).`,
    qaBreakdown,
    identifiedCompetencies: Array.from(new Set(answered.flatMap((t) => t.detectedSkills ?? []))).slice(0, 8),
    followUpTopics: Array.from(
      new Set(answered.filter((t) => t.answerSignal !== 'strong').map((t) => t.topicToVerify || t.targetCompetency))
    ).slice(0, 4),
    generatedByAi: false,
  };

  // 2. Score Practical Test Independently
  const taskResults = tasks.map((task) => {
    const sub = submissions.find((s) => s.taskId === task.id);
    const combined = `${sub?.solutionText ?? ''} ${sub?.artifactEdit ?? ''} ${(sub?.roleplayTranscript ?? []).map((r) => r.text).join(' ')}`;
    const len = combined.trim().length;

    let hitCount = 0;
    const patterns =
      task.simulationType === 'code_debug'
        ? [/usememo/i, /memo|callback/i, /key\s*=\s*\{.*id/i, /defer|debounce|virtual/i, /join|in\s*\(|batch|pagination|limit|index|redis|ttl/i]
        : task.simulationType === 'marketing_sim'
          ? [/roas/i, /cac|ltv|cpl/i, /telegram/i, /a\/b|test|gipoteza|hypothesis/i, /retarget|voronka|funnel/i]
          : task.simulationType === 'finance_sim'
            ? [/28[,\s]?000|ar|debitor/i, /6[,\s]?000|dublikat|duplicate/i, /accrual|cash/i, /13|kalendar|calendar|reconcil/i]
            : [/roi|value|qiymat|ценност|eta|workaround|eksport|export/i, /pilot|sinov|sla|uzr|sorry|извин/i, /follow|monitoring|keyingi|next/i];

    patterns.forEach((rx) => {
      if (rx.test(combined)) hitCount += 1;
    });

    const rawScore = Math.min(
      95,
      Math.max(
        35,
        Math.round((len >= 180 ? 55 : len >= 70 ? 46 : 38) + hitCount * 9 + (sub?.roleplayTranscript?.length ? 6 : 0))
      )
    );

    const completedItems =
      hitCount > 0
        ? [
            lang === 'ru'
              ? `Зафиксировано ${hitCount} ключевых практических элементов решения.`
              : lang === 'en'
                ? `Detected ${hitCount} core practical solution elements.`
                : `Yechimda ${hitCount} ta asosiy amaliy element aniqlandi.`,
          ]
        : [];
    const errorsOrGaps =
      rawScore < 80
        ? [
            lang === 'ru'
              ? 'Рекомендуется добавить больше конкретных метрик, граничных случаев или кода.'
              : lang === 'en'
                ? 'Could strengthen with more concrete metrics, edge cases, or implementation specifics.'
                : 'Aniq metrikalar, chekka holatlar va amaliy tafsilotlarni ko‘paytirish tavsiya etiladi.',
          ]
        : [];

    return {
      taskId: task.id,
      taskTitle: task.title,
      score: rawScore,
      completedItems,
      errorsOrGaps,
      problemSolvingNote:
        sub?.solutionText?.slice(0, 120) ||
        (lang === 'ru' ? 'Решение передано на проверку HR.' : lang === 'en' ? 'Submission recorded for HR review.' : 'Yechim HR tekshiruvi uchun saqlandi.'),
    };
  });

  const practicalScore = Math.round(
    taskResults.length
      ? taskResults.reduce((s, r) => s + r.score, 0) / taskResults.length
      : 50
  );

  const practicalReport: PracticalSubReport = {
    overallPracticalScore: practicalScore,
    summary:
      lang === 'ru'
        ? `Практическая оценка рассчитана отдельно от интервью по ${taskResults.length} заданиям.`
        : lang === 'en'
          ? `Practical score calculated independently from interview across ${taskResults.length} tailored task(s).`
          : `Amaliy ball ${taskResults.length} ta individual topshiriq bo‘yicha suhbatdan alohida hisoblandi.`,
    taskResults,
    generatedByAi: false,
  };

  // 3. Combine into Final 100-point Rubric Report (60% weight practical, 40% interview blended fairly per criterion)
  const competencies = vacancy.rubric.map((crit) => {
    const usePracticalHeavy = /practice|tech|problem|analysis/i.test(crit.id);
    const ratio = (usePracticalHeavy ? practicalScore * 0.7 + interviewScore * 0.3 : interviewScore * 0.6 + practicalScore * 0.4) / 100;
    const score = Math.round(Math.min(crit.weight, Math.max(0, crit.weight * ratio)));
    return {
      criterionId: crit.id,
      label: crit.label,
      weight: crit.weight,
      score,
      interviewEvidence: answered.find((t) => t.targetCompetency)?.evidenceQuote || (answered[0]?.candidateAnswer ?? '—').slice(0, 90),
      practicalEvidence: taskResults[0]?.problemSolvingNote || '—',
    };
  });

  const totalScore = Math.min(100, competencies.reduce((s, c) => s + c.score, 0));

  const finalReport: FinalCompetencyReport = {
    totalScore,
    interviewScore,
    practicalScore,
    competencies,
    strengths: [
      ...(interviewReport.identifiedCompetencies.length > 0
        ? [
            lang === 'ru'
              ? `Подтверждённые навыки на интервью: ${interviewReport.identifiedCompetencies.slice(0, 4).join(', ')}`
              : lang === 'en'
                ? `Interview-verified skills: ${interviewReport.identifiedCompetencies.slice(0, 4).join(', ')}`
                : `Suhbatda aniqlangan ko‘nikmalar: ${interviewReport.identifiedCompetencies.slice(0, 4).join(', ')}`,
          ]
        : []),
      ...(practicalScore >= 75
        ? [
            lang === 'ru'
              ? 'Уверенное выполнение индивидуальной практической симуляции'
              : lang === 'en'
                ? 'Solid execution on the personalized work simulation'
                : 'Individual amaliy simulyatsiya muvaffaqiyatli bajarildi',
          ]
        : []),
    ],
    areasToDevelop: interviewReport.followUpTopics.slice(0, 3),
    evidenceSummary:
      lang === 'ru'
        ? `Итог: ${totalScore}/100 (Интервью: ${interviewScore}/100 • Практика: ${practicalScore}/100). Рекомендуется финальная проверка человеком.`
        : lang === 'en'
          ? `Composite: ${totalScore}/100 (Interview: ${interviewScore}/100 • Practical: ${practicalScore}/100). Final human HR review recommended.`
          : `Umumiy natija: ${totalScore}/100 (Suhbat: ${interviewScore}/100 • Amaliy test: ${practicalScore}/100). Yakuniy HR ko‘rib chiqishi tavsiya etiladi.`,
    hrRecommendation:
      totalScore >= 80
        ? lang === 'ru'
          ? 'Рекомендован к финальному этапу с руководителем (решение принимает HR).'
          : lang === 'en'
            ? 'Recommended for next-stage human interview (pending HR confirmation).'
            : 'Keyingi bosqich — jamoa rahbari bilan suhbatga tavsiya etiladi (yakuniy qaror HR da).'
        : totalScore >= 65
          ? lang === 'ru'
            ? 'Потенциал есть — рекомендуется точечное техническое уточнение HR.'
            : lang === 'en'
              ? 'Promising baseline — consider targeted follow-up review by HR.'
              : 'Asosiy salohiyat mavjud — HR tomonidan qo‘shimcha tekshiruv tavsiya etiladi.'
          : lang === 'ru'
            ? 'Рекомендуется дополнительная проверка навыков перед решением.'
            : lang === 'en'
              ? 'Requires further skill validation before advancing.'
              : 'Qaror qabul qilishdan oldin qo‘shimcha amaliy tekshiruv tavsiya etiladi.',
    generatedByAi: false,
  };

  return { interviewReport, practicalReport, finalReport };
}
