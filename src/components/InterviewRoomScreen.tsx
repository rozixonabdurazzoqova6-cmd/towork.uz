import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Lightbulb,
  LogOut,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  AnswerEvaluation,
  ChatMessage,
  InterviewQuestion,
  Language,
  ParsedResume,
  PersonaId,
} from '../types/interview';
import type { Translations } from '../data/i18n';
import { PERSONAS } from '../data/presets';
import { evaluateAnswer } from '../utils/interviewEngine';
import { evaluateAnswerWithAI } from '../utils/aiClient';

interface InterviewRoomScreenProps {
  lang: Language;
  t: Translations;
  persona: PersonaId;
  resume: ParsedResume;
  questions: InterviewQuestion[];
  poweredByAi?: boolean;
  onComplete: (evaluations: AnswerEvaluation[], durationSeconds: number) => void;
  onExit: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function InterviewRoomScreen({
  lang,
  t,
  persona,
  resume,
  questions,
  poweredByAi = false,
  onComplete,
  onExit,
}: InterviewRoomScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const first = questions[0];
    if (!first) return [];
    return [
      {
        id: 'ai-q-0',
        sender: 'ai',
        sublabel: `${first.categoryLabel[lang]} • ${first.personaNote}`,
        text: first.questionText,
        timestamp: formatTime(0),
      },
    ];
  });
  const [evaluations, setEvaluations] = useState<AnswerEvaluation[]>([]);
  const [draft, setDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isBuildingReport, setIsBuildingReport] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const activePersona = PERSONAS.find((p) => p.id === persona);
  const currentQuestion = questions[currentIndex];
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isEvaluating]);

  const handleSubmit = async () => {
    if (!currentQuestion || wordCount < 4 || isEvaluating || isBuildingReport) return;

    const userText = draft.trim();
    const userMsg: ChatMessage = {
      id: `user-${currentIndex}`,
      sender: 'user',
      text: userText,
      timestamp: formatTime(elapsedSeconds),
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setShowHint(false);
    setIsEvaluating(true);

    const aiEvaluation = await evaluateAnswerWithAI(
      currentQuestion,
      userText,
      resume,
      persona,
      lang
    );

    const evaluation =
      aiEvaluation ?? evaluateAnswer(currentQuestion, userText, persona, lang);
    const nextEvaluations = [...evaluations, evaluation];
    setEvaluations(nextEvaluations);

    const feedbackMsg: ChatMessage = {
      id: `ai-fb-${currentIndex}`,
      sender: 'system',
      text: evaluation.personaReply,
      sublabel: `${evaluation.score}/10`,
      timestamp: formatTime(elapsedSeconds),
    };

    const nextIndex = currentIndex + 1;
    if (nextIndex < questions.length) {
      const nextQ = questions[nextIndex];
      const nextQuestionMsg: ChatMessage = {
        id: `ai-q-${nextIndex}`,
        sender: 'ai',
        sublabel: `${nextQ.categoryLabel[lang]} • ${nextQ.personaNote}`,
        text: nextQ.questionText,
        timestamp: formatTime(elapsedSeconds),
      };
      setMessages((prev) => [...prev, feedbackMsg, nextQuestionMsg]);
      setCurrentIndex(nextIndex);
      setIsEvaluating(false);
    } else {
      setMessages((prev) => [...prev, feedbackMsg]);
      setIsEvaluating(false);
      setIsBuildingReport(true);
      window.setTimeout(() => {
        onComplete(nextEvaluations, elapsedSeconds);
      }, 900);
    }
  };

  if (isBuildingReport) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2b73ff] via-[#38bdf8] to-[#5df2d6] text-slate-950 shadow-[0_12px_36px_rgba(56,189,248,0.4)]">
          <Sparkles className="h-7 w-7 animate-pulse" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-white">{t.interview.buildingReportTitle}</h2>
        <p className="mt-2 max-w-md text-sm text-sky-100/65">{t.interview.buildingReportDesc}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/15 bg-[#081330]/70 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          {activePersona && (
            <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${activePersona.accentClass}`}>
              {activePersona.name[lang]}
            </span>
          )}
          <div className="text-xs font-bold text-white">
            {t.interview.questionOf} {currentIndex + 1} / {questions.length}
          </div>
          {poweredByAi && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-sky-200">
              <Sparkles className="h-3 w-3" />
              {t.interview.aiPoweredBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden w-36 overflow-hidden rounded-full bg-sky-200/10 sm:block">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#5df2d6] transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-sky-200/80">
            <Clock className="h-3.5 w-3.5 text-sky-300" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-200/15 bg-[#050d24]/80 px-2.5 py-1 text-xs font-semibold text-sky-100/80 transition hover:border-sky-300/35 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.interview.exitBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Chat + Context Sidebar */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Chat Stream */}
        <section className="flex flex-col rounded-2xl border border-sky-200/15 bg-[#081330]/70 shadow-[0_20px_60px_rgba(2,8,28,0.55),inset_0_1px_0_rgba(186,230,253,0.12)] backdrop-blur-2xl lg:col-span-8">
          <div className="max-h-[460px] min-h-[360px] flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="animate-fade-slide-up flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-200"
                  >
                    <span>{msg.text}</span>
                    {msg.sublabel && (
                      <span className="shrink-0 rounded-md border border-emerald-400/35 bg-[#04141d]/80 px-2 py-0.5 font-mono font-bold text-emerald-300">
                        {msg.sublabel}
                      </span>
                    )}
                  </div>
                );
              }

              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`animate-fade-slide-up flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.sublabel && (
                    <span className="mb-1 text-[11px] font-semibold text-sky-200/60">
                      {msg.sublabel}
                    </span>
                  )}
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-r from-[#2b73ff] to-[#38bdf8] font-medium text-slate-950 shadow-[0_8px_22px_rgba(56,189,248,0.22)]'
                        : 'border border-sky-200/12 bg-[#050d24]/80 text-sky-50'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 font-mono text-[10px] text-sky-200/40">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isEvaluating && (
              <div className="flex items-center gap-2 text-xs font-medium text-sky-200/75">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-sky-300" />
                <span>{t.interview.thinkingText}</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Composer */}
          <div className="border-t border-sky-200/[0.09] p-4">
            {showHint && currentQuestion && (
              <div className="mb-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs text-amber-200">
                <strong className="font-bold text-amber-300">{t.interview.hintPrefix}</strong> {currentQuestion.hint}
              </div>
            )}

            <textarea
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder={t.interview.inputPlaceholder}
              className="w-full resize-none rounded-xl border border-sky-200/15 bg-[#050d24]/85 p-3 text-sm text-white placeholder:text-sky-200/35 outline-none transition-colors focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/15 bg-[#050d24]/75 px-3 py-1.5 text-xs font-semibold text-sky-100/85 hover:border-sky-300/35"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.interview.hintToggle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => currentQuestion && setDraft(currentQuestion.sampleAnswer)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/15 bg-[#050d24]/75 px-3 py-1.5 text-xs font-semibold text-sky-100/85 hover:border-sky-300/35"
                >
                  <Wand2 className="h-3.5 w-3.5 text-sky-300" />
                  <span>{t.interview.demoFillBtn}</span>
                </button>

                <span className="font-mono text-[11px] text-sky-200/45">
                  {wordCount} {t.interview.wordsLabel}
                  {wordCount < 4 ? ` • ${t.interview.minWordsHint}` : ''}
                </span>
              </div>

              <button
                type="button"
                disabled={wordCount < 4 || isEvaluating}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2b73ff] via-[#38bdf8] to-[#67e8f9] px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_8px_20px_rgba(56,189,248,0.28)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{t.interview.sendBtn}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Context Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-sky-200/15 bg-[#081330]/70 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-sky-200/[0.09] pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-sky-200/60">
                {t.interview.contextTitle}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.interview.piiMaskedBadge}
              </span>
            </div>

            {currentQuestion && (
              <div className="mt-3 rounded-xl border border-sky-400/25 bg-sky-400/10 p-3">
                <div className="text-[11px] font-semibold text-sky-300">
                  {t.interview.targetSkillLabel}
                </div>
                <div className="mt-0.5 text-xs font-bold text-white">
                  {currentQuestion.targetSkill}
                </div>
              </div>
            )}

            <div className="mt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200/45">
                {t.interview.skillsHeading}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resume.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-sky-200/12 bg-[#050d24]/80 px-2 py-0.5 text-[11px] font-medium text-sky-100/85"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200/45">
                {t.interview.detectedProjectsLabel}
              </div>
              <ul className="mt-2 space-y-2">
                {resume.projects.slice(0, 3).map((proj, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-sky-200/[0.08] bg-[#050d24]/70 p-2.5 text-[11px] leading-relaxed text-sky-100/70"
                  >
                    {proj}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
