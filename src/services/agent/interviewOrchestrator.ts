import type { Language } from '../../types/interview';
import type { Vacancy } from '../../types/platform';
import type {
  AgentConversationTurn,
  AgentInterviewSession,
  AgentMemoryContext,
  AgentResumeSummary,
  CandidateConsentRecord,
  CandidateIntelligenceProfile,
  FinalCompetencyReport,
  InterviewSubReport,
  NextTurnResponsePayload,
  PersonalizedTask,
  PersonalizedTaskSubmission,
  PracticalSubReport,
  RoleplayExchange,
} from '../../types/agent';
import { AGENT_I18N } from '../../data/agentI18n';
import { postAgentAction } from './agentApiClient';
import {
  buildLocalIntelligenceProfile,
  evaluateLocalFullAssessment,
  generateLocalNextTurn,
  generateLocalPersonalizedTasks,
  generateLocalRoleplayReply,
} from './localAgentFallback';

export function detectAnswerLanguage(text: string, fallback: Language): Language {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 5) return fallback;

  const cyrillicChars = (text.match(/[\u0400-\u04ff]/g) ?? []).length;
  const latinChars = (text.match(/[a-zA-Z]/g) ?? []).length;
  if (cyrillicChars >= 8 && cyrillicChars > latinChars) return 'ru';

  const uzMarkers = (
    text.toLowerCase().match(/\b(va|bilan|uchun|men|man|qildim|ishlayman|loyiha|kerak|lekin|chunki|emas|ham|haqida|bo['‘’]ldi|bor|yo['‘’]q)\b/g) ?? []
  ).length;
  const enMarkers = (
    text.toLowerCase().match(/\b(the|and|with|for|have|worked|project|because|using|which|would|should|there|their|from|that)\b/g) ?? []
  ).length;

  if (enMarkers >= 2 && enMarkers > uzMarkers) return 'en';
  if (uzMarkers >= 2 && uzMarkers > enMarkers) return 'uz';
  return fallback;
}

export function createInitialSession(params: {
  companyId: string;
  vacancy: Vacancy;
  candidateName: string;
  candidateEmail: string;
  language: Language;
  consent: CandidateConsentRecord;
  resumeSummary?: AgentResumeSummary;
}): AgentInterviewSession {
  const now = new Date().toISOString();
  const id = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const openingTurn: AgentConversationTurn = {
    id: `${id}-t0`,
    turnIndex: 0,
    stage: 'greeting',
    targetCompetency: params.vacancy.skills[0] ?? params.vacancy.title,
    aiQuestion: AGENT_I18N[params.language].openingGreeting,
    timestamp: now,
  };

  return {
    id,
    companyId: params.companyId,
    vacancyId: params.vacancy.id,
    candidateName: params.candidateName.trim(),
    candidateEmail: params.candidateEmail.trim().toLowerCase(),
    language: params.language,
    phase: 'interview',
    consent: params.consent,
    resumeSummary: params.resumeSummary,
    memory: {
      candidateName: params.candidateName.trim(),
      verifiedSkills: params.resumeSummary?.skills.slice(0, 8) ?? [],
      strongTopics: [],
      topicsNeedingVerification: [],
      mentionedProjects: params.resumeSummary?.projects.slice(0, 4) ?? [],
      selfReportedWeaknesses: [],
      turnsCompleted: 0,
    },
    turns: [openingTurn],
    elapsedInterviewSeconds: 0,
    personalizedTasks: [],
    submissions: [],
    poweredByAi: false,
    createdAt: now,
    updatedAt: now,
    isDemo: false,
  };
}

export function updateAgentMemory(
  memory: AgentMemoryContext,
  turn: AgentConversationTurn
): AgentMemoryContext {
  const skills = Array.from(new Set([...memory.verifiedSkills, ...(turn.detectedSkills ?? [])])).slice(0, 14);
  const strongTopics =
    turn.answerSignal === 'strong'
      ? Array.from(new Set([...memory.strongTopics, turn.targetCompetency])).slice(0, 8)
      : memory.strongTopics;
  const topicsNeedingVerification =
    turn.answerSignal !== 'strong' && turn.topicToVerify
      ? Array.from(new Set([...memory.topicsNeedingVerification, turn.topicToVerify])).slice(0, 8)
      : memory.topicsNeedingVerification;
  const mentionedProjects =
    turn.stage === 'projects' && turn.candidateAnswer
      ? Array.from(new Set([...memory.mentionedProjects, turn.candidateAnswer.slice(0, 90)])).slice(0, 6)
      : memory.mentionedProjects;
  const selfReportedWeaknesses =
    turn.stage === 'strengths_gaps' && turn.candidateAnswer
      ? Array.from(new Set([...memory.selfReportedWeaknesses, turn.candidateAnswer.slice(0, 120)])).slice(0, 4)
      : memory.selfReportedWeaknesses;

  return {
    ...memory,
    verifiedSkills: skills,
    strongTopics,
    topicsNeedingVerification,
    mentionedProjects,
    selfReportedWeaknesses,
    turnsCompleted: memory.turnsCompleted + 1,
  };
}

export async function submitInterviewAnswer(params: {
  session: AgentInterviewSession;
  vacancy: Vacancy;
  answerText: string;
  answerMode: 'voice' | 'text';
  elapsedSeconds: number;
}): Promise<{
  updatedSession: AgentInterviewSession;
  shouldConclude: boolean;
  languageMismatch: Language | null;
  usedLiveAi: boolean;
  rateLimited?: boolean;
}> {
  const { session, vacancy, answerText, answerMode, elapsedSeconds } = params;
  const currentIdx = session.turns.length - 1;
  const currentTurn = session.turns[currentIdx];
  const maxQuestions = vacancy.interviewConfig?.maxQuestions ?? 6;
  const localDetectedLang = detectAnswerLanguage(answerText, session.language);

  const apiRes = await postAgentAction<Partial<NextTurnResponsePayload>>({
    action: 'agent_next_turn',
    lang: session.language,
    vacancy: {
      title: vacancy.title,
      track: vacancy.track,
      level: vacancy.level,
      skills: vacancy.skills,
      description: vacancy.description,
      focusCompetencies: vacancy.interviewConfig?.focusCompetencies ?? vacancy.skills,
    },
    resumeProfile: session.resumeSummary
      ? {
          skills: session.resumeSummary.skills,
          projects: session.resumeSummary.projects,
          experienceSummary: session.resumeSummary.experienceSummary,
        }
      : null,
    stage: currentTurn.stage,
    turnIndex: currentIdx,
    maxQuestions,
    memory: session.memory,
    recentTurns: session.turns.slice(-6).map((t) => ({
      stage: t.stage,
      q: t.aiQuestion,
      a: t.candidateAnswer ?? '',
    })),
    lastAnswer: answerText,
  });

  const usedLiveAi = Boolean(apiRes.ok && apiRes.data?.nextQuestion);
  const payload: NextTurnResponsePayload = usedLiveAi && apiRes.data
    ? {
        acknowledgment: apiRes.data.acknowledgment ?? '',
        nextQuestion: apiRes.data.nextQuestion ?? '',
        nextStage: apiRes.data.nextStage ?? currentTurn.stage,
        targetCompetency: apiRes.data.targetCompetency ?? currentTurn.targetCompetency,
        adaptationReason: apiRes.data.adaptationReason ?? '',
        answerSignal: apiRes.data.answerSignal ?? 'moderate',
        detectedSkills: Array.isArray(apiRes.data.detectedSkills) ? apiRes.data.detectedSkills : [],
        topicToVerify: apiRes.data.topicToVerify ?? currentTurn.targetCompetency,
        evidenceQuote: apiRes.data.evidenceQuote ?? answerText.slice(0, 120),
        detectedLanguage: apiRes.data.detectedLanguage ?? localDetectedLang,
        shouldConclude: Boolean(apiRes.data.shouldConclude) || currentIdx + 1 >= maxQuestions,
      }
    : generateLocalNextTurn({
        vacancy,
        currentStage: currentTurn.stage,
        turnIndex: currentIdx,
        maxQuestions,
        lastAnswer: answerText,
        detectedLanguage: localDetectedLang,
        memory: session.memory,
        lang: session.language,
      });

  const completedTurn: AgentConversationTurn = {
    ...currentTurn,
    candidateAnswer: answerText.trim(),
    answerMode,
    detectedLanguage: payload.detectedLanguage,
    answerSignal: payload.answerSignal,
    detectedSkills: payload.detectedSkills,
    topicToVerify: payload.topicToVerify,
    evidenceQuote: payload.evidenceQuote,
  };

  const nextMemory = updateAgentMemory(session.memory, completedTurn);
  const updatedTurns = [...session.turns.slice(0, -1), completedTurn];

  if (!payload.shouldConclude && payload.nextQuestion.trim()) {
    updatedTurns.push({
      id: `${session.id}-t${currentIdx + 1}`,
      turnIndex: currentIdx + 1,
      stage: payload.nextStage,
      targetCompetency: payload.targetCompetency,
      aiAcknowledgment: payload.acknowledgment,
      aiQuestion: payload.nextQuestion,
      adaptationReason: payload.adaptationReason,
      timestamp: new Date().toISOString(),
    });
  }

  const languageMismatch =
    payload.detectedLanguage && payload.detectedLanguage !== session.language
      ? payload.detectedLanguage
      : null;

  return {
    updatedSession: {
      ...session,
      turns: updatedTurns,
      memory: nextMemory,
      elapsedInterviewSeconds: elapsedSeconds,
      poweredByAi: session.poweredByAi || usedLiveAi,
      updatedAt: new Date().toISOString(),
    },
    shouldConclude: payload.shouldConclude,
    languageMismatch,
    usedLiveAi,
    rateLimited: apiRes.rateLimited,
  };
}

export async function generateSessionProfile(
  session: AgentInterviewSession,
  vacancy: Vacancy
): Promise<CandidateIntelligenceProfile> {
  const apiRes = await postAgentAction<Omit<CandidateIntelligenceProfile, 'generatedByAi'>>({
    action: 'build_intelligence_profile',
    lang: session.language,
    vacancy: {
      title: vacancy.title,
      track: vacancy.track,
      level: vacancy.level,
      skills: vacancy.skills,
      rubric: vacancy.rubric,
    },
    resumeProfile: session.resumeSummary ?? null,
    turns: session.turns.map((t) => ({
      turnRef: t.turnIndex + 1,
      stage: t.stage,
      competency: t.targetCompetency,
      question: t.aiQuestion,
      answer: t.candidateAnswer ?? '',
      signal: t.answerSignal ?? 'moderate',
    })),
  });

  if (apiRes.ok && apiRes.data && apiRes.data.experienceOverview) {
    return {
      ...apiRes.data,
      detectedTechnologies: Array.isArray(apiRes.data.detectedTechnologies)
        ? apiRes.data.detectedTechnologies
        : [],
      practicalExperiences: Array.isArray(apiRes.data.practicalExperiences)
        ? apiRes.data.practicalExperiences
        : [],
      strongCompetencies: Array.isArray(apiRes.data.strongCompetencies)
        ? apiRes.data.strongCompetencies
        : [],
      needsVerificationCompetencies: Array.isArray(apiRes.data.needsVerificationCompetencies)
        ? apiRes.data.needsVerificationCompetencies
        : [],
      growthGoals: Array.isArray(apiRes.data.growthGoals) ? apiRes.data.growthGoals : [],
      keyAnswerHighlights: Array.isArray(apiRes.data.keyAnswerHighlights)
        ? apiRes.data.keyAnswerHighlights
        : [],
      recommendedTestFocus: Array.isArray(apiRes.data.recommendedTestFocus)
        ? apiRes.data.recommendedTestFocus
        : [],
      generatedByAi: true,
    };
  }

  return buildLocalIntelligenceProfile(
    vacancy,
    session.turns,
    session.resumeSummary?.skills ?? [],
    session.resumeSummary?.projects ?? [],
    session.language
  );
}

export async function generateSessionTasks(
  session: AgentInterviewSession,
  vacancy: Vacancy,
  profile: CandidateIntelligenceProfile
): Promise<{ tasks: PersonalizedTask[]; generatedByAi: boolean }> {
  const apiRes = await postAgentAction<{ tasks?: PersonalizedTask[] }>({
    action: 'generate_personalized_test',
    lang: session.language,
    vacancy: {
      title: vacancy.title,
      track: vacancy.track,
      legacyDirection: vacancy.legacyDirection,
      level: vacancy.level,
      skills: vacancy.skills,
      description: vacancy.description,
      rubric: vacancy.rubric,
    },
    intelligenceProfile: profile,
  });

  if (apiRes.ok && Array.isArray(apiRes.data?.tasks) && apiRes.data.tasks.length > 0) {
    return {
      tasks: apiRes.data.tasks.slice(0, 3).map((tk, idx) => ({
        ...tk,
        id: tk.id || `pt-ai-${Date.now()}-${idx}`,
        constraints: Array.isArray(tk.constraints) ? tk.constraints : [],
        rubricCriteria: Array.isArray(tk.rubricCriteria) ? tk.rubricCriteria : [],
        timeLimitMinutes: typeof tk.timeLimitMinutes === 'number' ? tk.timeLimitMinutes : 15,
      })),
      generatedByAi: true,
    };
  }

  return {
    tasks: generateLocalPersonalizedTasks(vacancy, profile, session.language),
    generatedByAi: false,
  };
}

export async function sendRoleplayMessage(params: {
  task: PersonalizedTask;
  history: RoleplayExchange[];
  candidateMessage: string;
  turnNumber: number;
  lang: Language;
}): Promise<{ clientReply: string; isResolved: boolean; usedLiveAi: boolean }> {
  const { task, history, candidateMessage, turnNumber, lang } = params;
  const apiRes = await postAgentAction<{ clientReply?: string; isResolved?: boolean }>({
    action: 'roleplay_reply',
    lang,
    task: {
      title: task.title,
      simulationType: task.simulationType,
      scenario: task.scenario,
      roleplayPersonaPrompt: task.roleplayPersonaPrompt,
    },
    history,
    candidateMessage,
    turnNumber,
  });

  if (apiRes.ok && apiRes.data?.clientReply) {
    return {
      clientReply: apiRes.data.clientReply,
      isResolved: Boolean(apiRes.data.isResolved),
      usedLiveAi: true,
    };
  }

  const local = generateLocalRoleplayReply({
    simulationType: task.simulationType === 'support_roleplay' ? 'support_roleplay' : 'sales_roleplay',
    candidateMessage,
    turnNumber,
    lang,
  });
  return { ...local, usedLiveAi: false };
}

export async function finalizeSessionAssessment(params: {
  session: AgentInterviewSession;
  vacancy: Vacancy;
  submissions: PersonalizedTaskSubmission[];
}): Promise<{
  interviewReport: InterviewSubReport;
  practicalReport: PracticalSubReport;
  finalReport: FinalCompetencyReport;
  usedLiveAi: boolean;
}> {
  const { session, vacancy, submissions } = params;
  const apiRes = await postAgentAction<{
    interviewReport?: InterviewSubReport;
    practicalReport?: PracticalSubReport;
    finalReport?: {
      totalScore?: number;
      interviewScore?: number;
      practicalScore?: number;
      competencies?: { criterionId: string; score: number; interviewEvidence: string; practicalEvidence: string }[];
      strengths?: string[];
      areasToDevelop?: string[];
      evidenceSummary?: string;
      hrRecommendation?: string;
    };
  }>({
    action: 'evaluate_full_assessment',
    lang: session.language,
    vacancy: {
      title: vacancy.title,
      track: vacancy.track,
      level: vacancy.level,
      skills: vacancy.skills,
      rubric: vacancy.rubric,
    },
    turns: session.turns.map((t) => ({
      turnRef: t.turnIndex + 1,
      stage: t.stage,
      competency: t.targetCompetency,
      question: t.aiQuestion,
      answer: t.candidateAnswer ?? '',
    })),
    personalizedTasks: session.personalizedTasks,
    submissions,
  });

  if (
    apiRes.ok &&
    apiRes.data?.interviewReport &&
    apiRes.data?.practicalReport &&
    apiRes.data?.finalReport
  ) {
    const fr = apiRes.data.finalReport;
    const rawComps = Array.isArray(fr.competencies) ? fr.competencies : [];
    const mappedComps = vacancy.rubric.map((crit) => {
      const matched = rawComps.find((rc) => rc.criterionId === crit.id);
      return {
        criterionId: crit.id,
        label: crit.label,
        weight: crit.weight,
        score: matched
          ? Math.max(0, Math.min(crit.weight, Math.round(matched.score)))
          : Math.round(crit.weight * 0.7),
        interviewEvidence: matched?.interviewEvidence ?? '—',
        practicalEvidence: matched?.practicalEvidence ?? '—',
      };
    });

    const total = Math.min(100, mappedComps.reduce((s, c) => s + c.score, 0));

    return {
      interviewReport: { ...apiRes.data.interviewReport, generatedByAi: true },
      practicalReport: { ...apiRes.data.practicalReport, generatedByAi: true },
      finalReport: {
        totalScore: total,
        interviewScore:
          typeof fr.interviewScore === 'number'
            ? Math.round(fr.interviewScore)
            : Math.round(apiRes.data.interviewReport.overallInterviewScore),
        practicalScore:
          typeof fr.practicalScore === 'number'
            ? Math.round(fr.practicalScore)
            : Math.round(apiRes.data.practicalReport.overallPracticalScore),
        competencies: mappedComps,
        strengths: Array.isArray(fr.strengths) ? fr.strengths : [],
        areasToDevelop: Array.isArray(fr.areasToDevelop) ? fr.areasToDevelop : [],
        evidenceSummary: fr.evidenceSummary ?? '',
        hrRecommendation: fr.hrRecommendation ?? '',
        generatedByAi: true,
      },
      usedLiveAi: true,
    };
  }

  const local = evaluateLocalFullAssessment({
    vacancy,
    turns: session.turns,
    tasks: session.personalizedTasks,
    submissions,
    lang: session.language,
  });
  return { ...local, usedLiveAi: false };
}
