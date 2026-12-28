import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Loader2,
  LogOut,
  Printer,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  WifiOff,
} from 'lucide-react';
import type { Language } from '../../types/interview';
import type { PlatformState, Vacancy } from '../../types/platform';
import type {
  AgentInterviewSession,
  AgentPipelinePhase,
  AgentResumeSummary,
  AgentVoiceStatus,
  PersonalizedTaskSubmission,
} from '../../types/agent';
import { AGENT_I18N } from '../../data/agentI18n';
import { TRACK_LABELS } from '../../data/b2bI18n';
import {
  extractTextFromResumeFile,
  maskPII,
  parseResumeToProfile,
  validateResumeContentLocal,
  validateResumeFile,
} from '../../utils/resumeParser';
import {
  deleteCandidateSessionInStore,
  findResumableSession,
  submitCandidateSessionCommentInStore,
  upsertInterviewSessionInStore,
} from '../../utils/platformStore';
import { checkAiBackendHealth } from '../../services/agent/agentApiClient';
import {
  createInitialSession,
  finalizeSessionAssessment,
  generateSessionProfile,
  generateSessionTasks,
  submitInterviewAnswer,
} from '../../services/agent/interviewOrchestrator';
import {
  cleanupVoiceResources,
  speakText,
  startVoiceListening,
  stopSpeaking,
  type ActiveVoiceController,
  type VoiceErrorCode,
} from '../../services/agent/voiceService';
import { PrismMiniIcon } from '../PrismLogo3D';
import { AiVoiceOrb } from './AiVoiceOrb';
import { WorkSimulationArena } from './WorkSimulationArena';

interface CandidateAgentWorkspaceProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  state: PlatformState;
  onStateChange: (next: PlatformState) => void;
  lockedVacancy?: Vacancy | null;
  initialVacancyId?: string;
  initialName?: string;
  initialEmail?: string;
  onSwitchToClassic?: () => void;
  onExit: () => void;
}

const PHASES: AgentPipelinePhase[] = [
  'understand',
  'interview',
  'personalize',
  'assess',
  'analyze',
];
const LANGS: Language[] = ['uz', 'ru', 'en'];

function formatElapsed(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CandidateAgentWorkspace({
  lang,
  onChangeLang,
  state,
  onStateChange,
  lockedVacancy = null,
  initialVacancyId,
  initialName = '',
  initialEmail = '',
  onSwitchToClassic,
  onExit,
}: CandidateAgentWorkspaceProps) {
  const dict = AGENT_I18N[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const voiceControllerRef = useRef<ActiveVoiceController | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const availableVacancies = lockedVacancy
    ? [lockedVacancy]
    : state.vacancies.filter((v) => v.status === 'active');

  const [selectedVacancyId, setSelectedVacancyId] = useState(
    lockedVacancy?.id ?? initialVacancyId ?? availableVacancies[0]?.id ?? state.vacancies[0]?.id ?? ''
  );
  const vacancy =
    state.vacancies.find((v) => v.id === selectedVacancyId) ?? availableVacancies[0] ?? state.vacancies[0];
  const company = state.companies.find((c) => c.id === vacancy?.companyId) ?? state.companies[0];

  // Phase 1: Candidate setup & consent
  const [candidateName, setCandidateName] = useState(initialName);
  const [candidateEmail, setCandidateEmail] = useState(initialEmail);
  const [consentAi, setConsentAi] = useState(false);
  const [consentVoice, setConsentVoice] = useState(false);
  const [consentFairness, setConsentFairness] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Optional resume upload
  const [resumeSummary, setResumeSummary] = useState<AgentResumeSummary | undefined>(undefined);
  const [resumeParsing, setResumeParsing] = useState(false);
  const [resumeWarning, setResumeWarning] = useState<{ title: string; msg: string } | null>(null);

  // Active session & engine status
  const [session, setSession] = useState<AgentInterviewSession | null>(null);
  const [phase, setPhase] = useState<AgentPipelinePhase>('understand');
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Phase 2: Interview Voice & Chat state
  const [voiceStatus, setVoiceStatus] = useState<AgentVoiceStatus>('idle');
  const [waveform, setWaveform] = useState<number[]>(Array(20).fill(0.08));
  const [voiceMode, setVoiceMode] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [interviewReadyToProceed, setInterviewReadyToProceed] = useState(false);
  const [langMismatch, setLangMismatch] = useState<Language | null>(null);
  const [elapsedSecs, setElapsedSecs] = useState(0);

  // Phase 3 & 4 loading flags
  const [isBuildingProfile, setIsBuildingProfile] = useState(false);
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Phase 5: Report tabs, appeal & deletion
  const [reportTab, setReportTab] = useState<'interview' | 'practical' | 'final'>('final');
  const [appealDraft, setAppealDraft] = useState('');
  const [appealSaved, setAppealSaved] = useState(false);
  const [deletedBanner, setDeletedBanner] = useState(false);

  const resumable =
    !session && vacancy && candidateEmail.trim()
      ? findResumableSession(state, vacancy.id, candidateEmail)
      : null;

  // Health & online listeners
  useEffect(() => {
    void checkAiBackendHealth().then((res) => setAiAvailable(res.aiAvailable));
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      cleanupVoiceResources();
      stopSpeaking();
    };
  }, []);

  // Interview timer
  useEffect(() => {
    if (phase !== 'interview' || isPaused || interviewReadyToProceed) return;
    const t = window.setInterval(() => setElapsedSecs((prev) => prev + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase, isPaused, interviewReadyToProceed]);

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.turns.length]);

  // Stop mic/TTS whenever leaving interview phase
  useEffect(() => {
    if (phase !== 'interview') {
      voiceControllerRef.current?.stop(false);
      voiceControllerRef.current = null;
      cleanupVoiceResources();
      stopSpeaking();
      setVoiceStatus('idle');
    }
  }, [phase]);

  const speakPromptIfEnabled = (text: string, targetLang: Language) => {
    if (!ttsEnabled || !voiceMode || !text.trim()) return;
    speakText(text, targetLang, {
      onStart: () => setVoiceStatus('ai_speaking'),
      onEnd: () => setVoiceStatus((prev) => (prev === 'ai_speaking' ? 'idle' : prev)),
    });
  };

  const handleResumeUpload = async (file: File) => {
    setResumeWarning(null);
    const validation = validateResumeFile(file);
    if (!validation.valid || !validation.kind) {
      setResumeWarning({
        title: lang === 'ru' ? 'Неподходящий файл' : lang === 'en' ? 'Invalid file' : 'Noto‘g‘ri fayl formati',
        msg:
          validation.reason === 'size'
            ? 'Max file size is 5 MB.'
            : 'Please upload a .pdf or .docx resume.',
      });
      return;
    }

    setResumeParsing(true);
    try {
      const rawText = await extractTextFromResumeFile(file, validation.kind);
      if (!rawText || rawText.trim().length < 20) {
        setResumeWarning({
          title: 'PDF/DOCX',
          msg:
            lang === 'ru'
              ? 'Текст не извлечён (возможно скан). Вы можете продолжить без резюме.'
              : lang === 'en'
                ? 'Could not extract text (possibly scanned). You can proceed without a resume.'
                : 'Fayldan matn ajratilmadi (skaner bo‘lishi mumkin). Rezyumesiz davom etishingiz mumkin.',
        });
        return;
      }

      const localCheck = validateResumeContentLocal(rawText, lang);
      if (!localCheck.isResume) {
        setResumeWarning({
          title:
            lang === 'ru'
              ? 'Внимание! Файл не похож на резюме'
              : lang === 'en'
                ? 'Warning! File is not a resume'
                : 'Diqqat! Yuklangan fayl rezyume emas',
          msg: localCheck.reason ?? localCheck.documentType,
        });
        return;
      }

      const parsed = parseResumeToProfile(rawText, vacancy?.legacyDirection ?? 'backend', {
        fileName: file.name,
        fileSizeBytes: file.size,
        source: validation.kind,
      });
      const { stats } = maskPII(rawText);
      const summary: AgentResumeSummary = {
        fileName: parsed.fileName,
        candidateName: parsed.candidateName,
        skills: parsed.skills,
        projects: parsed.projects,
        experienceSummary: parsed.experienceSummary,
        maskedTextPreview: parsed.maskedText.slice(0, 500),
        piiMaskedCount: stats.phones + stats.emails + stats.addresses,
      };
      setResumeSummary(summary);
      if (!candidateName.trim() && parsed.candidateName && parsed.candidateName !== 'Nomzod') {
        setCandidateName(parsed.candidateName);
      }
    } catch (err) {
      console.warn('[ToWork Agent Resume]', err);
    } finally {
      setResumeParsing(false);
    }
  };

  const handleStartFresh = () => {
    setSetupError(null);
    if (!vacancy) return;
    if (candidateName.trim().length < 2 || !candidateEmail.includes('@')) {
      setSetupError(dict.understand.validationNameEmail);
      return;
    }
    if (!consentAi || !consentVoice || !consentFairness) {
      setSetupError(dict.understand.validationConsent);
      return;
    }

    const fresh = createInitialSession({
      companyId: vacancy.companyId,
      vacancy,
      candidateName,
      candidateEmail,
      language: lang,
      consent: {
        aiAssessmentAccepted: consentAi,
        voiceProcessingAccepted: consentVoice,
        fairnessNoticeRead: consentFairness,
        consentedAt: new Date().toISOString(),
        dataRetentionDays: 90,
      },
      resumeSummary,
    });

    setSession(fresh);
    setElapsedSecs(0);
    setInterviewReadyToProceed(false);
    setDeletedBanner(false);
    setPhase('interview');
    onStateChange(upsertInterviewSessionInStore(state, fresh));
    speakPromptIfEnabled(fresh.turns[0].aiQuestion, lang);
  };

  const handleContinueResumable = (saved: AgentInterviewSession) => {
    setSession(saved);
    setElapsedSecs(saved.elapsedInterviewSeconds);
    onChangeLang(saved.language);
    setPhase(saved.phase === 'understand' ? 'interview' : saved.phase);
    const allAnswered =
      saved.turns.length >= (vacancy?.interviewConfig?.maxQuestions ?? 6) &&
      Boolean(saved.turns[saved.turns.length - 1]?.candidateAnswer);
    setInterviewReadyToProceed(allAnswered);
  };

  const handleSendAnswer = async (textOverride?: string, mode: 'voice' | 'text' = 'text') => {
    if (!session || !vacancy || isPaused || voiceStatus === 'analyzing') return;
    const answer = (textOverride ?? draftAnswer).trim();
    if (answer.split(/\s+/).filter(Boolean).length < 2) return;

    voiceControllerRef.current?.stop(false);
    voiceControllerRef.current = null;
    stopSpeaking();
    setDraftAnswer('');
    setVoiceError(null);
    setVoiceStatus('analyzing');

    const res = await submitInterviewAnswer({
      session,
      vacancy,
      answerText: answer,
      answerMode: mode,
      elapsedSeconds: elapsedSecs,
    });

    setSession(res.updatedSession);
    onStateChange(upsertInterviewSessionInStore(state, res.updatedSession));

    if (res.languageMismatch) {
      setLangMismatch(res.languageMismatch);
    }

    if (res.shouldConclude) {
      setInterviewReadyToProceed(true);
      setVoiceStatus('idle');
    } else {
      setVoiceStatus('idle');
      const latestTurn = res.updatedSession.turns[res.updatedSession.turns.length - 1];
      const spoken = `${latestTurn.aiAcknowledgment ? `${latestTurn.aiAcknowledgment} ` : ''}${latestTurn.aiQuestion}`;
      speakPromptIfEnabled(spoken, res.updatedSession.language);
    }
  };

  const handleToggleMic = async () => {
    if (voiceStatus === 'listening' && voiceControllerRef.current) {
      const captured = draftAnswer.trim();
      voiceControllerRef.current.stop(true);
      voiceControllerRef.current = null;
      if (captured.split(/\s+/).filter(Boolean).length >= 2) {
        await handleSendAnswer(captured, 'voice');
      } else {
        setVoiceStatus('idle');
      }
      return;
    }

    stopSpeaking();
    setVoiceError(null);
    setVoiceMode(true);
    setVoiceStatus('listening');

    const ctrl = await startVoiceListening({
      lang: session?.language ?? lang,
      onTranscript: (text) => setDraftAnswer(text),
      onWaveform: (bars) => setWaveform(bars),
      onSilenceSubmit: (finalText) => {
        voiceControllerRef.current = null;
        void handleSendAnswer(finalText, 'voice');
      },
      onError: (code: VoiceErrorCode) => {
        if (code === 'permission_denied') setVoiceError(dict.interview.micDeniedError);
        else if (code === 'unsupported') setVoiceError(dict.interview.sttUnsupportedError);
        else if (code === 'network') setVoiceError(dict.interview.sttNetworkError);
        setVoiceStatus('idle');
      },
      onEnd: () => {
        setVoiceStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
    voiceControllerRef.current = ctrl;
  };

  const handleTogglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      setVoiceStatus('idle');
    } else {
      voiceControllerRef.current?.stop(false);
      voiceControllerRef.current = null;
      stopSpeaking();
      setIsPaused(true);
      setVoiceStatus('paused');
    }
  };

  const handleBuildProfile = async () => {
    if (!session || !vacancy) return;
    setPhase('personalize');
    setIsBuildingProfile(true);
    try {
      const profile = await generateSessionProfile(session, vacancy);
      const updated: AgentInterviewSession = {
        ...session,
        phase: 'personalize',
        intelligenceProfile: profile,
        poweredByAi: session.poweredByAi || profile.generatedByAi,
        updatedAt: new Date().toISOString(),
      };
      setSession(updated);
      onStateChange(upsertInterviewSessionInStore(state, updated));
    } finally {
      setIsBuildingProfile(false);
    }
  };

  const handleGenerateAndStartTest = async () => {
    if (!session || !vacancy || !session.intelligenceProfile) return;
    setIsGeneratingTasks(true);
    try {
      const { tasks, generatedByAi } = await generateSessionTasks(
        session,
        vacancy,
        session.intelligenceProfile
      );
      const updated: AgentInterviewSession = {
        ...session,
        phase: 'assess',
        personalizedTasks: tasks,
        poweredByAi: session.poweredByAi || generatedByAi,
        updatedAt: new Date().toISOString(),
      };
      setSession(updated);
      setPhase('assess');
      onStateChange(upsertInterviewSessionInStore(state, updated));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsGeneratingTasks(false);
    }
  };

  const handleCompleteSimulations = async (submissions: PersonalizedTaskSubmission[]) => {
    if (!session || !vacancy) return;
    setIsSubmittingReport(true);
    try {
      const result = await finalizeSessionAssessment({ session, vacancy, submissions });
      const completedSession: AgentInterviewSession = {
        ...session,
        phase: 'analyze',
        submissions,
        interviewReport: result.interviewReport,
        practicalReport: result.practicalReport,
        finalReport: result.finalReport,
        poweredByAi: session.poweredByAi || result.usedLiveAi,
        updatedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };
      setSession(completedSession);
      setPhase('analyze');
      onStateChange(upsertInterviewSessionInStore(state, completedSession));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleSubmitAppeal = () => {
    if (!session || !appealDraft.trim()) return;
    onStateChange(submitCandidateSessionCommentInStore(state, session.id, appealDraft));
    setSession({ ...session, candidateComment: appealDraft.trim() });
    setAppealSaved(true);
  };

  const handleDeleteMyData = () => {
    if (!session) return;
    if (!window.confirm(dict.analyze.deleteConfirmText)) return;
    onStateChange(deleteCandidateSessionInStore(state, session.id));
    setSession(null);
    setDeletedBanner(true);
    setPhase('understand');
  };

  const currentTurn = session?.turns[session.turns.length - 1];
  const maxQuestions = vacancy?.interviewConfig?.maxQuestions ?? 6;
  const answeredCount = session?.turns.filter((t) => Boolean(t.candidateAnswer)).length ?? 0;

  return (
    <div
      className="min-h-screen bg-[#050B1C] text-[#F5F7FF]"
      style={{
        backgroundImage: 'linear-gradient(180deg, #040919 0%, #07112B 52%, #050B1C 100%)',
      }}
    >
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#040919]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="-my-1.5 -ml-1 scale-75">
              <PrismMiniIcon />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <span>
                  ToWork<span className="text-[#35D5E8]">.uz</span>
                </span>
                <span className="hidden rounded-full border border-[#8768FF]/35 bg-[#8768FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#c4b5fd] sm:inline">
                  AI Agent
                </span>
              </div>
              <div className="text-[10px] text-[#9BAAC5]">
                {vacancy ? `${vacancy.title} • ${company?.name ?? 'ToWork'}` : dict.header.virtualNotice}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Engine Honesty Pill */}
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold lg:inline-flex ${
                aiAvailable
                  ? 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300'
                  : 'border-amber-400/30 bg-amber-500/12 text-amber-200'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${aiAvailable ? 'bg-emerald-400' : 'bg-amber-300'}`} />
              {aiAvailable === null
                ? dict.engineBadge.checking
                : aiAvailable
                  ? dict.engineBadge.liveAi
                  : dict.engineBadge.localFallback}
            </span>

            {/* Language Switcher */}
            <div className="flex items-center rounded-full border border-white/15 bg-[#0B1530] p-0.5">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onChangeLang(code);
                    if (session) {
                      setSession({ ...session, language: code });
                    }
                  }}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                    lang === code ? 'bg-[#3185FF]/25 text-[#35D5E8]' : 'text-[#9BAAC5]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {onSwitchToClassic && !lockedVacancy && (
              <button
                type="button"
                onClick={onSwitchToClassic}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#9BAAC5] hover:text-white"
              >
                {dict.header.switchToClassic}
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#9BAAC5] hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{dict.header.exit}</span>
            </button>
          </div>
        </div>

        {/* 5-Phase Stepper */}
        <div className="border-t border-white/[0.06] bg-[#050B1C]/70 px-4 py-2">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 overflow-x-auto">
            {PHASES.map((p, idx) => {
              const activeIdx = PHASES.indexOf(phase);
              const isActive = p === phase;
              const isDone = idx < activeIdx;
              return (
                <div key={p} className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                      isActive
                        ? 'border-[#35D5E8]/50 bg-gradient-to-r from-[#3185FF]/30 to-[#35D5E8]/20 text-white'
                        : isDone
                          ? 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300'
                          : 'border-white/10 bg-white/[0.03] text-[#9BAAC5]/70'
                    }`}
                  >
                    {dict.phases[p].label}
                  </span>
                  {idx < PHASES.length - 1 && (
                    <span className="h-px w-4 bg-white/15" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        {isOffline && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-200">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{dict.header.offlineWarning}</span>
          </div>
        )}

        {deletedBanner && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/12 px-4 py-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{dict.analyze.deletedSuccess}</span>
          </div>
        )}

        {/* PHASE 1: UNDERSTAND */}
        {phase === 'understand' && vacancy && (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3 py-1 text-[11px] font-semibold text-[#35D5E8]">
                <Sparkles className="h-3.5 w-3.5" />
                UNDERSTAND → INTERVIEW → PERSONALIZE → ASSESS → ANALYZE
              </span>
              <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">{dict.understand.title}</h1>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[#9BAAC5]">{dict.understand.subtitle}</p>
            </div>

            {resumable && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#35D5E8]/40 bg-[#3185FF]/15 p-4">
                <div>
                  <div className="text-sm font-bold text-[#F5F7FF]">{dict.understand.resumeFoundTitle}</div>
                  <div className="text-xs text-[#9BAAC5]">{dict.understand.resumeFoundDesc}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleContinueResumable(resumable)}
                    className="rounded-full bg-[#35D5E8] px-4 py-2 text-xs font-bold text-[#050B1C]"
                  >
                    {dict.understand.resumeContinueBtn}
                  </button>
                </div>
              </div>
            )}

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-4 rounded-3xl border border-white/12 bg-[#0B1530]/80 p-6 lg:col-span-7">
                {!lockedVacancy && (
                  <label className="block space-y-1.5 text-xs">
                    <span className="font-bold text-[#F5F7FF]">{dict.understand.selectVacancy}</span>
                    <select
                      value={selectedVacancyId}
                      onChange={(e) => setSelectedVacancyId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white"
                    >
                      {availableVacancies.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.title} ({TRACK_LABELS[v.track][lang]} • {v.level})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs">
                    <span className="font-bold text-[#F5F7FF]">{dict.understand.fullNameLabel}</span>
                    <input
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder={dict.understand.fullNamePlaceholder}
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white outline-none focus:border-[#35D5E8]"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="font-bold text-[#F5F7FF]">{dict.understand.emailLabel}</span>
                    <input
                      type="email"
                      value={candidateEmail}
                      onChange={(e) => setCandidateEmail(e.target.value)}
                      placeholder={dict.understand.emailPlaceholder}
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#050B1C] px-3 text-xs text-white outline-none focus:border-[#35D5E8]"
                    />
                  </label>
                </div>

                {/* Optional Resume Upload */}
                <div className="rounded-2xl border border-dashed border-white/20 bg-[#050B1C]/65 p-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleResumeUpload(f);
                      e.target.value = '';
                    }}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5F7FF]">
                        <UploadCloud className="h-4 w-4 text-[#35D5E8]" />
                        <span>{dict.understand.resumeOptionalTitle}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#9BAAC5]">{dict.understand.resumeOptionalHint}</p>
                    </div>
                    <button
                      type="button"
                      disabled={resumeParsing}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3 py-2 text-[11px] font-semibold text-[#35D5E8]"
                    >
                      {resumeParsing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                      <span>PDF / DOCX</span>
                    </button>
                  </div>
                  {resumeSummary && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[11px] text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {dict.understand.resumeParsedBadge}: {resumeSummary.fileName} ({resumeSummary.skills.slice(0, 4).join(', ')})
                      </span>
                    </div>
                  )}
                  {resumeWarning && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2 text-[11px] text-amber-100">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <div>
                        <strong className="font-bold text-amber-200">{resumeWarning.title}</strong>
                        <p>{resumeWarning.msg}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Consent Checkboxes */}
                <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#050B1C]/75 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#35D5E8]">
                    <ShieldCheck className="h-4 w-4" />
                    <span>{dict.understand.consentTitle}</span>
                  </div>
                  <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-[#F5F7FF]/85">
                    <input type="checkbox" checked={consentAi} onChange={(e) => setConsentAi(e.target.checked)} className="mt-0.5 accent-[#35D5E8]" />
                    <span>{dict.understand.consentAi}</span>
                  </label>
                  <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-[#F5F7FF]/85">
                    <input type="checkbox" checked={consentVoice} onChange={(e) => setConsentVoice(e.target.checked)} className="mt-0.5 accent-[#35D5E8]" />
                    <span>{dict.understand.consentVoice}</span>
                  </label>
                  <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-[#F5F7FF]/85">
                    <input type="checkbox" checked={consentFairness} onChange={(e) => setConsentFairness(e.target.checked)} className="mt-0.5 accent-[#35D5E8]" />
                    <span>{dict.understand.consentFairness}</span>
                  </label>
                  <p className="text-[10px] text-[#9BAAC5]">{dict.understand.retentionNote}</p>
                </div>

                {setupError && (
                  <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {setupError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStartFresh}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] px-6 py-3.5 text-sm font-bold text-[#050B1C] shadow-[0_12px_32px_rgba(49,133,255,0.38)] hover:brightness-110"
                >
                  <span>{dict.understand.startBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Right: Vacancy Rubric & Fairness Summary */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-3xl border border-white/12 bg-[#0B1530]/80 p-5">
                  <div className="text-xs font-bold text-[#35D5E8]">{TRACK_LABELS[vacancy.track][lang]}</div>
                  <h2 className="mt-1 text-lg font-extrabold">{vacancy.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#9BAAC5]">{vacancy.description}</p>

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#050B1C] px-2.5 py-1">
                      <Clock className="h-3 w-3 text-[#35D5E8]" />
                      {dict.understand.interviewMetaDuration}: ~{vacancy.interviewConfig?.durationMinutes ?? 8} min
                    </span>
                    <span className="rounded-full border border-white/12 bg-[#050B1C] px-2.5 py-1">
                      {dict.understand.interviewMetaQuestions}: {maxQuestions}
                    </span>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#9BAAC5]">
                      {dict.understand.rubricPreviewTitle}
                    </h3>
                    <div className="mt-3 space-y-2">
                      {vacancy.rubric.map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-xs">
                          <span className="text-[#F5F7FF]/85">{r.label[lang]}</span>
                          <span className="font-mono font-bold text-[#35D5E8]">{r.weight} pt</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-xs leading-relaxed text-emerald-100/90">
                  <ShieldCheck className="mb-1.5 h-4 w-4 text-emerald-300" />
                  {dict.understand.fairnessPledge}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: INTERVIEW */}
        {phase === 'interview' && session && currentTurn && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {/* Language mismatch prompt */}
              {langMismatch && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35D5E8]/40 bg-[#3185FF]/15 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-[#35D5E8]" />
                    <span>
                      {dict.interview.languageMismatchTitle}: <strong className="uppercase">{langMismatch}</strong>
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeLang(langMismatch);
                        setSession({ ...session, language: langMismatch });
                        setLangMismatch(null);
                      }}
                      className="rounded-full bg-[#35D5E8] px-3 py-1 text-[11px] font-bold text-[#050B1C]"
                    >
                      {dict.interview.languageSwitchBtn} {langMismatch.toUpperCase()}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLangMismatch(null)}
                      className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-[#9BAAC5]"
                    >
                      {dict.interview.languageKeepBtn}
                    </button>
                  </div>
                </div>
              )}

              <AiVoiceOrb
                status={voiceStatus}
                waveform={waveform}
                dict={dict}
                stage={currentTurn.stage}
                aiAcknowledgment={currentTurn.aiAcknowledgment}
                aiQuestion={currentTurn.aiQuestion}
                adaptationReason={currentTurn.adaptationReason}
                voiceMode={voiceMode}
                ttsEnabled={ttsEnabled}
                isPaused={isPaused}
                isDisabled={interviewReadyToProceed || voiceStatus === 'analyzing'}
                onToggleMic={() => void handleToggleMic()}
                onToggleVoiceMode={() => setVoiceMode((v) => !v)}
                onToggleTts={() => {
                  if (ttsEnabled) stopSpeaking();
                  setTtsEnabled((v) => !v);
                }}
                onTogglePause={handleTogglePause}
              />

              {voiceError && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{voiceError}</span>
                </div>
              )}

              {interviewReadyToProceed ? (
                <div className="rounded-3xl border border-emerald-400/35 bg-emerald-400/12 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
                  <h3 className="mt-3 text-lg font-extrabold text-white">
                    {dict.interview.readyNextPhaseTitle}
                  </h3>
                  <p className="mx-auto mt-1 max-w-lg text-xs text-emerald-100/85">
                    {dict.interview.readyNextPhaseDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleBuildProfile()}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-7 py-3 text-xs font-bold text-[#050B1C]"
                  >
                    <span>{dict.interview.buildProfileBtn}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/12 bg-[#0B1530]/80 p-4">
                  <textarea
                    rows={3}
                    value={draftAnswer}
                    disabled={isPaused}
                    onChange={(e) => setDraftAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        void handleSendAnswer(undefined, 'text');
                      }
                    }}
                    placeholder={dict.interview.placeholder}
                    className="w-full resize-none rounded-xl border border-white/15 bg-[#050B1C] p-3 text-xs leading-relaxed text-white placeholder:text-[#9BAAC5]/50 outline-none focus:border-[#35D5E8]"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-[11px] text-[#9BAAC5]">
                      <span className="font-mono">{formatElapsed(elapsedSecs)}</span>
                      <span>
                        {dict.interview.progressLabel}: {answeredCount} / {maxQuestions}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {answeredCount >= 2 && (
                        <button
                          type="button"
                          onClick={() => void handleBuildProfile()}
                          className="rounded-full border border-white/15 px-3.5 py-2 text-[11px] font-semibold text-[#9BAAC5] hover:text-white"
                        >
                          {dict.interview.finishEarlyBtn}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={
                          isPaused ||
                          voiceStatus === 'analyzing' ||
                          draftAnswer.trim().split(/\s+/).filter(Boolean).length < 2
                        }
                        onClick={() => void handleSendAnswer(undefined, 'text')}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-5 py-2 text-xs font-bold text-[#050B1C] disabled:opacity-40"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{dict.interview.sendBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar: Live AI Memory & Transcript */}
            <aside className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-[#0B1530]/80 p-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2.5 text-xs font-bold text-[#35D5E8]">
                  <Brain className="h-4 w-4" />
                  <span>{dict.interview.memoryTitle}</span>
                </div>
                {session.memory.verifiedSkills.length === 0 &&
                session.memory.topicsNeedingVerification.length === 0 ? (
                  <p className="mt-3 text-xs text-[#9BAAC5]">{dict.interview.memoryEmpty}</p>
                ) : (
                  <div className="mt-3 space-y-3 text-xs">
                    {session.memory.verifiedSkills.length > 0 && (
                      <div>
                        <div className="text-[10px] font-bold uppercase text-[#9BAAC5]">
                          {dict.interview.memorySkills}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {session.memory.verifiedSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-md border border-[#35D5E8]/30 bg-[#3185FF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#35D5E8]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {session.memory.topicsNeedingVerification.length > 0 && (
                      <div>
                        <div className="text-[10px] font-bold uppercase text-[#9BAAC5]">
                          {dict.interview.memoryVerify}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {session.memory.topicsNeedingVerification.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-md border border-amber-400/30 bg-amber-500/12 px-2 py-0.5 text-[11px] text-amber-200"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/12 bg-[#0B1530]/80 p-4">
                <h3 className="border-b border-white/10 pb-2.5 text-xs font-bold text-[#F5F7FF]">
                  {dict.interview.transcriptTitle}
                </h3>
                <div className="mt-3 max-h-[360px] space-y-3 overflow-y-auto pr-1 text-xs">
                  {session.turns.map((turn) => (
                    <div key={turn.id} className="space-y-1.5">
                      <div className="rounded-xl border border-white/[0.08] bg-[#050B1C]/80 p-2.5 text-[#F5F7FF]/90">
                        <span className="mr-1.5 font-mono text-[10px] text-[#8768FF]">
                          AI #{turn.turnIndex + 1}
                        </span>
                        {turn.aiQuestion}
                      </div>
                      {turn.candidateAnswer && (
                        <div className="ml-4 rounded-xl border border-[#3185FF]/30 bg-[#3185FF]/15 p-2.5 text-sky-100">
                          <span className="mr-1.5 font-mono text-[10px] text-[#35D5E8]">
                            {turn.answerMode === 'voice' ? '🎤' : '⌨️'}
                          </span>
                          {turn.candidateAnswer}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={transcriptEndRef} />
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* PHASE 3: PERSONALIZE (CANDIDATE INTELLIGENCE PROFILE) */}
        {phase === 'personalize' && session && (
          <div className="mx-auto max-w-5xl space-y-6">
            {isBuildingProfile || isGeneratingTasks ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-white/15 bg-[#0B1530]/80 p-8 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-[#35D5E8]" />
                <h2 className="mt-5 text-xl font-bold">
                  {isGeneratingTasks ? dict.personalize.generatingTestTitle : dict.personalize.buildingTitle}
                </h2>
                <p className="mt-2 max-w-md text-sm text-[#9BAAC5]">
                  {isGeneratingTasks ? dict.personalize.generatingTestDesc : dict.personalize.buildingDesc}
                </p>
              </div>
            ) : session.intelligenceProfile ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-extrabold">{dict.personalize.title}</h1>
                    <p className="mt-1 text-xs text-[#9BAAC5]">{dict.personalize.subtitle}</p>
                  </div>
                  <span className="rounded-full border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3.5 py-1 text-xs font-bold uppercase text-[#35D5E8]">
                    {dict.personalize.levelLabel}: {session.intelligenceProfile.estimatedLevel}
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5 md:col-span-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#35D5E8]">
                      {dict.personalize.experienceTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#F5F7FF]/90">
                      {session.intelligenceProfile.experienceOverview}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {session.intelligenceProfile.detectedTechnologies.map((tech) => (
                        <span key={tech} className="rounded-lg border border-[#35D5E8]/30 bg-[#3185FF]/15 px-2.5 py-1 text-xs font-semibold text-[#35D5E8]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      {dict.personalize.strongTitle}
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {session.intelligenceProfile.strongCompetencies.map((sc, i) => (
                        <div key={i} className="rounded-xl border border-emerald-400/20 bg-[#050B1C]/65 p-3 text-xs">
                          <div className="flex items-center justify-between gap-2 font-bold text-emerald-200">
                            <span>{sc.competency}</span>
                            <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[10px]">
                              {dict.personalize.turnRefPrefix}{sc.turnRef}
                            </span>
                          </div>
                          <p className="mt-1 text-[#F5F7FF]/80">{sc.evidence}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      {dict.personalize.verifyTitle}
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {session.intelligenceProfile.needsVerificationCompetencies.map((nv, i) => (
                        <div key={i} className="rounded-xl border border-amber-400/20 bg-[#050B1C]/65 p-3 text-xs">
                          <div className="flex items-center justify-between gap-2 font-bold text-amber-200">
                            <span>{nv.competency}</span>
                            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px]">
                              {dict.personalize.turnRefPrefix}{nv.turnRef}
                            </span>
                          </div>
                          <p className="mt-1 text-[#F5F7FF]/80">{nv.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8768FF]/35 bg-[#8768FF]/12 p-5">
                  <div className="text-xs text-[#e0d7ff]">
                    <strong className="font-bold text-white">{dict.personalize.testFocusLabel}:</strong>{' '}
                    {session.intelligenceProfile.recommendedTestFocus.join(' • ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleGenerateAndStartTest()}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] via-[#35D5E8] to-[#8768FF] px-6 py-3 text-xs font-bold text-[#050B1C] hover:brightness-110"
                  >
                    <span>{dict.personalize.generateTestBtn}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* PHASE 4: ASSESS (PERSONALIZED REAL WORK SIMULATION) */}
        {phase === 'assess' && session && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold">{dict.assess.title}</h1>
              <p className="mt-1 text-xs text-[#9BAAC5]">{dict.assess.subtitle}</p>
            </div>
            <WorkSimulationArena
              tasks={session.personalizedTasks}
              lang={session.language}
              dict={dict}
              isSubmittingReport={isSubmittingReport}
              onCompleteAll={(subs) => void handleCompleteSimulations(subs)}
            />
          </div>
        )}

        {/* PHASE 5: ANALYZE (3-PART REPORT) */}
        {phase === 'analyze' && session && session.finalReport && session.interviewReport && session.practicalReport && (
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">{dict.analyze.title}</h1>
                <p className="mt-1 text-xs text-[#9BAAC5]">{dict.analyze.subtitle}</p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B1530] px-4 py-2 text-xs font-semibold text-white hover:border-[#35D5E8]"
                >
                  <Printer className="h-3.5 w-3.5 text-[#35D5E8]" />
                  <span>{dict.analyze.printPdfBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeleteMyData}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{dict.analyze.deleteDataBtn}</span>
                </button>
              </div>
            </div>

            {/* Score Comparison Hero */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#35D5E8]/35 bg-[#0B1530]/85 p-5">
                <div className="text-xs text-[#9BAAC5]">{dict.analyze.totalScoreLabel}</div>
                <div className="mt-1 font-mono text-4xl font-extrabold text-[#35D5E8]">
                  {session.finalReport.totalScore} <span className="text-lg text-[#9BAAC5]">/ 100</span>
                </div>
              </div>
              <div className="rounded-2xl border border-[#8768FF]/35 bg-[#0B1530]/85 p-5">
                <div className="text-xs text-[#9BAAC5]">{dict.analyze.interviewScoreLabel}</div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-[#c4b5fd]">
                  {session.finalReport.interviewScore} <span className="text-base text-[#9BAAC5]">/ 100</span>
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-400/35 bg-[#0B1530]/85 p-5">
                <div className="text-xs text-[#9BAAC5]">{dict.analyze.practicalScoreLabel}</div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-emerald-300">
                  {session.finalReport.practicalScore} <span className="text-base text-[#9BAAC5]">/ 100</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#050B1C]/75 px-4 py-2.5 text-[11px] text-[#9BAAC5]">
              {dict.analyze.separateNote}
            </div>

            {/* 3-Tab Switcher */}
            <div className="no-print flex flex-wrap gap-2">
              {(['final', 'interview', 'practical'] as const).map((tKey) => (
                <button
                  key={tKey}
                  type="button"
                  onClick={() => setReportTab(tKey)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    reportTab === tKey
                      ? 'bg-gradient-to-r from-[#3185FF] to-[#35D5E8] text-[#050B1C]'
                      : 'border border-white/15 bg-[#0B1530] text-[#9BAAC5]'
                  }`}
                >
                  {dict.analyze.tabs[tKey]}
                </button>
              ))}
            </div>

            {/* C. FINAL COMPETENCY REPORT */}
            {reportTab === 'final' && (
              <div className="space-y-4">
                <div className="space-y-3 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5">
                  {session.finalReport.competencies.map((c) => (
                    <div key={c.criterionId} className="rounded-xl border border-white/10 bg-[#050B1C]/75 p-4 text-xs">
                      <div className="flex justify-between font-bold">
                        <span>{c.label[lang]}</span>
                        <span className="font-mono text-[#35D5E8]">{c.score} / {c.weight}</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8]"
                          style={{ width: `${Math.round((c.score / Math.max(1, c.weight)) * 100)}%` }}
                        />
                      </div>
                      <div className="mt-2 grid gap-2 text-[11px] text-[#9BAAC5] sm:grid-cols-2">
                        <p><strong className="text-[#c4b5fd]">{dict.analyze.interviewEvidence}</strong> {c.interviewEvidence}</p>
                        <p><strong className="text-emerald-300">{dict.analyze.practicalEvidence}</strong> {c.practicalEvidence}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-5 text-xs">
                    <h3 className="font-bold text-emerald-300">{dict.analyze.strengthsTitle}</h3>
                    <ul className="mt-2 space-y-1 text-emerald-100/90">
                      {session.finalReport.strengths.map((s, i) => <li key={i}>• {s}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 text-xs">
                    <h3 className="font-bold text-amber-300">{dict.analyze.developTitle}</h3>
                    <ul className="mt-2 space-y-1 text-amber-100/90">
                      {session.finalReport.areasToDevelop.map((s, i) => <li key={i}>• {s}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#35D5E8]/30 bg-[#0B1530]/85 p-5 text-xs">
                  <div className="font-bold text-[#35D5E8]">{dict.analyze.hrRecTitle}</div>
                  <p className="mt-1.5 text-sm text-[#F5F7FF]">{session.finalReport.hrRecommendation}</p>
                  <p className="mt-2 text-[11px] text-[#9BAAC5]">{dict.analyze.humanDecisionNotice}</p>
                </div>
              </div>
            )}

            {/* A. INTERVIEW REPORT */}
            {reportTab === 'interview' && (
              <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5 text-xs">
                <p className="text-sm text-[#F5F7FF]/90">{session.interviewReport.summary}</p>
                <div className="space-y-2.5">
                  {session.interviewReport.qaBreakdown.map((qa) => (
                    <div key={qa.turnRef} className="rounded-xl border border-white/10 bg-[#050B1C]/75 p-3">
                      <div className="flex flex-wrap justify-between gap-2 font-bold">
                        <span>#{qa.turnRef} • {dict.stages[qa.stage]} ({qa.competency})</span>
                        <span className="uppercase text-[#35D5E8]">{qa.signal}</span>
                      </div>
                      <p className="mt-1 text-[#9BAAC5]">{qa.evidenceNote}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* B. PRACTICAL TEST REPORT */}
            {reportTab === 'practical' && (
              <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5 text-xs">
                <p className="text-sm text-[#F5F7FF]/90">{session.practicalReport.summary}</p>
                {session.practicalReport.taskResults.map((tr) => (
                  <div key={tr.taskId} className="rounded-xl border border-white/10 bg-[#050B1C]/75 p-4">
                    <div className="flex justify-between text-sm font-bold">
                      <span>{tr.taskTitle}</span>
                      <span className="font-mono text-emerald-300">{tr.score} / 100</span>
                    </div>
                    <p className="mt-1 text-[#9BAAC5]">{tr.problemSolvingNote}</p>
                    {tr.completedItems.length > 0 && (
                      <div className="mt-2 text-emerald-200">
                        <strong>{dict.analyze.completedItems}:</strong> {tr.completedItems.join(' • ')}
                      </div>
                    )}
                    {tr.errorsOrGaps.length > 0 && (
                      <div className="mt-1 text-amber-200">
                        <strong>{dict.analyze.errorsOrGaps}:</strong> {tr.errorsOrGaps.join(' • ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Candidate Comment / Appeal */}
            <div className="no-print rounded-2xl border border-white/12 bg-[#0B1530]/80 p-5 text-xs">
              <h3 className="font-bold text-[#F5F7FF]">{dict.analyze.appealTitle}</h3>
              <textarea
                rows={2}
                value={appealDraft}
                onChange={(e) => setAppealDraft(e.target.value)}
                placeholder={dict.analyze.appealPlaceholder}
                className="mt-2.5 w-full rounded-xl border border-white/15 bg-[#050B1C] p-3 text-white outline-none focus:border-[#35D5E8]"
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                {appealSaved ? (
                  <span className="text-emerald-300">{dict.analyze.appealSavedMsg}</span>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!appealDraft.trim()}
                    onClick={handleSubmitAppeal}
                    className="rounded-full bg-[#3185FF] px-4 py-2 font-bold text-white disabled:opacity-40"
                  >
                    {dict.analyze.appealSubmitBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSession(null);
                      setPhase('understand');
                      setAppealSaved(false);
                      setAppealDraft('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-semibold text-[#F5F7FF]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{dict.analyze.restartBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
