import { useState } from 'react';
import { I18N } from './data/i18n';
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
import type { AuthUser } from './types/auth';
import { getCurrentUser, logout } from './utils/authService';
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
import { LandingSetupScreen } from './components/LandingSetupScreen';
import { ResumeUploadScreen } from './components/ResumeUploadScreen';
import { InterviewRoomScreen } from './components/InterviewRoomScreen';
import { CoachingReportScreen } from './components/CoachingReportScreen';

type AppView = 'landing' | 'login' | 'app';

export function App() {
  const [lang, setLang] = useState<Language>('uz');
  const [view, setView] = useState<AppView>('landing');
  const [returnView, setReturnView] = useState<'landing' | 'app'>('landing');
  const [step, setStep] = useState<AppStep>(1);
  const [direction, setDirection] = useState<DirectionId>('backend');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('junior');
  const [persona, setPersona] = useState<PersonaId>('techlead');
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [poweredByAi, setPoweredByAi] = useState(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());

  const t = I18N[lang];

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

  const clearUrlHash = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const enterWorkspace = (preselectedDirection?: DirectionId) => {
    if (preselectedDirection) {
      setDirection(preselectedDirection);
      setParsedResume(null);
    }
    clearUrlHash();
    setStep(1);
    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterApp = (preselectedDirection?: DirectionId) => {
    if (preselectedDirection) {
      setDirection(preselectedDirection);
      setParsedResume(null);
    }
    if (!user) {
      handleOpenLogin('landing');
      return;
    }
    enterWorkspace();
  };

  const handleOpenLogin = (from: 'landing' | 'app') => {
    clearUrlHash();
    setReturnView(from);
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    if (view === 'app') {
      clearUrlHash();
      setStep(1);
      setView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (view === 'landing') {
    return (
      <GuestLandingPage
        lang={lang}
        onChangeLang={setLang}
        t={t}
        user={user}
        onEnterApp={handleEnterApp}
        onOpenLogin={() => handleOpenLogin('landing')}
        onLogout={handleLogout}
      />
    );
  }

  if (view === 'login') {
    return (
      <LoginScreen
        lang={lang}
        onChangeLang={setLang}
        t={t}
        onAuthSuccess={(loggedInUser) => {
          clearUrlHash();
          setUser(loggedInUser);
          setStep(1);
          setView('app');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onContinueAsGuest={() => enterWorkspace()}
        onBack={() => {
          clearUrlHash();
          setView(returnView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#020616] text-white"
      style={{
        backgroundImage: 'linear-gradient(180deg, #010412 0%, #030d2b 50%, #010411 100%)',
      }}
    >
      {/* Subtle ambient midnight aurora glow */}
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.18) 0%, rgba(43,115,255,0.08) 52%, transparent 78%)',
          }}
        />
        <div
          className="absolute -bottom-32 -left-24 h-[440px] w-[480px] rounded-full blur-[100px]"
          style={{
            background:
              'radial-gradient(circle, rgba(176,126,255,0.14) 0%, rgba(29,78,216,0.1) 50%, transparent 78%)',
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
          clearUrlHash();
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        canAccessResume={step >= 2}
        user={user}
        onOpenLogin={() => handleOpenLogin('app')}
        onLogout={handleLogout}
        t={t}
      />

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
