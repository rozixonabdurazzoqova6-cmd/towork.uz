import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mic, ShieldCheck } from 'lucide-react';
import { I18N } from './data/i18n';
import { B2B_I18N, TRACK_LABELS } from './data/b2bI18n';
import type {
  AnswerEvaluation,
  AppStep,
  DifficultyLevel,
  DirectionId,
  FinalReport,
  InterviewQuestion,
  Language,
  ParsedResume,
  PersonaId,
} from './types/interview';
import type { AuthMode, AuthUser } from './types/auth';
import type { PlatformState, ProfessionTrack, Vacancy } from './types/platform';
import { getCurrentUser, logout } from './utils/authService';
import {
  TRACK_TO_DIRECTION,
  loadPlatformState,
} from './utils/platformStore';
import {
  buildFinalReport,
  generateInterviewQuestions,
} from './utils/interviewEngine';
import {
  generateQuestionsWithAI,
  getRecentQuestions,
  rememberQuestions,
} from './utils/aiClient';
import { Navbar } from './components/Navbar';
import { GuestLandingPage } from './components/GuestLandingPage';
import { LoginScreen } from './components/LoginScreen';
import { CompanyDashboard } from './components/CompanyDashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { LandingSetupScreen } from './components/LandingSetupScreen';
import { ResumeUploadScreen } from './components/ResumeUploadScreen';
import { InterviewRoomScreen } from './components/InterviewRoomScreen';
import { CoachingReportScreen } from './components/CoachingReportScreen';
import { CandidateAgentWorkspace } from './components/agent/CandidateAgentWorkspace';

type AppView =
  | 'landing'
  | 'login'
  | 'company_dashboard'
  | 'super_admin'
  | 'candidate_invite'
  | 'candidate_app';

const LANG_STORAGE_KEY = 'towork_lang_v1';

function readInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'uz';
}

export function App() {
  const [lang, setLangState] = useState<Language>(readInitialLang);
  const [platformState, setPlatformState] = useState<PlatformState>(() => loadPlatformState());
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [view, setView] = useState<AppView>('landing');
  const [loginMode, setLoginMode] = useState<AuthMode>('login');
  const [returnView, setReturnView] = useState<AppView>('landing');
  const [invitedVacancy, setInvitedVacancy] = useState<Vacancy | null>(null);
  const [candidateMode, setCandidateMode] = useState<'agent' | 'classic'>('agent');
  const [agentVacancyId, setAgentVacancyId] = useState<string | undefined>(undefined);
  const [lockInvitedVacancy, setLockInvitedVacancy] = useState(false);

  // Preserved 4-step AI Assessment & Resume Interview State
  const [step, setStep] = useState<AppStep>(1);
  const [direction, setDirection] = useState<DirectionId>('backend');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('junior');
  const [persona, setPersona] = useState<PersonaId>('techlead');
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [poweredByAi, setPoweredByAi] = useState(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);

  const t = I18N[lang];
  const b2b = B2B_I18N[lang];

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  // Detect candidate invitation token (?invite=<token>) on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('invite');
    if (token) {
      const matched =
        platformState.vacancies.find((v) => v.inviteToken === token) ??
        platformState.vacancies[0] ??
        null;
      if (matched) {
        setInvitedVacancy(matched);
        setDirection(matched.legacyDirection);
        setDifficulty(matched.level);
        setView('candidate_invite');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearUrlExtras = () => {
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const routeByUserRole = (loggedInUser: AuthUser) => {
    if (loggedInUser.role === 'super_admin') {
      setView('super_admin');
    } else if (loggedInUser.role === 'candidate') {
      setLockInvitedVacancy(false);
      setCandidateMode('agent');
      setStep(1);
      setView('candidate_app');
    } else {
      setView('company_dashboard');
    }
  };

  const handleOpenLogin = (mode: AuthMode = 'login', from: AppView = view) => {
    clearUrlExtras();
    setLoginMode(mode);
    setReturnView(from);
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    clearUrlExtras();
    setStep(1);
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchSimulator = (track?: ProfessionTrack) => {
    if (track) {
      setDirection(TRACK_TO_DIRECTION[track]);
      setParsedResume(null);
      const matchedVac = platformState.vacancies.find((v) => v.track === track && v.status === 'active');
      setAgentVacancyId(matchedVac?.id);
    } else {
      setAgentVacancyId(undefined);
    }
    setLockInvitedVacancy(false);
    setCandidateMode('agent');
    clearUrlExtras();
    setStep(1);
    setView('candidate_app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartInterview = async () => {
    if (!parsedResume || isGeneratingQuestions) return;
    setIsGeneratingQuestions(true);
    try {
      const recentQuestions = getRecentQuestions();
      const aiQuestions = await generateQuestionsWithAI(
        parsedResume,
        direction,
        difficulty,
        persona,
        lang,
        recentQuestions
      );

      const finalQuestions =
        aiQuestions ??
        generateInterviewQuestions(
          parsedResume,
          direction,
          difficulty,
          persona,
          lang,
          recentQuestions
        );

      setPoweredByAi(Boolean(aiQuestions));
      rememberQuestions(finalQuestions);
      setQuestions(finalQuestions);
      setFinalReport(null);
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleInterviewComplete = (
    evaluations: AnswerEvaluation[],
    durationSeconds: number
  ) => {
    const report = buildFinalReport(questions, evaluations, durationSeconds);
    setFinalReport(report);
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setParsedResume(null);
    setQuestions([]);
    setFinalReport(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTryAnotherPersona = () => {
    setQuestions([]);
    setFinalReport(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 1. B2B LANDING PAGE
  if (view === 'landing') {
    return (
      <GuestLandingPage
        lang={lang}
        onChangeLang={setLang}
        user={user}
        onStartCompany={() => handleOpenLogin('register', 'landing')}
        onOpenDemo={(track) => {
          if (track) {
            handleLaunchSimulator(track);
          } else {
            clearUrlExtras();
            setView('company_dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenLogin={() => handleOpenLogin('login', 'landing')}
        onEnterDashboard={() => {
          if (!user) {
            handleOpenLogin('login', 'landing');
            return;
          }
          clearUrlExtras();
          routeByUserRole(user);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />
    );
  }

  // 2. ROLE-BASED LOGIN / REGISTER
  if (view === 'login') {
    return (
      <LoginScreen
        lang={lang}
        onChangeLang={setLang}
        t={t}
        initialMode={loginMode}
        onAuthSuccess={(loggedInUser) => {
          clearUrlExtras();
          setUser(loggedInUser);
          routeByUserRole(loggedInUser);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBack={() => {
          clearUrlExtras();
          setView(returnView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // 3. COMPANY / HR DASHBOARD
  if (view === 'company_dashboard') {
    return (
      <CompanyDashboard
        lang={lang}
        onChangeLang={setLang}
        user={user}
        state={platformState}
        onStateChange={setPlatformState}
        onLaunchSimulator={(track) => handleLaunchSimulator(track)}
        onBackLanding={() => {
          clearUrlExtras();
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />
    );
  }

  // 4. SUPER ADMIN CONSOLE
  if (view === 'super_admin' && user) {
    return (
      <SuperAdminDashboard
        lang={lang}
        onChangeLang={setLang}
        user={user}
        state={platformState}
        onStateChange={setPlatformState}
        onBackLanding={() => {
          clearUrlExtras();
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />
    );
  }

  // 5. CANDIDATE INVITATION ONBOARDING CARD (?invite=<token>)
  if (view === 'candidate_invite' && invitedVacancy) {
    const comp = platformState.companies.find((c) => c.id === invitedVacancy.companyId);
    const totalMinutes = invitedVacancy.tasks.reduce((sum, tk) => sum + tk.durationMinutes, 0) || 25;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050B1C] px-4 py-12 text-[#F5F7FF]">
        <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#0B1530]/85 p-7 shadow-[0_28px_80px_rgba(2,8,28,0.8)] backdrop-blur-2xl sm:p-9">
          <span className="inline-flex rounded-full border border-[#35D5E8]/35 bg-[#3185FF]/15 px-3 py-1 text-[11px] font-semibold text-[#35D5E8]">
            {b2b.invitePage.badge}
          </span>

          <h1 className="mt-4 text-2xl font-extrabold text-[#F5F7FF]">
            {invitedVacancy.title}
          </h1>
          <p className="mt-1 text-sm text-[#9BAAC5]">
            {comp?.name ?? 'ToWork Partner Company'} • {TRACK_LABELS[invitedVacancy.track][lang]}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#F5F7FF]/85">
            {invitedVacancy.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050B1C]/70 px-3 py-1">
              <Clock className="h-3.5 w-3.5 text-[#35D5E8]" />
              {b2b.invitePage.durationLabel}: ~{totalMinutes} min
            </span>
            {invitedVacancy.voiceEnabled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8768FF]/35 bg-[#8768FF]/15 px-3 py-1 text-[#c4b5fd]">
                <Mic className="h-3.5 w-3.5" />
                Voice AI
              </span>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-[#050B1C]/70 p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#35D5E8]">
              <ShieldCheck className="h-4 w-4" />
              {b2b.invitePage.rulesTitle}
            </h2>
            <ul className="mt-3 space-y-2">
              {b2b.invitePage.rules.map((r) => (
                <li key={r} className="flex items-start gap-2 text-xs text-[#9BAAC5]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            {invitedVacancy.voiceEnabled && (
              <p className="mt-3 text-[11px] text-[#c4b5fd]">{b2b.invitePage.voiceNotice}</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                clearUrlExtras();
                setView('landing');
              }}
              className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-semibold text-[#9BAAC5] hover:text-white"
            >
              {b2b.invitePage.backBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setLockInvitedVacancy(true);
                setAgentVacancyId(invitedVacancy.id);
                setCandidateMode('agent');
                setStep(2);
                setView('candidate_app');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3185FF] to-[#35D5E8] px-7 py-3 text-xs font-bold text-[#050B1C] hover:brightness-110"
            >
              <span>{b2b.invitePage.startBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 6. NEW AI INTERVIEW AGENT WORKSPACE (default candidate mode)
  if (view === 'candidate_app' && candidateMode === 'agent') {
    return (
      <CandidateAgentWorkspace
        lang={lang}
        onChangeLang={setLang}
        state={platformState}
        onStateChange={setPlatformState}
        lockedVacancy={lockInvitedVacancy ? invitedVacancy : null}
        initialVacancyId={agentVacancyId}
        initialName={user?.role === 'candidate' ? user.fullName : ''}
        initialEmail={user?.role === 'candidate' ? user.email : ''}
        onSwitchToClassic={
          lockInvitedVacancy
            ? undefined
            : () => {
                setCandidateMode('classic');
                setStep(1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
        }
        onExit={() => {
          clearUrlExtras();
          setLockInvitedVacancy(false);
          if (user?.role === 'company_admin') {
            setView('company_dashboard');
          } else {
            setView('landing');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // 7. PRESERVED 4-STEP CLASSIC RESUME INTERVIEW COACH
  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#050B1C] text-[#F5F7FF]"
      style={{
        backgroundImage: 'linear-gradient(180deg, #040919 0%, #07112B 50%, #050B1C 100%)',
      }}
    >
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(53,213,232,0.18) 0%, rgba(49,133,255,0.08) 52%, transparent 78%)',
          }}
        />
      </div>

      <div className="relative z-10">
        <Navbar
          currentStep={step}
          lang={lang}
          onChangeLang={setLang}
          onNavigateStep={(target) => setStep(target)}
          onGoHome={() => {
            clearUrlExtras();
            if (user?.role === 'company_admin') {
              setView('company_dashboard');
            } else {
              setView('landing');
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          canAccessResume={step >= 2}
          user={user}
          onOpenLogin={() => handleOpenLogin('login', 'candidate_app')}
          onLogout={handleLogout}
          t={t}
        />

        <div className="no-print border-b border-white/[0.06] bg-[#0B1530]/60 px-4 py-1.5 text-center text-[11px]">
          <button
            type="button"
            onClick={() => setCandidateMode('agent')}
            className="font-semibold text-[#35D5E8] hover:underline"
          >
            ← {lang === 'ru' ? 'Вернуться в режим AI Interview Agent' : lang === 'en' ? 'Switch back to AI Interview Agent' : 'AI Interview Agent rejimiga qaytish'}
          </button>
        </div>

        {step === 1 && (
          <LandingSetupScreen
            lang={lang}
            t={t}
            direction={direction}
            difficulty={difficulty}
            persona={persona}
            onSelectDirection={(d) => {
              setDirection(d);
              setParsedResume(null);
            }}
            onSelectDifficulty={setDifficulty}
            onSelectPersona={setPersona}
            onContinue={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {step === 2 && (
          <ResumeUploadScreen
            lang={lang}
            t={t}
            direction={direction}
            parsedResume={parsedResume}
            isGeneratingQuestions={isGeneratingQuestions}
            onResumeParsed={setParsedResume}
            onBack={() => setStep(1)}
            onStartInterview={() => void handleStartInterview()}
          />
        )}

        {step === 3 && parsedResume && (
          <InterviewRoomScreen
            lang={lang}
            t={t}
            persona={persona}
            resume={parsedResume}
            questions={questions}
            poweredByAi={poweredByAi}
            onComplete={handleInterviewComplete}
            onExit={() => setStep(2)}
          />
        )}

        {step === 4 && finalReport && parsedResume && (
          <CoachingReportScreen
            lang={lang}
            t={t}
            report={finalReport}
            resume={parsedResume}
            onChangePersona={handleTryAnotherPersona}
            onRestart={handleRestart}
          />
        )}
      </div>
    </div>
  );
}

export default App;
