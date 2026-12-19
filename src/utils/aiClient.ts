import type {
  AnswerEvaluation,
  DifficultyLevel,
  DirectionId,
  InterviewQuestion,
  Language,
  ParsedResume,
  PersonaId,
} from '../types/interview';

const RECENT_QUESTIONS_KEY = 'towork_recent_questions';
const MAX_RECENT_QUESTIONS = 20;

export interface AiResumeAnalysis {
  isResume: boolean;
  confidence: number;
  documentType: string;
  rejectionReason: string;
  candidateName: string;
  skills: string[];
  projects: string[];
  experienceSummary: string;
}

export function getRecentQuestions(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function rememberQuestions(questions: InterviewQuestion[]): void {
  try {
    const existing = getRecentQuestions();
    const added = questions.map((q) => q.questionText.trim()).filter(Boolean);
    const merged = Array.from(new Set([...existing, ...added])).slice(-MAX_RECENT_QUESTIONS);
    localStorage.setItem(RECENT_QUESTIONS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors (private browsing / quota)
  }
}

async function postGemini<T>(payload: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return null;
    }

    const json = (await res.json()) as { ok?: boolean; data?: T };
    if (!json.ok || !json.data) {
      return null;
    }
    return json.data;
  } catch {
    return null;
  }
}

export async function analyzeResumeWithAI(
  maskedText: string,
  direction: DirectionId,
  lang: Language
): Promise<AiResumeAnalysis | null> {
  const data = await postGemini<Partial<AiResumeAnalysis>>({
    action: 'analyze_resume',
    maskedText,
    direction,
    lang,
  });

  if (!data || typeof data.isResume !== 'boolean') {
    return null;
  }

  return {
    isResume: data.isResume,
    confidence: typeof data.confidence === 'number' ? data.confidence : 0.8,
    documentType: typeof data.documentType === 'string' ? data.documentType : 'Document',
    rejectionReason: typeof data.rejectionReason === 'string' ? data.rejectionReason : '',
    candidateName:
      typeof data.candidateName === 'string' && data.candidateName.trim()
        ? data.candidateName.trim().slice(0, 60)
        : 'Nomzod',
    skills: Array.isArray(data.skills)
      ? data.skills.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 14)
      : [],
    projects: Array.isArray(data.projects)
      ? data.projects.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).slice(0, 6)
      : [],
    experienceSummary:
      typeof data.experienceSummary === 'string' ? data.experienceSummary.trim() : '',
  };
}

export async function generateQuestionsWithAI(
  profile: ParsedResume,
  direction: DirectionId,
  level: DifficultyLevel,
  persona: PersonaId,
  lang: Language,
  excludeQuestions: string[]
): Promise<InterviewQuestion[] | null> {
  interface RawAiQuestion {
    id?: string;
    index?: number;
    category?: string;
    categoryLabel?: string;
    targetSkill?: string;
    questionText?: string;
    personaNote?: string;
    hint?: string;
    sampleAnswer?: string;
    expectedKeywords?: string[];
    idealAnswer?: string;
  }

  const data = await postGemini<{ questions?: RawAiQuestion[] }>({
    action: 'generate_questions',
    profile: {
      candidateName: profile.candidateName,
      skills: profile.skills,
      projects: profile.projects,
      experienceSummary: profile.experienceSummary,
    },
    direction,
    level,
    persona,
    lang,
    excludeQuestions: excludeQuestions.slice(-15),
    sessionSeed: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  });

  if (!data || !Array.isArray(data.questions) || data.questions.length < 3) {
    return null;
  }

  const normalized: InterviewQuestion[] = data.questions
    .slice(0, 5)
    .map((q, idx): InterviewQuestion | null => {
      const qText = typeof q.questionText === 'string' ? q.questionText.trim() : '';
      if (!qText) return null;

      const labelText =
        typeof q.categoryLabel === 'string' && q.categoryLabel.trim()
          ? q.categoryLabel.trim()
          : `${idx + 1}. AI Deep-Dive`;

      const category: InterviewQuestion['category'] =
        q.category === 'intro' || q.category === 'case' || q.category === 'technical'
          ? q.category
          : idx === 0
            ? 'intro'
            : idx === 4
              ? 'case'
              : 'technical';

      return {
        id: typeof q.id === 'string' && q.id.trim() ? q.id.trim() : `ai-q${idx + 1}`,
        index: idx + 1,
        category,
        categoryLabel: {
          uz: labelText,
          ru: labelText,
          en: labelText,
        },
        targetSkill:
          typeof q.targetSkill === 'string' && q.targetSkill.trim()
            ? q.targetSkill.trim()
            : 'Core Skill',
        questionText: qText,
        personaNote:
          typeof q.personaNote === 'string' && q.personaNote.trim()
            ? q.personaNote.trim()
            : 'Gemini AI',
        hint: typeof q.hint === 'string' ? q.hint.trim() : '',
        sampleAnswer: typeof q.sampleAnswer === 'string' ? q.sampleAnswer.trim() : '',
        expectedKeywords: Array.isArray(q.expectedKeywords)
          ? q.expectedKeywords
              .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
              .map((k) => k.toLowerCase())
          : [],
        idealAnswer: typeof q.idealAnswer === 'string' ? q.idealAnswer.trim() : '',
      };
    })
    .filter((item): item is InterviewQuestion => item !== null);

  return normalized.length >= 3 ? normalized : null;
}

export async function evaluateAnswerWithAI(
  question: InterviewQuestion,
  userAnswer: string,
  resume: ParsedResume,
  persona: PersonaId,
  lang: Language
): Promise<AnswerEvaluation | null> {
  interface RawAiEval {
    score?: number;
    personaReply?: string;
    strengths?: string[];
    mistakes?: string[];
    coachingTip?: string;
    matchedKeywords?: string[];
    missingKeywords?: string[];
  }

  const data = await postGemini<RawAiEval>({
    action: 'evaluate_answer',
    question: {
      questionText: question.questionText,
      targetSkill: question.targetSkill,
      expectedKeywords: question.expectedKeywords,
    },
    userAnswer,
    resumeSummary: `${resume.candidateName} | Skills: ${resume.skills.join(', ')} | Projects: ${resume.projects.slice(0, 3).join('; ')}`,
    persona,
    lang,
  });

  if (!data || typeof data.score !== 'number' || typeof data.personaReply !== 'string') {
    return null;
  }

  const clampedScore = Math.max(1, Math.min(10, Math.round(data.score * 10) / 10));

  return {
    questionId: question.id,
    userAnswer: userAnswer.trim(),
    score: clampedScore,
    personaReply: data.personaReply.trim(),
    strengths: Array.isArray(data.strengths)
      ? data.strengths.filter((s): s is string => typeof s === 'string')
      : [],
    mistakes: Array.isArray(data.mistakes)
      ? data.mistakes.filter((m): m is string => typeof m === 'string')
      : [],
    coachingTip:
      typeof data.coachingTip === 'string' && data.coachingTip.trim()
        ? data.coachingTip.trim()
        : question.hint,
    matchedKeywords: Array.isArray(data.matchedKeywords)
      ? data.matchedKeywords.filter((k): k is string => typeof k === 'string')
      : [],
    missingKeywords: Array.isArray(data.missingKeywords)
      ? data.missingKeywords.filter((k): k is string => typeof k === 'string')
      : [],
  };
}
